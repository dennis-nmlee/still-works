import {vertex,fragment,depthFrag} from './lighting.js'
import {Assembly,unit,shape,pi,aim,add,projection,multiply,cos,sin,point} from './lathe.js'
import {modelsA} from './modelsA.js'
import {modelsB} from './modelsB.js'
import {modelsC} from './modelsC.js'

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
function buffered(gl,batch){
 const {verts,indices}=shape(batch.shape)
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
 if(!s.moving||!['cloth','brush'].includes(s.kind)||!target||s.p<.015||s.p>.99)return
 const [x,y,z,r]=target,h=sin(s.p*pi),left=s.left?-1:1
 const tip=[x+(s.p-.5)*r*1.45, y+.06+.07*sin(s.p*pi*5),z+.04]
 const v=unit([1.3*left,.87,1.1]),at=n=>add(tip,v,n+.28*(1-h))
 if(s.kind==='cloth'){
   for(let j=0;j<4;j++)R.ball(...add(at(.09),[0,j*.055,j*.046]),.38-j*.034,.136,.21,'fabric')
   return
 }
 R.rod(at(.84),at(5),.117,'darkwood')
 R.rod(at(.43),at(1.28),.128,'brass')
 for(let k of [.46,.51,1.21,1.25])R.rod(at(k),at(k+.025),.14,'bronze')
 for(let k=0;k<42;k++){
   const a=k*2.4,d=.015*Math.sqrt(k),off=[-.52*sin(a),cos(a),left*.68*sin(a)]
   R.rod(add(at(.48),off,d),add(at(k%4*.01),off,d*1.52),.016,k%4===0?'wood':k%4===1?'cream':'bronze')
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
  this.frames=0;this.bounds={}
 }
 draw(s,w,h){
  const g=this.g,R=this.R
  if(g.isContextLost())throw Error('The graphics context was interrupted')
  if(s.id!==this.job||this.atlas.cells.size>96){this.atlas.reset();this.job=s.id}
  if(this.canvas.width!==w||this.canvas.height!==h){this.canvas.width=w;this.canvas.height=h}
  const now=build(R,s)
  const [az,el]=dirs[s.id]||[.26,.36]
  const azimuth=az+(s.orbit||0),elevation=Math.max(.075,Math.min(1.35,el+(s.tilt||0)))
  const dir=[sin(azimuth)*cos(elevation),sin(elevation),cos(azimuth)*cos(elevation)]
  // No zoom pumping when the player lifts a lid, winds a handle or moves a tool.
  const tag=[s.id,s.open,s.key,!!s.peek].join('/')
  if(!this.basis||this.basis.tag!==tag)this.basis={...now,tag}
  const {size,center,target}=this.basis,extent=Math.max(...size)
  const origin=s.peek?target.slice(0,3):center
  const aspect=w/h, fov=.41, tan=Math.tan(fov/2)
  const view=aim(dir,[0,0,0])
  let distance=.1
  for(let i=0;i<8;i++){
    const [x,y,z]=point(view,(i&1?.5:-.5)*size[0],(i&2?.5:-.5)*size[1],(i&4?.5:-.5)*size[2])
    distance=Math.max(distance,Math.max(Math.abs(x)/aspect,Math.abs(y))/tan+z)
  }
  distance=s.peek?Math.max(2.4,(target[3]||1.32)/(Math.min(aspect,1)*tan)):(distance+1)*1.014
  const eye=add(origin,dir,distance),camera=multiply(projection(fov,aspect,.13,150),aim(eye,origin))
  const sun=unit([-.575,.707,.412]),ls=Math.max(extent*.98,4)
  const light=multiply([1/ls,0,0,0,0,1/ls,0,0,0,0,-1/(ls*2),0,0,0,-1,1],aim(add(center,sun,ls*2),center))
  repairTool(R,s,target)
  R.box(0,-.029,0,38,.05,38,"floor",0)
  this.atlas.refresh(g)
  const batches=Array.from(R.batches.values()).filter(b=>b.n)
  this.count=R.count
  function draw(b){
   g.bindVertexArray(b.vao)
   g.drawElementsInstanced(g.TRIANGLES,b.indexCount,g.UNSIGNED_SHORT,0,b.n)
  }
  const a=this.shade,sh=this.shadowWidth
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
  g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,w,h)
  g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT)
  const p=this.colour
  g.useProgram(p.p);g.uniformMatrix4fv(p.camera,false,camera);g.uniformMatrix4fv(p.light,false,light)
  g.uniform3fv(p.eye,eye);g.uniform3fv(p.centre,center);g.uniform1f(p.scale,extent);g.uniform2f(p.pixel,1.3/sh,1.3/sh)
  g.uniform1i(p.simple,Number(s.reduced||s.low))
  for(const b of batches)if(!b.glass)draw(b)
  g.enable(g.BLEND);g.blendFuncSeparate(g.SRC_ALPHA,g.ONE_MINUS_SRC_ALPHA,g.ONE,g.ONE_MINUS_SRC_ALPHA);g.depthMask(false)
  for(const b of batches)if(b.glass)draw(b)
  g.depthMask(true);g.disable(g.BLEND);g.bindVertexArray(null)
  this.frames++
 }
}
