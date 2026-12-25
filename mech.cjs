// Optional headless drawing regression. Install @napi-rs/canvas to run in Node 22+.
// Run node mech.cjs [job numbers]. Writes an inspection sheet under the OS temp folder.
const {createCanvas,Path2D,Canvas}=require('@napi-rs/canvas')
globalThis.Path2D=Path2D;globalThis.OffscreenCanvas=Canvas
const {draw}=require('./mechanism.js')
const {jobs}=require('./jobs.js')
const {create,step,view,act}=require('./engine.js')
const {createHash}=require('node:crypto')
const {writeFileSync}=require('node:fs')
const {tmpdir}=require('node:os')
const {join}=require('node:path')
const out=createCanvas(600,400),o=out.getContext('2d')
const ids=process.argv.slice(2).map(Number)
if(!ids.length)for(let id=1;id<=20;id++)ids.push(id)
const pages=Array.from({length:4},()=>createCanvas(1200,200*Math.ceil(ids.length/4)))
let calls=0
function frame(data){
 o.setTransform(1,0,0,1,0,0)
 draw(o,data);calls++
 const {a,b,c,d,e,f}=o.getTransform()
 if(a!==1||d!==1||b||c||e||f)throw Error('Transform leaked on '+data.id)
}
function hash(){return createHash('sha256').update(o.getImageData(0,0,600,400).data).digest('hex')}
for(const [j,id] of ids.entries()){
 let snap=new Set()
 for(let kind of ['turn','brush','oil','cloth','slide','write','test','press']){
  for(let i=0;i<4;i++){
   const data={id,stage:[0,5,8,(jobs[id]?.steps.length||15)-1][i],p:[.28,.42,.85,.99][i],phase:i*.163,kind,good:i===3,fixed:i>=2,fault:i===2,open:i===1,clean:i>1,aligned:i===3,value:id===1?'0099':undefined}
   frame(data)
   if(kind==='turn'){
    pages[i].getContext('2d').drawImage(out,j%4*300,Math.floor(j/4)*200,300,200)
    snap.add(hash())
   }
  }
 }
 if(snap.size<3)throw new Error('No movement: '+id)
 let count=0
 if(jobs[id]&&jobs.length===21){
  const state=create(id)
  while(step(state)){
   const op=step(state)
   for(const p of [0,.44,1])frame(view(state,op,p,(op.index+p)*.731))
   if(op.options&&op.key!=='style'){
    const copy=structuredClone(state)
    if(act(copy,op.key,op.right===0?1:0)!=='miss')throw Error('Expected wrong option')
    frame(view(copy,op,0,.71))
   }
   if(act(state,op.key,op.right)!==true||++count>30)throw Error('Cannot apply '+id+' '+op.key)
  }
 }
 console.log(id,snap.size,'distinct frames,',count,'live steps')
}
pages.forEach((page,i)=>writeFileSync(join(tmpdir(),'mech-'+i+'.jpg'),page.toBuffer('image/jpeg',91)))
console.log(calls,'frames drawn')
