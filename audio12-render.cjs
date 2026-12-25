// Chromium Web Audio evaluation of two independent production engine builds.
// Usage: node audio12-render.cjs . measured [job number …]
const {createServer}=require('node:http'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright')
const dir=path.resolve(process.argv[2]),dest=path.resolve(__dirname,process.argv[3])
if(!fs.existsSync(dest))fs.mkdirSync(dest)
const srv=createServer(async(req,res)=>{
 try {
  const name=new URL(req.url,'http://127.0.0.1/').pathname.slice(1)
  if(req.method==='POST'&&/^\d+\.s16$/.test(name)){
   const chunks=[];for await(const c of req)chunks.push(c)
   fs.writeFileSync(path.join(dest,name),Buffer.concat(chunks));res.end('ok');return
  }
  if(!name)return res.writeHead(200,{'content-type':'text/html'}).end('Sound measurements')
  if(!/^[a-zA-Z0-9_\/-]+\.(js|mp3|wav|ogg|webm|m4a|json)$/.test(name))throw new Error('Bad name '+name)
  const m={js:'text/javascript',wav:'audio/wav',mp3:'audio/mpeg',ogg:'audio/ogg',webm:'audio/webm',m4a:'audio/mp4',json:'application/json'}
  res.writeHead(200,{'content-type':m[name.split('.').pop()]}).end(fs.readFileSync(path.join(dir,name)))
 } catch(e){console.error(e);res.writeHead(404).end()}
})
async function main(){
 await new Promise(r=>srv.listen(0,'127.0.0.1',r))
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined})
 try {
  const p=await b.newPage()
  p.on('console',m=>console.log('browser',m.text()))
  await p.goto('http://127.0.0.1:'+srv.address().port)
  const ids=process.argv.length>4?process.argv.slice(4).map(Number):Array.from({length:20},(_,i)=>i+1)
  const close=fs.readFileSync(path.join(dir,'game.js'),'utf8').includes('function sweepContact(')
  for(const id of ids) {
   const out=await p.evaluate(async({id,profile,close,intimate})=>{
    const {BenchAudio}=await import('./audio.js'),{view,dial}=await import('./engine.js')
    const {runKey,listeningState}=await import('./listening.js'),{cleanTime}=await import('./strokes.js')
    const {probes}=await import('./probes.js')
    const {turns}=await import('./hands.js')
    let t=0
    const hz=32000,ctx=new OfflineAudioContext(2,hz*77,hz),audio=new BenchAudio({context:ctx,clock:()=>t})
    audio.setup({haptics:0,ambience:0,intimate,...(profile?{profile}:{})})
    if(!audio.unlock()||!await audio.prepare(id))throw Error('Missing load '+id)
    const segments={}
    function stroke(name,key,bad,start,len,hold=0,begin=0,end=1){
      const s=listeningState(id,key,bad),op=dial(s,key),clean=key==='clean',physical=close&&clean
      const e={...view(s,op,begin),key,good:!bad,part:op.label,mode:'all',x:.5,force:.35,dir:1,speed:.25}
      function follow(p,d,ms){
        const theta=p*3*Math.PI,weight=Math.abs(Math.sin(theta)),speed=Math.min(1,Math.abs(d)*cleanTime/Math.max(6,ms))*Math.abs(Math.sin((p-.5*d)*3*Math.PI))
        e.x=.5+(id===16?.025*Math.sin(theta*3):-.25*Math.cos(theta))
        e.force=.21+.56*weight
        e.dir=Math.sin(theta)<0?-1:1
        e.speed=ms?e.speed+(speed-e.speed)*(1-Math.exp(-ms/54)):0
      }
      if(physical)follow(begin,0,0)
      if(id===1&&op.kind==='press'){e.wheels=bad?2:3;e.staged=true}
      const spring=['press','snap'].includes(op.kind),stamp=id===1&&op.kind==='press'
      len??=stamp?2.92:id===6&&['turn','rock','finish'].includes(key)?6.30:id===2&&['sew','sample'].includes(key)?5.16:id===5&&op.kind==='turn'?4.45:id===13&&op.kind==='pluck'?3.87:id===10&&key==='finish'?5.5:turns(op.kind)?2.8:({write:3.12,press:2.18,snap:2.05,look:2.1,paper:2.6,thread:2.8,fit:2.38})[op.kind]||2.36
      t=start
      audio.touch(e)
      const count=Math.ceil(len*60)
      for(let i=1;i<=count;i++){
        const u=i/count,z=!spring?u:stamp?Math.min(1,u/.46,(1-u)/.46):Math.min(1,u/.65,(1-u)/.35),p=clean?begin+u*(end-begin):.5-.5*Math.cos(z*Math.PI)
        if(spring&&u>.65&&!e.latched){e.p=1;audio.move(e);audio.strike(e);e.latched=true}
        const d=p-e.p
        t=start+len*u+(u>.5?hold:0)
        if(!physical)e.speed=Math.min(1,Math.abs(d)*300*count/(len*1000));e.dir=d<0?-1:1;e.force=.28+.65*p;e.p=p
        if(physical)follow(p,d,len*1000/count)
        audio.move(e)
        if(!e.latched&&p>=1){audio.strike(e);e.latched=true}
      }
      audio.release(e)
      segments[name]={key,start,len,hold}
    }
    let key=runKey(id),d
    stroke('brush','clean',true,.10,cleanTime/1000)
    stroke('again','clean',true,8.8,cleanTime/1000)
    stroke('fit','fixed',false,17.5,id===1?1.59:undefined)
    stroke('refit','fixed',false,20.85,id===1?1.59:undefined)
    stroke('run',key,false,24.2,d)
    stroke('replay',key,false,31.4,d)
    stroke('bad',key,true,38.6,d)
    for(let k=0;k<3;k++){
     const p=probes[id],site=p.sites[k]
     t=45.7+k
     audio.probe(id,site.label,k===p.fault,.94,(k-1)*.36,k)
     segments['probe'+k]={start:t,len:.6,hold:0}
    }
    stroke('hold','clean',true,48.8,1,.64)
    stroke('slow','clean',true,51,cleanTime/500)
    for(let k=0;k<3;k++)
     stroke('split'+k,'clean',true,67+3.3*k,cleanTime/3000,0,k/3,(k+1)/3)
    const res=await ctx.startRendering(),L=res.getChannelData(0),R=res.getChannelData(1)
    let peak=0,invalid=0
    const pcm=new Int16Array(2*L.length)
    for(let i=0;i<L.length;i++){
     if(!Number.isFinite(L[i]+R[i]))invalid++
     peak=Math.max(peak,Math.abs(L[i]),Math.abs(R[i]))
     pcm[2*i]=Math.round(Math.min(1,Math.max(-1,L[i]))*32767)
     pcm[2*i+1]=Math.round(Math.min(1,Math.max(-1,R[i]))*32767)
    }
    const ok=await fetch('/'+id+'.s16',{method:'POST',body:pcm.buffer});if(!ok.ok)throw Error('Save failed')
    return {id,hz,peak,invalid,segments,profile:audio.opt?.profile,close,intimate}
   },{id,profile:process.env.PROFILE,close,intimate:process.env.INTIMATE!=='0'})
   fs.writeFileSync(path.join(dest,id+'.json'),JSON.stringify(out))
   console.log(out.id,Math.round(200*Math.log10(out.peak))/10,out.invalid,out.profile)
  }
 }finally{await b.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>srv.close())
