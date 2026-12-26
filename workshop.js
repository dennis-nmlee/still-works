import {Radiance,access} from './radiance.js?v=14'
import {vertex,fragment,depthFrag} from './lighting.js?v=8'
import {Assembly,unit,shape,pi,aim,add,projection,multiply,cos,sin,point} from './lathe.js?v=8'
import {modelsA} from './modelsA.js?v=14'
import {modelsB} from './modelsB.js?v=14'
import {modelsC} from './modelsC.js?v=14'
import {anchors} from './anchors.js?v=14'
import {handTool} from './tools17.js?v=18'

function program(gl,v,f){
 const p=gl.createProgram()
 for(let [t,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
  const sh=gl.createShader(t)
  gl.shaderSource(sh,s);gl.compileShader(sh)
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
  gl.attachShader(p,sh);gl.deleteShader(sh)
 }
 gl.linkProgram(p)
 if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
 return new Proxy({p},{get:(a,k)=>k in a?a[k]:(a[k]=gl.getUniformLocation(p,k))})
}
function texture(gl,n){
 const t=gl.createTexture()
 gl.activeTexture(gl.TEXTURE0+n)
 gl.bindTexture(gl.TEXTURE_2D,t)
 return t
}
// The lathe parameter grids alternate winding on their two triangle halves.
// Orient them once on a unit-size part, including rolled edges whose vertices
// coincide before the vertex shader opens the bevel. Then both rasterizers
// can skip hidden faces without changing the silhouette or the normals.
export function orient(verts,indices){
 const p=new Float32Array(verts.length)
 for(let i=0;i<verts.length;i+=6)for(let k=i;k<i+3;k++)p[k]=verts[k]+.12*verts[k+3]
 for(let i=0;i<indices.length;i+=3){
  const a=indices[i]*6,b=indices[i+1]*6,c=indices[i+2]*6
  const x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2]
  const u=p[c]-p[a],v=p[c+1]-p[a+1],w=p[c+2]-p[a+2]
  const d=(y*w-z*v)*(verts[a+3]+verts[b+3]+verts[c+3])+
          (z*u-x*w)*(verts[a+4]+verts[b+4]+verts[c+4])+
          (x*v-y*u)*(verts[a+5]+verts[b+5]+verts[c+5])
  if(d<0){const t=indices[i+1];indices[i+1]=indices[i+2];indices[i+2]=t}
 }
}
function buffered(gl,batch){
 const {verts,indices}=shape(batch.shape)
 if(!batch.glass&&batch.shape!=='plate')orient(verts,indices)
 batch.indexCount=indices.length
 const vao=batch.vao=gl.createVertexArray()
 gl.bindVertexArray(vao)
 function data(target,a){
  gl.bindBuffer(target,gl.createBuffer());gl.bufferData(target,a,gl.STATIC_DRAW)
 }
 data(gl.ELEMENT_ARRAY_BUFFER,indices);data(gl.ARRAY_BUFFER,verts)
 for(let i=0;i<2;i++){
  gl.enableVertexAttribArray(i)
  gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,i*12)
 }
 gl.bindBuffer(gl.ARRAY_BUFFER,batch.buffer=gl.createBuffer())
 for(let i=0;i<8;i++){
  gl.enableVertexAttribArray(i+2)
  gl.vertexAttribPointer(i+2,4,gl.FLOAT,false,128,i*16);gl.vertexAttribDivisor(i+2,1)
 }
 gl.bindVertexArray(null)
}
class Atlas{
 constructor(gl){
  const c=this.canvas=document.createElement('canvas')
  c.width=c.height=1024;this.g=c.getContext('2d');this.cells=new Map()
  this.tex=texture(gl,2)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
 }
 cell(text){
  if(this.cells.has(text))return this.cells.get(text)
  const i=this.cells.size,x=i%8*128,y=Math.floor(i/8)*64,g=this.g
  g.font='bold 56px Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff'
  g.fillText(text,x+64,y+34,115)
  const w=Math.min(115,g.measureText(text).width+6)
  const cell=[(x+64-w*.5)/1024,(y+3)/1024,w/1024,58/1024]
  this.cells.set(text,cell);this.dirty=true;return cell
 }
 refresh(gl){
  if(this.dirty){
   gl.activeTexture(gl.TEXTURE2);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,this.canvas)
   gl.generateMipmap(gl.TEXTURE_2D);this.dirty=false
  }
 }
 reset(){this.cells.clear();this.g.clearRect(0,0,1024,1024);this.dirty=true}
}
export function repairTool(R,s,target){
 if(!target||!(s.p>0))return
 if(s.p>=1&&!(s.kind==='press'&&s.moving))return
 const yaw=(dirs[s.id]?.[0]||0)+(s.orbit||0)
 if(!['cloth','brush'].includes(s.kind))return handTool(R,s,yaw)
 const [x,y,z,r]=target,left=s.left?-1:1
 // Each pass works another strip. The handle rolls as pressure changes,
 // with the bristles trailing and the folded cloth changing its contact edge.
 const phase=s.p*3*pi,travel=-.5*cos(phase),touch=sin(phase),h=Math.abs(touch)
 const edge=Math.min(s.p,1-s.p),u=Math.max(0,1-edge/.068),out=u*u*(3-2*u)
 const side=left*out*10,vertical=s.id===16
 const span=({3:.29,4:.38,5:.32,6:.4,7:.45,9:.4,11:.51,14:.42,16:.62,19:.9,20:.67})[s.id]||.68
 const pass=sin(pi*(s.p-.5)),rock=sin(phase*2)
 const tip=[x+(vertical?.093*sin(phase*3):travel*r*span)+cos(yaw)*side,
  y+.017+.034*(1-h)+3.2*out+(vertical?travel*r*.85:.051*pass),z+.027+.042*pass-sin(yaw)*side]
 if(s.kind==='cloth'){
  // Fold a chamfered pad and roll the stitched edge away from the part.
  R.group(...tip,-.27+.15*pass,.18*touch,.11*rock,()=>{
   const w=vertical?.344:.5
   for(let j=0;j<3;j++){
    R.box(0,.033+j*.048-h*.015,.041+j*.023,w-.024*j,.071,.244,'fabric',.034)
    R.rod([-.5*w+.035,.034+j*.048,.159+j*.023],[.5*w-.035,.034+j*.048,.159+j*.023],.024,'fabric')
   }
   for(let j=-3;j<=3;j++)R.box(j*.109*w,.172-h*.015,.048,.073*w,.012,.011,'bronze',.004)
  })
  return
 }
 // Enter the falling-card clock from below its raised crystal.
 const v=unit([left*(1.38+.16*pass)+.18*touch,s.id===14?-.59:.96+.26*pass+.16*rock,1+.15*touch])
 const at=n=>add(add(tip,v,n+.012*(1-h)),[1,0,0],touch*.062*Math.min(1,n*3))
 R.rod(at(.74),at(3.25),.082,'darkwood')
 R.ball(...at(3.25),.082,.082,.082,'darkwood')
 R.rod(at(.34),at(.962),.092,'brass')
 for(const k of [.362,.41,.85,.903])R.rod(at(k),at(k+.022),.1,'bronze')
 for(let k=0;k<36;k++){
   const a=k*2.4+pass*.43,d=.012*Math.sqrt(k),off=[-.52*sin(a),cos(a),left*.68*sin(a)]
   R.rod(add(at(.372),off,d),add(at(k%4*.009),off,d*(1.2+.46*h)),.013,k%4===0?'wood':k%4===1?'cream':'bronze')
 }
}
export function build(R,s){
 R.reset()
 ;(s.id<=7?modelsA:s.id<=13?modelsB:modelsC)(R,s)
 if(!Number.isFinite(R.min[0]+R.max[1]))throw Error('Invalid model '+s.id)
 const center=R.min.map((v,i)=>(v+R.max[i])/2)
 const size=R.max.map((v,i)=>Math.max(.1,v-R.min[i]))
 R.measure=false
 return {center,size,target:R.target||[...center,Math.max(...size)*.29]}
}
export const dirs={2:[.37,.54],3:[.34,.18],4:[.28,.54],5:[.41,.68],6:[.27,.31],7:[.12,.59],8:[.45,.39],9:[.26,.56],10:[.42,.33],11:[.31,.38],12:[.43,.39],13:[.21,.73],14:[.28,.22],15:[.44,.31],16:[.22,.34],17:[.26,.17],18:[.26,.2],19:[.22,.47],20:[.29,.46]}
// The two renderers share the same lens, fitting and motion. Never derive the
// framing from a moving crank or needle. Only reconsider it at a rest pose.
export const panMs=2260
const lens=Math.tan(.205)
const look=(a,b)=>[sin(a)*cos(b),sin(b),cos(a)*cos(b)]
const lerp=(a,b,t)=>a+(b-a)*t
const blend=(a,b,t)=>a.map((v,i)=>lerp(v,b[i],t))
// Moving the eye alone cannot change a shadow. Match all instance records,
// including label UVs and materials, before reusing the light pass.
export function changedScene(R,s,center,extent){
 if(s.moving){R.lightKey=null;return true}
 const key=[s.id,...center,extent].join('/')
 let changed=R.lightKey!==key
 R.lightKey=key
 for(const b of R.batches.values()){
  const n=b.n*32
  if(!changed&&b.storedN===n){
   let i=0
   while(i<n&&b.data[i]===b.stored[i])i++
   if(i===n)continue
  }
  changed=true
  if(!b.stored||b.stored.length<n)b.stored=new Float32Array(n)
  b.stored.set(b.data.subarray(0,n))
  b.storedN=n
 }
 return changed
}
function fit(size,dir,aspect){
 const view=aim(dir,[0,0,0])
 let distance=.1
 for(let i=0;i<8;i++){
  const [x,y,z]=point(view,(i&1?.5:-.5)*size[0],(i&2?.5:-.5)*size[1],(i&4?.5:-.5)*size[2])
  distance=Math.max(distance,Math.max(Math.abs(x)/aspect,Math.abs(y))/lens+z)
 }
 return (distance+1)*1.014
}
// While the fault is unknown the lens must frame all three test sites,
// not the next repair task. Fit their projected coordinates in perspective
// and leave a clear strip above or below the mechanism for its letters.
function fitSites(id,dir,aspect){
 const sites=anchors[id],mid=sites[0].map((_,i)=>sites.reduce((s,p)=>s+p[i],0)/sites.length)
 const camera=aim(add(mid,dir),mid)
 const pts=sites.map(p=>{const [x,y,z]=point(camera,...p);return [x,y,z+1]})
 const top=id===16||id===17
 const margins=[[-.61,.61,lens*aspect],top?[-.50,.31,lens]:[-.16,.53,lens]]
 let distance=Math.max(4,.88/(lens*Math.min(1,aspect)))
 // Find the minimum eye distance at which every pair can fit.
 for(const [i,[low,high,tan]] of margins.entries())for(const p of pts)for(const q of pts){
  distance=Math.max(distance,((p[i]-q[i])/tan+high*p[2]-low*q[2])/(high-low))
 }
 const [x,y]=margins.map(([low,high,tan],i)=>{
  const min=Math.max(...pts.map(p=>p[i]-high*tan*(distance-p[2])))
  const max=Math.min(...pts.map(p=>p[i]-low*tan*(distance-p[2])))
  return (min+max)*.5
 })
 return {origin:mid.map((v,i)=>v+camera[4*i]*x+camera[4*i+1]*y),distance}
}
export class WorkshopCamera{
 constructor(refresh){
  this.refresh=refresh
  this.redraw=()=>{this.pending=null;if(this.active)this.refresh?.()}
 }
 sample(s,bounds,aspect,t=performance.now()){
  const [az,el]=dirs[s.id]||[.26,.36],base=look(az,el)
  const fresh=this.id!==s.id,instant=fresh||s.fast||s.reduced
  const peek=!!s.peek
  const tag=[s.id,s.open,s.key,peek,s.fault,s.done].join('/')
  if(fresh||tag!==this.tag){
   this.tag=tag
   // Small changes at the edge of the object (tape, a single tooth,
   // loose yarn) should never make the whole machine drift on the bench.
   const ref=this.bounds,extent=ref&&Math.max(...ref.size)
   if(fresh||bounds.size.some((v,i)=>Math.abs(v-ref.size[i])>extent*.09||
      Math.abs(bounds.center[i]-ref.center[i])>extent*.045))this.bounds=bounds
   this.target=bounds.target
   // The nib traverses the sheet. Frame its whole line, even on a regrip.
   if(s.id===4&&s.kind==='write')this.target=[.085,.10,1.11,1.93]
  }
  const {size,center}=this.bounds,target=this.target,prev=this.goal
  // Ignore half-pixel aspect differences caused by adaptive resolution.
  const ratio=!fresh&&Math.abs(aspect/prev.aspect-1)<.004?prev.aspect:aspect
  const survey=s.state?.survey
  const testing=peek&&survey&&!survey.solved&&!survey.bypass&&s.open&&!s.done
  const layout=testing?fitSites(s.id,look(az+(s.orbit||0),Math.max(.075,Math.min(1.35,el+(s.tilt||0)))),ratio):null
  const origin=layout?.origin??(peek?target.slice(0,3):center)
  // Leave room for travel on the long cranks. Shorter assemblies with
  // empty corners can come closer without cropping their controls.
  const framing=({2:.962,3:.945,4:.945,5:.88,6:.981,7:.978,8:.965,9:.973,
    10:.969,11:.959,12:.932,13:.969,14:.952,15:.946,16:.983,17:.966,18:.963,19:.955,20:.981})[s.id]||1
  const distance=layout?.distance??(peek?Math.max(2.4,(target[3]||1.32)/(Math.min(ratio,1)*lens)):fit(size,base,ratio)*framing)
  const lift=s.id===3&&peek&&['target','aligned','focus'].includes(s.key)?1.16-el:0
  const goal={size,center,origin,distance,aspect:ratio,macro:+peek,lift}
  if(instant){
   this.id=s.id;this.current=this.goal=goal;this.from=null
   this.yaw=s.orbit||0
  }else if(prev.size!==size||prev.aspect!==ratio||prev.macro!==+peek||
       prev.lift!==lift||prev.distance!==distance||prev.origin.some((v,i)=>v!==origin[i])){
   // A second tap or an undo starts at the last frame the player saw.
   this.from=this.current;this.start=t;this.goal=goal;this.duration=panMs*(s.pace==="extra"?1.45:s.pace==="brisk"?.81:1)
  }
  if(this.from){
   // A background tab or a stalled software renderer must not skip the
   // rest of a pan on the first frame back. Stretch only that long gap.
   if(this.start<t)this.start+=Math.max(0,t-this.last-78)
   const a=this.from,b=this.goal,u=Math.min(1,Math.max(0,(t-this.start)/this.duration))
   const f=u*u*u*(10+u*(6*u-15))
   // Interpolating logarithmic distance gives uniform perceived zoom.
   this.current={lift:lerp(a.lift,b.lift,f),size:blend(a.size,b.size,f),center:blend(a.center,b.center,f),
    origin:blend(a.origin,b.origin,f),aspect:lerp(a.aspect,b.aspect,f),
    distance:a.distance*(b.distance/a.distance)**f,macro:lerp(a.macro,b.macro,f)}
   if(u===1){this.current=this.goal;this.from=null}
  }
  // Keep the tilt within the visible arc, especially above a magnified
  // part. Otherwise the return can spend several frames against a stop.
  const level=el+this.current.lift
  const pitch=Math.max(.075-level,Math.min(1.35-level,s.tilt||0))
  if(instant)this.pitch=pitch
  const dt=fresh?0:Math.max(0,Math.min(this.active?64:17,t-this.last))
  const dy=(s.orbit||0)-this.yaw,dp=pitch-this.pitch
  const yaw=Math.atan2(sin(dy),cos(dy))
  let turning=Math.abs(yaw)+Math.abs(dp)>.0006
  // On leaving inspection, ease from the last displayed angle along the
  // shortest arc to this machine's work pose. A new drag can interrupt it.
  if(instant||!s.workView)this.returning=null
  else if(!this.returning&&turning)
   this.returning={yaw:-yaw,pitch:this.pitch,start:t,duration:Math.min(860,260+200*Math.hypot(yaw,dp))}
  if(this.returning){
   const a=this.returning
   if(a.start<t)a.start+=Math.max(0,t-this.last-78)
   const u=Math.min(1,Math.max(0,(t-a.start)/a.duration)),left=1-u*u*(3-2*u)
   this.yaw=a.yaw*left;this.pitch=a.pitch*left
   turning=u<1
   if(!turning)this.returning=null
  }else if(turning){
   // Direct inspection follows the finger with a short, non-oscillating response.
   // Limit angular travel after a skipped display refresh, even on a fast flick.
   const k=Math.min(1-Math.exp(-dt/115),dt*.00165/Math.hypot(yaw,dp))
   this.yaw+=yaw*k;this.pitch+=dp*k
  }else{this.yaw=s.orbit||0;this.pitch=pitch}
  this.last=t
  this.active=!!this.from||turning
  if(this.active&&this.pending==null&&this.refresh&&typeof requestAnimationFrame==='function')
   this.pending=requestAnimationFrame(this.redraw)
  if(!this.active&&this.pending!=null){cancelAnimationFrame(this.pending);this.pending=null}
  const q=this.current,dir=look(az+this.yaw,Math.max(.075,Math.min(1.35,el+this.pitch+q.lift)))
  // A rotating object can need more clearance. Do not zoom inward when
  // the narrow side turns toward the viewer, especially on tall phones.
  let dist=q.distance
  if(q.macro<1&&(this.yaw||this.pitch))
   dist+=(1-q.macro)*Math.max(0,fit(q.size,dir,q.aspect)-fit(q.size,base,q.aspect)*framing)
  // If a new row of choices changes canvas height, hold the top of the
  // projected image still, then pan to its new centre over the same curve.
  // Carry the out-of-focus cabinet along with a dolly. Angles use sine
  // so an orbit through the wrap point cannot flip the background.
  this.rail={x:4.5*sin(this.yaw)-q.macro*6.7*(q.origin[0]-q.center[0])/Math.max(...q.size),
   y:3-10*el-10*Math.sin(this.pitch+q.lift)+q.macro*7*(q.origin[1]-q.center[1])/Math.max(...q.size),
   zoom:1.24+.52*q.macro+.26*Math.abs(Math.sin(this.pitch+q.lift))}
  const relative=aspect/q.aspect
  const matrix=aim(add(q.origin,dir,dist),q.origin)
  this.project=xyz=>{
   const [x,y,z]=point(matrix,...xyz), f=-.5*relative/(lens*z)
   return [.5+x*f/aspect,relative*.5-y*f]
  }
  return {origin:q.origin,eye:add(q.origin,dir,dist),center:q.center,size:q.size,
   target,tan:lens/relative,offset:relative-1,active:this.active}
 }
}
export function followLens(canvas,camera){
 const node=canvas.parentElement
 if(!node||node.id!=='object')return
 const {x,y,zoom}=camera.rail
 const style='translate3d('+x.toFixed(3)+'%,'+y.toFixed(3)+'%,0) scale('+zoom.toFixed(4)+')'
 if(style!==camera.lastRail){
  node.style.setProperty('--bench-pan',style)
  node.closest('#work')?.style.setProperty('--bench-pan',style)
  camera.lastRail=style
 }
}
export class Bench{
 constructor(canvas,refresh){
  this.canvas=canvas
  const g=this.g=canvas.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:false,preserveDrawingBuffer:true,powerPreference:'low-power'})
  if(!g)throw Error('WebGL2 unavailable')
  const T=g.TEXTURE_2D
  this.colour=program(g,vertex,fragment)
  this.shade=program(g,vertex,depthFrag)
  texture(g,0)
  g.texImage2D(T,0,g.RGBA,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array([48,40,29,255]))
  g.generateMipmap(T)
  const img=new Image()
  img.onload=()=>{g.activeTexture(g.TEXTURE0);g.texImage2D(T,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,img);g.generateMipmap(T);refresh?.()}
  img.src='sw-light.webp'
  texture(g,1)
  const noise=new Uint8Array(256*256*4)
  let seed=37
  for(let i=0;i<noise.length;i++){seed=(Math.imul(1664525,seed)+1013904223)>>>0;noise[i]=seed>>>24}
  g.texImage2D(T,0,g.RGBA,256,256,0,g.RGBA,g.UNSIGNED_BYTE,noise);g.generateMipmap(T)
  this.atlas=new Atlas(g);this.R=new Assembly(this.atlas)
  const depth=texture(g,3)
  const px=this.shadowWidth=1024
  g.texImage2D(T,0,g.DEPTH_COMPONENT24,px,px,0,g.DEPTH_COMPONENT,g.UNSIGNED_INT,null)
  for(let [k,v] of [[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_COMPARE_MODE,g.COMPARE_REF_TO_TEXTURE],[g.TEXTURE_COMPARE_FUNC,g.LEQUAL]])g.texParameteri(T,k,v)
  this.frame=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,this.frame)
  g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,T,depth,0);g.drawBuffers([g.NONE]);g.readBuffer(g.NONE)
  if(g.checkFramebufferStatus(g.FRAMEBUFFER)!==g.FRAMEBUFFER_COMPLETE)throw Error('Shadow framebuffer')
  g.bindFramebuffer(g.FRAMEBUFFER,null)
  g.useProgram(this.colour.p)
  for(const [k,v] of ['env','grain','face','depth'].entries())g.uniform1i(this.colour[v],k)
  g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);g.clearColor(0,0,0,0)
  this.field=new Radiance(refresh)
  this.volume=g.createTexture()
  g.activeTexture(g.TEXTURE4);g.bindTexture(g.TEXTURE_3D,this.volume)
  g.uniform1i(this.colour.chamber,4)
  for(const [k,v] of [[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_R,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_3D,k,v)
  g.texImage3D(g.TEXTURE_3D,0,g.RGBA8,1,1,1,0,g.RGBA,g.UNSIGNED_BYTE,null)
  this.footprint=texture(g,5)
  g.uniform1i(this.colour.receiver,5)
  for(const [k,v] of [[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(T,k,v)
  g.texImage2D(T,0,g.RG8,1,1,0,g.RG,g.UNSIGNED_BYTE,null)
  this.frames=0;this.cam=new WorkshopCamera(refresh)
 }
 draw(s,w,h){
  const g=this.g,R=this.R
  if(g.isContextLost())throw Error('The graphics context was interrupted')
  if(s.id!==this.job||this.atlas.cells.size>96){this.atlas.reset();this.job=s.id}
  if(this.canvas.width!==w||this.canvas.height!==h){this.canvas.width=w;this.canvas.height=h}
  const aspect=w/h
  const {size,center,target,origin,eye,tan,offset}=this.cam.sample(s,build(R,s),aspect)
  followLens(this.canvas,this.cam)
  const extent=Math.max(...size),lensMatrix=projection(2*Math.atan(tan),aspect,.13,150)
  lensMatrix[9]=offset
  const camera=multiply(lensMatrix,aim(eye,origin))
  const sun=unit([-.575,.707,.412]),ls=Math.max(extent*.98,4)
  const light=multiply([1/ls,0,0,0,0,1/ls,0,0,0,0,-1/(ls*2),0,0,0,-1,1],aim(add(center,sun,ls*2),center))
  repairTool(R,s,target)
  R.box(0,-.029,0,86,.05,86,"floor",0)
  this.atlas.refresh(g)
  const batches=Array.from(R.batches.values()).filter(b=>b.n)
  this.count=R.count
  function draw(b){
   g.bindVertexArray(b.vao)
   g.drawElementsInstanced(g.TRIANGLES,b.indexCount,g.UNSIGNED_SHORT,0,b.n)
  }
  const a=this.shade,sh=this.shadowWidth
  g.enable(g.CULL_FACE)
  if(changedScene(R,s,center,extent)){
   g.bindFramebuffer(g.FRAMEBUFFER,this.frame);g.viewport(0,0,sh,sh)
   g.clear(g.DEPTH_BUFFER_BIT);g.useProgram(a.p);g.uniformMatrix4fv(a.camera,false,light)
   g.enable(g.POLYGON_OFFSET_FILL);g.polygonOffset(1.12,1.5)
   for(const b of batches){
     if(!b.vao)buffered(g,b)
     g.bindBuffer(g.ARRAY_BUFFER,b.buffer)
     g.bufferData(g.ARRAY_BUFFER,b.data,g.DYNAMIC_DRAW,0,32*b.n)
     if(!b.glass&&b.shape!=='plate')draw(b)
   }
   g.disable(g.POLYGON_OFFSET_FILL)
   g.bindFramebuffer(g.FRAMEBUFFER,null);
  }
  g.viewport(0,0,w,h)
  g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT)
  const p=this.colour
  g.useProgram(p.p);g.uniformMatrix4fv(p.camera,false,camera);g.uniformMatrix4fv(p.light,false,light)
  g.uniform3fv(p.eye,eye);g.uniform3fv(p.centre,center);g.uniform1f(p.scale,extent);g.uniform2f(p.pixel,1.3/sh,1.3/sh)
  const sample=this.field.sample(s)
  if(sample&&sample!==this.uploaded){
   g.activeTexture(g.TEXTURE4)
   g.texImage3D(g.TEXTURE_3D,0,g.RGBA8,96,80,128,0,g.RGBA,g.UNSIGNED_BYTE,sample.volume)
   g.activeTexture(g.TEXTURE5)
   g.texImage2D(g.TEXTURE_2D,0,g.RG8,384,384,0,g.RG,g.UNSIGNED_BYTE,sample.floor)
   this.uploaded=sample
  }else if(!sample)this.uploaded=null
  const bounds=sample?.box||[-4,0,-4,8,8,8,7]
  g.uniform3fv(p.corner,bounds.slice(0,3));g.uniform3fv(p.extents,bounds.slice(3,6))
  g.uniform3f(p.travel,access(s),this.field.mix,bounds[6])
  g.uniform1i(p.simple,Number(!!s.low))
  for(const b of batches)if(!b.glass&&b.shape!=='plate')draw(b)
  g.disable(g.CULL_FACE)
  for(const b of batches)if(b.shape==='plate')draw(b)
  g.enable(g.BLEND);g.blendFuncSeparate(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA,g.ONE,g.ONE_MINUS_SRC_ALPHA);g.depthMask(false)
  for(const b of batches)if(b.glass)draw(b)
  g.depthMask(true);g.disable(g.BLEND);g.bindVertexArray(null)
  this.frames++
 }
}
