// Run with node audio16-compare.cjs /path/to/v15 [optional output directory].
// Serve two local source trees on one isolated origin. No campaign or player save.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),{createServer}=require('node:http')
const before=path.resolve(process.argv[2]),dest=process.argv[3]&&path.resolve(process.argv[3])
if(dest)fs.mkdirSync(dest,{recursive:true})
const server=createServer((req,res)=>{
 const pathname=new URL(req.url,'http://localhost').pathname
 if(pathname==='/')return res.writeHead(200,{'content-type':'text/html'}).end('Effects level comparison')
 const file=pathname.match(/^\/(15|16)\/([a-zA-Z0-9_-]+\.(?:js|mp3))$/)
 if(!file)return res.writeHead(404).end()
 fs.readFile(path.join(file[1]==='15'?before:__dirname,file[2]),(err,data)=>{
  if(err)return res.writeHead(404).end()
  res.writeHead(200,{'content-type':file[2].endsWith('mp3')?'audio/mpeg':'text/javascript'}).end(data)
 })
})
;(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined})
 const results=[]
 try{
 for(let id=1;id<=20;id++){
  const page=await browser.newPage()
  try{
   await page.goto('http://127.0.0.1:'+server.address().port+'/')
   const exportBrush=!!dest&&id<=3
   if(exportBrush)await page.exposeFunction('save',async(key,buf)=>{
    if(!new RegExp('^1[56]-'+id+'$').test(key))throw Error('Bad name')
    fs.appendFileSync(path.join(dest,key+'.f32'),Buffer.from(buf,'base64'))
   })
   if(exportBrush)for(let ver of [15,16])fs.writeFileSync(path.join(dest,ver+'-'+id+'.f32'),Buffer.alloc(0))
   const out=await page.evaluate(async({id,exportBrush})=>{
    const rate=44100,results=[]
    for(const intimate of [true,false]){
     const samples=[],ranges=[]
     for(const ver of [15,16]){
      const load=mod=>import('./'+ver+'/'+mod+'.js')
      const {BenchAudio}=await load('audio'),{view,dial}=await load('engine'),{listeningState,runKey}=await load('listening'),{cleanTime,strokes}=await load('strokes')
      const ctx=new OfflineAudioContext(2,rate*21,rate)
      let t=0
      const a=new BenchAudio({context:ctx,clock:()=>t})
      a.setup({haptics:0,intimate}); if(!a.unlock())throw Error('Audio context failed')
      const pack=await a.prepare(id)
      if(!pack)throw Error('No sound')
      if(ver===16&&Boolean(pack.dry)!==(intimate&&dial({id},'clean').kind==='brush'))throw Error('Wrong brush '+id)
      let start=.12
      const record=(name,duration)=>{if(ver===15)ranges.push([name,start,duration]);start+=duration}
      for(const [key,bad] of [['clean',true],['fixed',false],[runKey(id),false]]){
       const s=listeningState(id,key,bad),o=dial(s,key),sweep=key==='clean'
       const ms=sweep?cleanTime:key==='fixed'?(id===1?1590:o.kind==='fit'?2380:o.kind==='thread'?2800:2360):({1:2920,2:5160,5:4450,6:6300,13:3870})[id]||(o.kind==='press'?2180:2800)
       const e={...view(s,o),key,good:!bad,part:o.label,mode:'all',x:.5,force:.35,speed:.25,dir:1}
       if(id===1&&o.kind==='press'){e.wheels=3;e.staged=true}
       const n=Math.ceil(ms*.06),dt=ms/n,down=id===1?.46:.65,up=id===1?.54:.65,spring=o.kind==='press'
       function contact(p,d){
        const phase=p*strokes*Math.PI,touch=Math.sin(phase)
        const rate=Math.min(1,Math.abs(p-e.p)*cleanTime/Math.max(6,d))
        const speed=rate*Math.abs(Math.sin((p+e.p)*.5*strokes*Math.PI))
        e.speed=d?e.speed+(speed-e.speed)*(1-Math.exp(-d/54)):0
        e.force=.21+.56*Math.abs(touch);e.dir=touch<0?-1:1
        e.x=id===16?.5:.5-.225*Math.cos(phase)
       }
       function move(p){
        const d=p-e.p;if(!d)return
        if(sweep)contact(p,dt)
        else{e.dir=d<0?-1:1;e.speed=Math.min(1,Math.abs(d)*300/Math.max(6,dt));e.force=.28+.65*p}
        e.p=p;a.move(e)
        if(!e.latched&&p>=1){a.strike(e);e.latched=true}
       }
       t=start;if(sweep)contact(0,0);a.lastTap=-1;a.touch(e)
       for(let j=1;j<=n;j++){
        const u=j/n,z=!spring?u:u<=down?u/down:u<=up?1:(1-u)/(1-up)
        t=start+u*ms/1000
        if(spring&&u>=down&&!e.latched)move(1)
        move(sweep?u:.5-.5*Math.cos(Math.PI*z))
       }
       a.release(e);record(key,ms/1000+.84)
      }
      t=start;a.setup({ambience:.6});record('room',1.1)
      const pcm=await ctx.startRendering(),x=pcm.getChannelData(0),y=pcm.getChannelData(1)
      const raw=new Float32Array(x.length*2)
      for(let i=0;i<x.length;i++){raw[2*i]=x[i];raw[2*i+1]=y[i]}
      samples.push(raw)
      if(intimate&&exportBrush){
       const u=new Uint8Array(raw.buffer,0,8*rate*8)
       for(let i=0;i<u.length;i+=49152)await window.save(ver+'-'+id,btoa(String.fromCharCode(...u.subarray(i,i+49152))))
      }
     }
     const [x,y]=samples
     for(const [key,start,seconds] of ranges){
      const changed=intimate&&key==='clean'&&![4,6,7,11,16,20].includes(id);let a=0,b=0,err=0,max=0
      for(let i=2*Math.round(rate*start);i<2*Math.round(rate*(start+seconds));i++){
       const left=x[i],right=y[i]
       a+=left*left;b+=right*right;err+=(right-(key==='room'?1:1.15)*left)**2;max=Math.max(max,Math.abs(right))
      }
      const db=10*Math.log10(b/a),residual=10*Math.log10(err/b)
      // Recut brushes have new waveforms. All other samples should null
      // after the 1.15 gain, with unity gain on the room.
      const target=key==='room'?0:20*Math.log10(1.15)
      const ok=Math.abs(db-target)<(changed?.09:.01)&&(changed||residual< -49)
      if(!(max<.89&&a>1e-6&&ok))throw Error(JSON.stringify({id,intimate,key,a,b,max,db,residual}))
      results.push({id,intimate,key,start,seconds,gain:db,residual,peak:20*Math.log10(max)})
     }
    }
    return results
   },{id,exportBrush})
   results.push(...out)
   if(dest)fs.writeFileSync(path.join(dest,id+'.json'),JSON.stringify(out))
   console.log('PASS',id,out[0].gain.toFixed(2),Math.max(...out.map(row=>row.peak)))
  }finally{await page.close()}
 }
 console.log('PASS',results.length,'matched segments, including',results.filter(r=>r.key==='room').length,'room controls')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close())
