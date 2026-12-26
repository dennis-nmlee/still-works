// Node + Playwright Chromium. Local files only. Render the actual compressed
// source assets in Web Audio. Use CHROMIUM=/path/to/chromium when necessary.
const {chromium}=require('playwright')
const {readFile}=require('node:fs/promises')
const {createServer}=require('node:http')
const site=createServer(async(req,res)=>{
  const path=req.url.split('?')[0]
  if(path==='/')return res.writeHead(200,{'Content-Type':'text/html'}).end('<title>Contact audit</title>')
  if(/^\/[a-z0-9-]+\.(js|mp3)$/i.test(path)){
    try{
      const data=await readFile(__dirname+path)
      return res.writeHead(200,{'Content-Type':path.endsWith('.mp3')?'audio/mpeg':'text/javascript'}).end(data)
    }catch{}
  }
  res.writeHead(404).end()
})
async function run(){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined})
 try{
  await new Promise(resolve=>site.listen(0,'127.0.0.1',resolve))
  const page=await browser.newPage()
  await page.goto('http://127.0.0.1:'+site.address().port)
  const rows=await page.evaluate(async()=>{
    const {BenchAudio}=await import('./audio.js')
    const {view,dial}=await import('./engine.js')
    const {runKey,listeningState}=await import('./listening.js')
    const check=(ok,message)=>{if(!ok)throw Error(message)}
    const db=x=>+(20*Math.log10(x||1e-10)).toFixed(2)
    const {cleanTime}=await import('./strokes.js')
    const rate=32000
    check(cleanTime>=7000&&cleanTime<8000,'Unexpected brush duration')
    function rms(data,a,b){
      let sum=0
      for(let i=a;i<b;i++)sum+=data[i]**2
      return Math.sqrt(sum/(b-a))
    }
    function corr(x,y){
      let xy=0,xx=0,yy=0
      for(let i=0;i<Math.min(x.length,y.length);i+=4){
        xy+=x[i]*y[i];xx+=x[i]*x[i];yy+=y[i]*y[i]
      }
      return Math.abs(xy/Math.sqrt(xx*yy))
    }
    // Inspect repeated clips directly, in addition to the post-mix tests.
    const previous=[],results=[]
    for(let id=1;id<=20;id++){
      const ctx=new OfflineAudioContext(2,rate*14,rate)
      let t=0
      const a=new BenchAudio({context:ctx,clock:()=>t})
      a.setup({haptics:0});a.unlock()
      const pack=await a.prepare(id)
      const dry=dial({id},'clean').kind==='brush'
      check(Boolean(pack?.dry)===dry,id+' wrong or missing dry brush')
      check(pack?.passes?.length===3&&pack.passes.every(x=>x.numberOfChannels===2&&x.duration===pack.brush.duration),id+' stereo passes')
      if(id===6)check(pack.motor.duration>6.3&&pack.motor.numberOfChannels===2,'Missing continuous fruit contact')
      check(pack.handling?.duration>2.8&&pack.seats?.length===5,id+' handling layers')
      check(pack&&pack.brush.duration>7&&pack.taps.length,id+' missing or invalid foley')
      const surface=pack.brush.getChannelData(0),motor=pack.motor.getChannelData(0)
      let similarity=0
      for(const old of previous){
        similarity=Math.max(similarity,corr(surface,old.surface),corr(motor,old.motor))
      }
      previous.push({surface,motor})
      check(similarity<.7,id+' aligned repeat or invalid source')
      const sourceCounts={brush:0,mechanism:0,offsets:[],rotors:0,passes:[]}
      const create=ctx.createBufferSource.bind(ctx)
      ctx.createBufferSource=()=>{
        const src=create(),start=src.start.bind(src)
        src.start=(...args)=>{
          if(src.buffer===pack.brush||pack.passes?.includes(src.buffer)){sourceCounts.brush++;sourceCounts.passes.push(src.buffer);sourceCounts.offsets.push(args[1])}
          if(src.buffer===a.shaver&&a.shaver)sourceCounts.rotors++
          if(src.buffer===pack.motor||pack.taps.includes(src.buffer))sourceCounts.mechanism++
          return start(...args)
        }
        return src
      }
      function stroke(key,start,length,hold=false){
        const state=listeningState(id,key,false),op=dial(state,key)
        const e={...view(state,op),good:true,part:op.label,x:.5,force:.35,dir:1,speed:.25}
        t=start
        a.touch(e)
        const n=Math.round(length*48)
        for(let i=1;i<=n;i++){
          const z=i/n
          t=start+z*length;e.p=z*(hold?.32:1);e.force=.28+.65*z;e.speed=.3/length
          a.move(e)
          if(!hold&&i===n)a.strike(e)
        }
        if(hold){
          t+=.42;a.move(e)
          for(let i=1;i<10;i++){t+=.021;e.p+=.003;a.move(e)}
        }
        a.release(e)
      }
      stroke('clean',.1,cleanTime/1000)
      stroke('clean',8.6,.8,true)
      stroke(({13:'wind',18:'coin'})[id]||runKey(id),10.4,2.6)
      if(id===19)check(sourceCounts.rotors===1,'Shaver motor must start once for the entire run')
      const [first,next,resumed]=sourceCounts.passes
      check(first!==next&&next===resumed,id+' surface must change on repeat, persist through hold')
      check(sourceCounts.brush===3,id+' unexpected number of brush layers')
      check(Math.abs(sourceCounts.offsets[2]/pack.brush.duration-.32)<.01,id+' jumped on regrip')
      check(sourceCounts.mechanism>0,id+' source not triggered by its operation')
      await a.ceilingReady
      const pcm=await ctx.startRendering(),l=pcm.getChannelData(0),r=pcm.getChannelData(1)
      const mono=Float32Array.from(l,(x,i)=>(x+r[i])*.5)
      const levels=[]
      for(let i=2;i<Math.floor(cleanTime/100);i++)levels.push(db(rms(mono,rate*i/10,rate*(i+1)/10)))
      let peak=0
      for(let i=0;i<l.length;i++)peak=Math.max(peak,Math.abs(l[i]),Math.abs(r[i]))
      const quietest=Math.min(...levels),brush=db(rms(mono,rate*.2,rate*7))
      const hold=db(rms(mono,rate*9.72,rate*9.8))
      const release=db(rms(mono,rate*8.35,rate*8.55))
      const machine=db(rms(mono,rate*10.4,rate*13.5))
      check(quietest>-60&&brush>-48&&machine>-57,id+' under-level material')
      check(hold<-75&&release<-75,id+' idle or tail leaked')
      check(db(rms(mono,rate*9.91,rate*10))>-65,id+' no contact after hold')
      check(peak<.75,id+' insufficient headroom')
      results.push({id,brush,quietest,machine,peak:db(peak),hold,release,similarity:+similarity.toFixed(3)})
    }
    return results
  })
  console.table(rows)
  console.log('PASS · 20 distinct local sources · 20 full-length cleaning sweeps · 20 moving drives · hold and release silence')
 }finally{await browser.close();site.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
