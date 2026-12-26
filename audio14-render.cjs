// Node + Playwright. Render authentic standard-speed runs with identical gesture
// values and initial variation state across fault vs good. Never touch saves.
const {createServer}=require('node:http'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright')
const dir=path.resolve(process.argv[2]),dest=path.resolve(__dirname,process.argv[3])
fs.mkdirSync(dest,{recursive:true})
const srv=createServer(async(req,res)=>{
 try {
  const name=new URL(req.url,'http://127.0.0.1/').pathname.slice(1)
  if(req.method==='POST'&&/^[0-9]+-(good|bad)\.s16$/.test(name)){
   const chunks=[];for await(const c of req)chunks.push(c)
   fs.writeFileSync(path.join(dest,name),Buffer.concat(chunks));res.end('ok');return
  }
  if(!name)return res.writeHead(200,{'content-type':'text/html'}).end('Sound measurements')
  if(!/^(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.(js|mp3|wav|ogg|webm|m4a|json)$/.test(name))throw new Error('Bad name '+name)
  const m={js:'text/javascript',wav:'audio/wav',mp3:'audio/mpeg',ogg:'audio/ogg',webm:'audio/webm',m4a:'audio/mp4',json:'application/json'}
  res.writeHead(200,{'content-type':m[name.split('.').pop()]}).end(fs.readFileSync(path.join(dir,name)))
 } catch(e){console.error(e);res.writeHead(404).end()}
})
async function main(){
 await new Promise(r=>srv.listen(0,'127.0.0.1',r))
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined})
 try {
  const ids=process.argv.length>4?process.argv.slice(4).map(Number):[2,4,5,8,10,20,1,3,6,7,9,11,12,13,14,15,16,17,18,19]
  async function lane(ids){
   const p=await b.newPage()
   p.on('pageerror',e=>console.error(e))
   await p.goto('http://127.0.0.1:'+srv.address().port)
   for(const id of ids){
    const out=await p.evaluate(async({id,profile,smooth,intimate,reps,hz,rate})=>{
     const {BenchAudio}=await import('./audio.js'),{view,dial}=await import('./engine.js')
     const {runKey,listeningState}=await import('./listening.js')
     const key=runKey(id),kind=dial({id},key).kind
     const length=(({1:2920,2:5160,5:4450,6:6300,13:3870})[id]||(kind==='press'?2180:2800))/1000/rate
     const spacing=Math.ceil((length+1.14)*100)/100,frames=Math.ceil(length*60)
     const result={id,key,kind,hz,length,spacing,profile,smooth,intimate,reps,rate,events:{},peak:0,invalid:0,times:[]}
     const counters=[]
     for(const which of ['good','bad']){
      const bad=which==='bad'
      let t=0,first=0,r=0
      const ctx=new OfflineAudioContext(2,Math.round(hz*spacing*reps),hz)
      const a=new BenchAudio({context:ctx,clock:()=>t})
      a.setup({profile,smooth,haptics:0,ambience:0,intimate})
      if(!a.unlock()||!await a.prepare(id))throw Error('Cannot load audio at job '+id)
      const events=result.events[which]=[]
      const hit=a._hit.bind(a)
      a._hit=(e,bus,name,vol,delay=0,...rest)=>{
       if(r===0)events.push([+(t-first+delay).toFixed(4),bus,name,+vol.toFixed(4),+e.p.toFixed(4)])
       hit(e,bus,name,vol,delay,...rest)
      }
      for(r=0;r<reps;r++){
       const s=listeningState(id,key,bad),o=dial(s,key)
       if(bad)Object.assign(a,counters[r],{takes:{...counters[r].takes}})
       else counters.push({takes:{...a.takes},transports:a.transports,lastSample:a.lastSample,lastTap:a.lastTap,seatCount:a.seatCount})
       const e={...view(s,o),key,good:!bad,part:o.label,mode:'all',x:.5,force:.35,speed:.25,dir:1}
       if(id===1&&kind==='press'){e.wheels=bad?2:3;e.staged=true}
       const spring=kind==='press',down=id===1?.46:.65,up=id===1?.54:.65
       function move(v){
        const d=v-e.p;if(!d)return
        e.dir=d<0?-1:1;e.speed=Math.min(1,Math.abs(d)*.3*frames/length);e.force=.28+.65*v;e.p=v
        a.move(e)
        if(!e.latched&&v>=1){a.strike(e);e.latched=true}
       }
       t=first=r*spacing+.12
       if(!bad)result.times.push(t)
       a.lastTap=-1;a.touch(e)
       for(let j=1;j<=frames;j++){
        const u=j/frames,z=!spring?u:u<=down?u/down:u<=up?1:(1-u)/(1-up)
        t=first+u*length
        if(spring&&u>=down&&!e.latched)move(1)
        move(.5-.5*Math.cos(Math.PI*z))
       }
       a.release(e)
      }
      await a.ceilingReady
      const audio=await ctx.startRendering(),L=audio.getChannelData(0),R=audio.getChannelData(1)
      const output=new Int16Array(L.length*2)
      for(let i=0;i<L.length;i++){
       if(!Number.isFinite(L[i]+R[i]))result.invalid++
       result.peak=Math.max(result.peak,Math.abs(L[i]),Math.abs(R[i]))
       for(let c=0;c<2;c++)output[2*i+c]=Math.round(Math.min(1,Math.max(-1,c?R[i]:L[i]))*32767)
      }
      const response=await fetch('/'+id+'-'+which+'.s16',{method:'POST',body:output.buffer})
      if(!response.ok)throw Error('Save failed')
     }
     return result
    },{id,profile:process.env.PROFILE||'balanced',smooth:process.env.SMOOTH==='1',intimate:process.env.INTIMATE!=='0',reps:Number(process.env.REPS||5),hz:Number(process.env.HZ||32000),rate:Number(process.env.RATE||1)})
    fs.writeFileSync(path.join(dest,id+'.json'),JSON.stringify(out))
    console.log('Rendered',id,out.key,out.reps,out.events.good.length,out.events.bad.length,out.peak.toFixed(3))
    if(out.invalid||out.peak>.9)throw Error('Non-finite or above 90% ceiling')
   }
   await p.close()
  }
  const count=+(process.env.LANES||2)
  await Promise.all(Array.from({length:count},(_,k)=>lane(ids.filter((e,i)=>i%count===k))))
 }finally{await b.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>srv.close())
