// node audio10-check.cjs   (Playwright, optionally set CHROMIUM=/path/to/chromium)
// No running web server, game profile, external assets, microphone or sound output.
const {chromium}=require('playwright');
const {readFile}=require('node:fs/promises');
const http=require('node:http');
const server=http.createServer(async(req,res)=>{
 const name=req.url.split('?')[0];
 if(name==='/'){res.setHeader('Content-Type','text/html');res.end('<title>ASMR checks</title>');return}
 if(/^\/[a-zA-Z0-9-]+\.js$/.test(name)){
  try{const buf=await readFile(__dirname+name);res.setHeader('Content-Type','text/javascript');res.end(buf);return}catch{}
 }
 res.writeHead(404).end();
});
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined});
 try{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const page=await browser.newPage();
  await page.goto('http://127.0.0.1:'+server.address().port);
  const results=await page.evaluate(async()=>{
   const {BenchAudio}=await import('./audio.js');
   const {create,step,view,act,coupled,increment}=await import('./engine.js');
   const {probes}=await import('./probes.js');
   const check=(value,message)=>{if(!value)throw Error(message)};
   const db=x=>+(20*Math.log10(x||1e-9)).toFixed(1);
   let peak=0,tail=0,faintest=1,worst=0,strokeCount=0,distinct=0,total=0,sitePairs=0;
   for(let id=1;id<=20;id++){
    let t=.01;
    const rate=48000,ctx=new OfflineAudioContext(2,rate*6,rate);
    const audio=new BenchAudio({context:ctx,clock:()=>t});
    audio.setup({haptics:0,ambience:0});check(audio.unlock(),'unlock');
    let events=[];const hit=audio._hit.bind(audio);
    audio._hit=(e,bus,name,...args)=>{events.push(name);hit(e,bus,name,...args)};
    for(let i=0;i<3;i++){
     const x=probes[id].sites[i].label;
     const pair=[];
     for(const bad of [false,true]){
      t=.1+i*2+Number(bad);events=[];
      audio.probe(id,x,bad,1,i-1,i);pair.push(events.join(' '));
     }
     check(pair[0]&&pair[1]&&pair[0]!==pair[1],id+' '+x+' missing response');sitePairs++;
    }
    const pcm=await ctx.startRendering(),l=pcm.getChannelData(0),r=pcm.getChannelData(1);
    let last=0;
    for(let i=0;i<6;i++){
     let sum=0,energyL=0,energyR=0,mono=0;
     for(let j=0;j<rate;j++){
      const a=l[i*rate+j],b=r[i*rate+j],x=(a+b)/2;
      energyL+=a*a;energyR+=b*b;sum+=x*x;mono=Math.max(mono,Math.abs(x));
      peak=Math.max(peak,Math.abs(a),Math.abs(b));
      if(j>rate*.93)tail=Math.max(tail,Math.abs(x));
     }
     check(i<2?energyL>energyR:i>=4?energyR>energyL:true,id+' pan failed '+i);
     check(mono>.004,id+' silent site '+i);
     faintest=Math.min(faintest,mono);
     if(i%2)worst=Math.max(worst,Math.abs(db(Math.sqrt(sum/last))));
     last=sum;
    }
   }
   check(peak<.95&&tail<.0001,'probe overload or excessive tail');
   check(sitePairs===60&&worst<4,'probe contrast too loud');
   const silent=new BenchAudio();
   silent.setup({mute:true,haptics:0});
   silent.probe(1,'Hundreds catch',true);
   check(!silent.output&&silent.active.size===0,'probe created muted voices');
   silent.setup({mute:false});silent.suspend();
   silent.probe(1,'Hundreds catch',false);
   check(!silent.output&&silent.active.size===0,'probe woke sleeping bench');
   // Operation timing. Capture dry events to check exactly which sound fires.
   const a=new BenchAudio();a.setup({haptics:0});
   for(let id=1;id<=20;id++){
    const state=create(id);
    while(step(state)){
     const op=step(state);
     const play=choice=>{
      const e={...view(state,op),part:op.label,speed:.32,force:.46};
      if(op.wrong)e.good=op.right===choice;
      if(op.key==='verify')e.good=coupled(state);
      if(id===1&&op.kind==='press'){e.staged=true;e.wheels=increment(state.n,coupled(state)).wheels}
      const events=[];
      a._hit=(ev,bus,name)=>events.push({name,position:e.p,up:e.latched});
      a.touch(e);
      let latch=false;
      for(let i=1;i<=200;i++){
       e.latched=latch;e.p=i/200;a.move(e);
       if(!latch&&e.p>=.965){a.strike(e);latch=true}
      }
      if(['press','snap'].includes(op.kind)){
       for(let i=199;i>=0;i--){e.p=i/200;a.move(e)}
      }
      a.release(e);
      const count=x=>events.filter(h=>h.name===x).length;
      check(events.length>0,'silent '+id+' '+op.key);
      if(id===2&&op.key==='sew')check(count('needle')===32,'needle count');
      if(id===4&&op.key==='verify')check(!count('drop'),'liquid during isolated air test');
      if(id===6&&op.key==='rock')check(!count('apple')&&!count('peel'),'wooden gauge cut');
      if(id===7&&op.key==='emboss')check(count('vinyl')>=state.choice.length,'missing squeeze');
      if(id===8&&op.key==='spool')check(!count('crimp'),'spool stapled itself');
      if(id===8&&op.key==='fasten')check(events.some(ev=>ev.up&&ev.name==='wire'),'no wire feed on return');
      if(id===9&&op.key==='sum')check(!count('carry'),'carry on simple addition');
      if(id===10&&op.key==='sharpen')check(count('detent')===6,'pencil turn count');
      if(id===18&&op.kind==='wind')check(!count('flag'),'flag raised while winding');
      if(id===19&&op.key==='probe')check(!count('fibre'),'fibres with raised head');
      if(id===20&&op.kind==='turn')check(!count('type'),'clock turn printed');
      strokeCount++;
      return events.map(h=>h.name).join('/');
     };
     const correct=play(op.right);
     if(op.wrong)for(let i=0;i<op.options.length;i++){
      if(i===op.right)continue;
      if(play(i)!==correct)distinct++;
      total++;
     }
     check(act(state,op.key,op.right)===true,'broken sequence '+id+' '+op.key);
    }
   }
   check(distinct===total,'indistinguishable wrong choices '+(total-distinct));
   return {strokeCount,distinctWrongSettings:distinct,sitePairs,probePeakDb:db(peak),probeMinMonoPeakDb:db(faintest),probeTailDb:db(tail),maxPairRmsDeltaDb:worst};
  });
  console.log('PASS',results);
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
