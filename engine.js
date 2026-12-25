import {needsDecision} from "./decisions.js?v=13"
import {advance,proof,misfit} from "./output.js?v=13"
import {jobs} from './jobs.js?v=13'
export const pad=(v,n=2)=>String(v).padStart(n,'0')
export const clone=x=>JSON.parse(JSON.stringify(x))
export const create=id=>({id,parts:{},settings:{},tests:[],tray:[],choice:'',hint:0,misses:0,error:'',peek:false,angle:null,phase:0,travel:0,n:id===1?99:0,strip:[],done:false,value:id===1?'0099':id===14?'12:58':'',trace:[]})
export const operations=s=>{
 if(s.done)return []
 let a=jobs[s.id].steps, i=a.findIndex(v=>!s.parts[v.key])
 if(i<0)return []
 return [a[i],...(a[i].parallel&&a[i+1]?.parallel&&!s.parts[a[i+1].key]?[a[i+1]]:[])]
}
export const step=s=>operations(s)[0]
export const dial=(s,key)=>jobs[s.id].steps.find(v=>v.key===key)
export const seated=(s,k)=>s.settings[k]===dial(s,k)?.right
export const coupled=s=>!!(s.parts.clean&&seated(s,'fixed'))
export const calibrated=s=>!!(coupled(s)&&seated(s,'aligned'))
export const closed=s=>!!(calibrated(s)&&s.parts.close&&!s.tray.length)
export const colors={Cherry:'#c24530',Lemon:'#f4c02e',Mint:'#6eba9f',Ochre:'#a16826',Indigo:'#254f85',Pine:'#145c52',Claret:'#9c3248',Rust:'#ba592c',Fir:'#386754',Denim:'#427baa',Red:'#b03b32',Blue:'#335785',Gold:'#c39146',Green:'#2f774f',Orange:'#df752e'}
export function increment(n,carry=true,single=true,cycle=0){
 if(!single&&cycle%2===0)return {n,wheels:0}
 let wheels=1
 for(let m=10;m<=1000&&n%m===m-1;m*=10)wheels++
 if(!carry&&wheels>2)wheels=2
 let span=10**wheels
 return {n:Math.floor(n/span)*span+((n+1)%span),wheels}
}
export function stamp(s){
 const shift=increment(s.n,coupled(s),s.settings.aligned!==1,s.strip.length)
 s.strip.push(pad(s.n,4));s.n=shift.n;s.value=pad(s.n,4)
 return shift.wheels
}
export function run(s,k){
 const a=s.parts,g=closed(s)
 if(s.id===1){
  if(k==='failure'||k==='again'){s.n=increment(k==='failure'?99:0,coupled(s)).n;s.value=pad(s.n,4);s.strip.push(s.value)}
  if(k.startsWith('print')||k==='finish')stamp(s)
  if(k==='verify')s.value=pad(increment(99,coupled(s)).n,4)
  if(k==='preset'){s.n=98;s.strip=[];s.value='0098'}
 }
 if(s.id===4){
  if(k==='extend')s.tube=1
  if(k==='verify')s.pressure=coupled(s)?1:0
  if(k==='draw')s.air=Number(g&&s.pressure===1&&s.tube===1)
  if(k==='fill'){s.ink=s.air&&a.dip&&g?1:0;s.air=0}
  if(k==='retract')s.tube=0
  if(k==='rough')s.ink=Math.max(0,(s.ink||0)-.12)
  if(k==='finish')s.wet=(s.ink||0)>.65&&!s.tube&&g
 }
 if(s.id===5){
  if(k==='ladder')s.loop=coupled(s)&&a.weight?'on hook':'dropped'
  if(k==='aligned')s.loop=s.loop==='on hook'&&calibrated(s)?'in column':'crossed'
  if(k==='row'||k==='finish')s.ticks=g&&s.loop==='in column'&&a.feed?(s.ticks||0)+48:0
 }
 advance(s,k,g,coupled(s))
}
export function result(s){
 if(!closed(s)||!s.parts.fixed||!s.parts.aligned)return false
 switch(s.id){
 case 1:return s.n===103&&s.strip.join(' ')==='0098 0099 0100 0101 0102'&&s.strip.join(" ")
 case 4:return s.wet&&s.pressure===1&&s.ink>.65&&s.tube===0&&'A continuous line'
 case 5:return s.ticks===96&&s.loop==='in column'&&!s.crossed&&'96 stitches · no gaps'
 default:return proof(s)
 }
}
export function hints(s,op=step(s)){
 let j=jobs[s.id]
 const first=op?.key==='aligned'&&s.id!==1?op.note:j.clue
 const second=s.error&&s.id!==1?s.error:j.relation
 const guide=op?.key==='style'?'Pick any option you like. '+op.note:op?.options?'Choose “'+op.options[op.right]+'”. '+(op.success||op.note):op?.label+'. '+op?.note
 return [first,second,guide]
}
export function act(s,key,choice,custom){
 const op=operations(s).find(v=>v.key===key)
 if(!op||needsDecision(s)||s.survey&&!s.survey.solved&&!s.survey.bypass)return false
 if(op.options&&(!Number.isInteger(choice)||!op.options[choice]))return false
 const j=jobs[s.id],trial=clone(s)
 trial.angle=null;trial.travel=0;trial.error='';trial.feedback=''
 if(op.options){
  trial.settings[key]=choice
  if(key==='style')trial.choice=op.options[choice]==='Custom'?(String(custom||'').trim().slice(0,9).toUpperCase()||'BENCH'):op.options[choice]
  else if(!seated(trial,key)){
   trial.error=op.wrong[choice>op.right?choice-1:choice]||op.wrong[0]
   trial.misses++;trial.peek=true
   if(s.id===1)trial.value=key==='fixed'?'0000':'0098'
   misfit(trial,key)
   Object.assign(s,trial);return 'miss'
  }else{trial.crossed=false;trial.feedback=op.success}
 }
 if(key==='open')trial.tray=[j.part]
 if(key==='close'){if(!trial.tray.includes(j.part))return false;trial.tray=[]}
 run(trial,key)
 if(key==='finish'){
  let proof=result(trial)
  if(!proof)return false
  trial.done=true;trial.proof=proof
  trial.peek=false
 }
 trial.parts[key]=true
 if(key==='verify'||key==='finish'||key==='aligned'||key==='fixed'||op.kind==='test'||key.startsWith('print'))trial.tests.push(key)
 trial.hint=0;trial.misses=0
 Object.assign(s,trial);return true
}
export function view(s,op=step(s),p=0,phase=s.phase){
 return {id:s.id,kind:op?.kind||'test',stage:op?.index||0,phase,p,open:!!s.tray.length,good:calibrated(s),clean:!!s.parts.clean,fixed:coupled(s),aligned:seated(s,'aligned'),fault:!!s.error,value:s.value,color:colors[s.choice]||null}
}
export function commit(s){return {id:s.id,proof:s.proof,choice:s.choice,strip:[...s.strip],value:s.value,trace:clone(s.trace||[]),photo:11,...(s.degrees?{degrees:[...s.degrees]}:{}),...(s.faces?{faces:[...s.faces]}:{})}}
export function pilot(id){
 const s=create(id)
 while(step(s)){let o=step(s);if(act(s,o.key,o.right)!==true)throw Error(id+' '+o.key)}
 return s
}
