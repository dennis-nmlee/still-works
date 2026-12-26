// Render every channel offered by the cabinet for both mechanical states.
// The test rejects any inactive channel and any audible channel missing from the menu.
export async function checkListening(progress=console.log){
 const {BenchAudio}=await import('./audio.js?v=19')
 const {view,dial}=await import('./engine.js?v=14')
 const {listeningLayers,runKey,listeningParts,listeningState}=await import('./listening.js?v=14')
 const check=(value,label)=>{if(!value)throw Error(label)}
 const rate=44100,stats={cases:0,comparisons:0,clean:0,fit:0,run:0,sample:0}
 let maximum=0,minMono=1,quietest=''
 const db=x=>+(20*Math.log10(x)).toFixed(2)
 async function render(id,key,bad,mode,category){
  const state=listeningState(id,key,bad)
  state.n=99
  if(id===1)state.value='0099'
  const op=dial(state,key)
  const label=[id,key,bad?'fault':'working',mode].join('/')
  check(op,'Invalid operation '+label)
  const ctx=new OfflineAudioContext(2,rate*2,rate)
  let t=0
  const a=new BenchAudio({context:ctx,clock:()=>t})
  a.setup({haptics:0,ambience:0})
  check(a.unlock(),'Failed opening '+label)
  check(await a.prepare(id),'Missing workshop foley for '+id)
  const hit=a._hit.bind(a),events=[]
  a._hit=(e,bus,name,...args)=>{
   if(a._listen(e,bus))events.push(bus+'/'+name)
   hit(e,bus,name,...args)
  }
  const e={...view(state,op),good:!bad,part:op.label,mode,x:.5,force:.35,dir:1,speed:.25}
  if(id===1&&op.kind==='press'){e.wheels=bad?2:3;e.staged=true}
  t=.06;a.touch(e)
  const stroke=['press','snap'].includes(op.kind)
  let latched=false
  for(let i=1;i<=24;i++){
   const up=stroke&&i>14,p=stroke?up?(24-i)/10:i/14:i/24
   const delta=p-e.p
   e.dir=delta<0?-1:1;e.force=.28+.65*p;e.speed=Math.min(1,Math.abs(delta)*18)
   e.p=p;e.latched=latched;t=.06+i/60
   a.move(e)
   if(!latched&&p>=.965){a.strike(e);latched=true}
  }
  a.release(e)
  await a.ceilingReady
  const pcm=await ctx.startRendering(),l=pcm.getChannelData(0),r=pcm.getChannelData(1)
  let peak=0,mono=0
  for(let i=0;i<l.length;i++){
   peak=Math.max(peak,Math.abs(l[i]),Math.abs(r[i]))
   mono=Math.max(mono,Math.abs((l[i]+r[i])*.5))
  }
  check(peak<=.90&&mono>.001&&events.length,'Bad signal '+label+' peak '+peak+' mono '+mono)
  check(mode==='all'||events.every(name=>name.startsWith(mode+'/')),'Leak into '+label)
  if(mono<minMono){minMono=mono;quietest=label}
  maximum=Math.max(maximum,peak)
  stats.cases++;stats[category]++
  return events.join(' ')
 }
 for(let id=1;id<=20;id++){
  const lead=runKey(id),runs=[]
  const expected=({2:'sew',4:'fill',7:'emboss',8:'fasten',10:'sharpen',15:'set',20:'arrival2'})[id]||'finish'
  check(lead===expected,'Unexpected listening operation '+id+' '+lead)
  const parts=listeningParts(id)
  const keys=[...new Set(['clean','fixed',lead,'finish'])]
  check(parts.length===keys.length&&parts.every(([key,name],index)=>key===keys[index]&&name===['Clean','Fit','Run','Sample'][index]),'Missing listening operation '+id)
  for(const bad of [false,true]){
   for(const [key] of parts){
    const category=key==='clean'?'clean':key==='fixed'?'fit':key===lead?'run':'sample'
    const modes=listeningLayers(id,key,bad)
    check(modes.includes('all')&&modes.includes('contact')&&new Set(modes).size===modes.length,'Invalid choices '+id+' '+key)
    if(key===lead)check(modes.includes('drive'),'No drive '+id)
    let available
    for(const mode of modes){
     const events=await render(id,key,bad,mode,category)
     if(mode==='all'){
      if(key===lead)runs.push(events)
      available=new Set(events.split(' ').map(event=>event.split('/')[0]))
     }
    }
    for(const bus of available)check(modes.includes(bus),'Hidden bus '+bus+' '+key+' '+id)
   }
  }
  check(runs.length===2&&runs[0]!==runs[1],'Same Run event sequence '+id)
  stats.comparisons++
  progress('Job '+id+' · '+lead+' · cumulative '+stats.cases)
 }
 return {...stats,maxStereoPeakDBFS:db(maximum),minMonoPeakDBFS:db(minMono),quietest}
}
