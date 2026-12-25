// Geometry for the workbench. Matrices are column major and dimensions use bench units.
export const pi=Math.PI, tau=2*pi, sin=Math.sin,cos=Math.cos
export const unit=v=>{const d=Math.hypot(...v)||1;return v.map(x=>x/d)}
export const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
export const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
export const add=(a,b,s=1)=>a.map((v,i)=>v+b[i]*s)
export const identity=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]
export function multiply(a,b){
 const r=[]
 for(let i=0;i<16;i+=4)for(let k=0;k<4;k++)r[i+k]=a[k]*b[i]+a[k+4]*b[i+1]+a[k+8]*b[i+2]+a[k+12]*b[i+3]
 return r
}
export function point(m,x,y,z){
 return [m[12]+x*m[0]+y*m[4]+z*m[8],m[13]+x*m[1]+y*m[5]+z*m[9],m[14]+x*m[2]+y*m[6]+z*m[10]]
}
export function transform(x,y,z,a=0,b=0,c=0){
 const i=cos(a),j=sin(a),k=cos(b),l=sin(b),m=cos(c),n=sin(c)
 return [m*k,n*k,-l,0,m*l*j-n*i,n*l*j+m*i,k*j,0,m*l*i+n*j,n*l*i-m*j,k*i,0,x,y,z,1]
}
export function aim(origin,target){
 const z=unit(add(origin,target,-1)),x=unit(cross([0,1,0],z)),y=cross(z,x)
 return [x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,origin),-dot(y,origin),-dot(z,origin),1]
}
export function projection(fov,aspect,near=.1,far=100){
 const s=1/Math.tan(fov/2),d=near-far
 return [s/aspect,0,0,0,0,s,0,0,0,0,(far+near)/d,-1,0,0,2*far*near/d,0]
}
export function shape(name){
 const verts=[],indices=[]
 function grid(n,m,fn){
  const index=verts.length/6
  for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
   verts.push(...fn(i,j))
   if(i<n&&j<m){let k=index+i+j*(n+1);indices.push(k,k+n+1,k+1,k+1,k+n+1,k+n+2)}
  }
 }
 if(name==='box'){
  // The vertex shader offsets the eight corners along these normals to form a rolled edge.
  const path=[-1,-.4142,0,0,.4142,1]
  for(let a=0;a<3;a++)for(const dir of [-1,1])grid(5,5,(i,j)=>{
   const p=[0,0,0],q=[0,0,0],b=(a+1)%3,c=(a+2)%3
   p[a]=q[a]=dir;p[b]=i<3?-1:1;p[c]=j<3?-1:1;q[b]=path[i];q[c]=path[j]
   return [...p,...unit(q)]
  })
 }else if(name==='plate'){
  grid(1,1,(i,j)=>[2*i-1,2*j-1,0,0,0,1])
 }else if(name==='ball'||name==='small'){
  const n=name==='ball'?32:14,m=n/2
  grid(n,m,(i,j)=>{
   const a=i*tau/n,b=(j/m-.5)*pi,v=[cos(a)*cos(b),sin(b),sin(a)*cos(b)]
   return [...v,...v]
  })
 }else if(name.startsWith('apple')){
  // Each quarter turn has its own patch. Its two helical edges and normals
  // coincide with the preceding and following course until the skin comes off.
  const q=+name.slice(5)
  const surface=(s,a)=>{
   const t=Math.max(-1,Math.min(1,s)),k=1-t*t
   const d=Math.sqrt(k)*(.967+.068*t+.093*t*t)
   const rib=cos(5*a+.14*t)*(.006+.034*t**4)
   const r=d*(1+rib)
   const x=t-t**15*(.146+rib)
   return [x,r*sin(a),r*cos(a)]
  }
  grid(12,6,(i,j)=>{
   const turn=(q+i/12)*.25,a=turn*tau,t=(turn+j/6)/4-1
   const p=surface(t,a),e=.0001
   const axial=add(surface(t+e,a),surface(t-e,a),-1)
   const circum=add(surface(t,a+e),surface(t,a-e),-1)
   const n=Math.abs(t)>.999999?[Math.sign(t),0,0]:unit(cross(axial,circum))
   return [...p,...n]
  })
 }else if(name==='ring'){
  grid(40,10,(i,j)=>{
   const a=i*tau/40,b=j*tau/10
   return [cos(a),0,sin(a),cos(b)*cos(a),sin(b),cos(b)*sin(a)]
  })
 }else if(name.startsWith('gear')){
  const teeth=Number(name.slice(4)),n=teeth*4
  const edge=k=>{const angle=tau*(k+[0,.1,-.1,0][k%4])/n,r=(k%4===1||k%4===2)?1:1-Math.min(.16,2.0/teeth);return [cos(angle)*r,0,sin(angle)*r]}
  for(const d of [1,-1])grid(n,1,(i,j)=>{let p=edge(i);return [j*p[0],d,j*p[2],0,d,0]})
  for(let k=0;k<n;k++){
   const q=edge(k),v=edge(k+1),u=unit(cross([0,1,0],add(v,q,-1)))
   grid(1,1,(i,j)=>[i?v[0]:q[0],2*j-1,i?v[2]:q[2],...u])
  }
 }else{
  const n=name==='cyl'?36:12
  const levels=[[-1,0,-1,0],[-1,1,-1,0],[-1,1,-.707,.707],[-1,1,0,1],[1,1,0,1],[1,1,.707,.707],[1,1,1,0],[1,0,1,0]]
  grid(n,levels.length-1,(i,j)=>{
   const a=i*tau/n,[y,r,v,t]=levels[j]
   return [r*cos(a),y,r*sin(a),cos(a)*t,v,sin(a)*t]
  })
 }
 return {verts:new Float32Array(verts),indices:new Uint16Array(indices)}
}
export const finishes={
 steel:['b5b0a2',.93,.31,1],chrome:['e3e2dc',.97,.17,1],brass:['dca45b',.94,.32,1],bronze:['86512e',.91,.42,1],iron:['595a54',.86,.4,1],
 rubber:['201e1a',0,.72,2],black:['191c1c',.2,.29,3],wood:['9b4923',.03,.33,4],darkwood:['5a2c16',.04,.29,4],cream:['ded0aa',.12,.31,3],
 red:['942619',.21,.28,3],green:['215045',.2,.29,3],glass:['c4e6ed',.09,.1,5],blue:['254766',.22,.27,3],
 leather:['39281a',.03,.67,2],paper:['eee1bd',0,.76,6],fabric:['cdbd9a',0,.85,7],ink:['142a30',.01,.13,3],copper:['c97e53',.91,.29,1],gold:['fac876',.97,.20,1],
 floor:['392c1f',0,.8,8]
}
const colors=new Map()
export function pigment(k){
 if(colors.has(k))return colors.get(k)
 let [hex,m,r,t]=finishes[k]||[String(k||'aaaaaa').replace('#',''),.09,.36,3]
 if(hex.length===3)hex=hex.replace(/./g,c=>c+c)
 const c=parseInt(hex.slice(0,6),16)
 const v=[(c>>16)/255,(c>>8&255)/255,(c&255)/255,m,r,t]
 colors.set(k,v);return v
}
// Each instance is one aligned 128-byte record for both the shadow and eye passes.
export class Assembly{
 constructor(atlas){
  this.batches=new Map();this.atlas=atlas
  for(const method of ['group','gear','rod','cyl','ball','torus','path','label','box','screw','focus'])this[method]=this[method].bind(this)
  this.reset()
 }
 reset(){
  for(const b of this.batches.values())b.n=0
  this.min=[Infinity,Infinity,Infinity];this.max=[-Infinity,-Infinity,-Infinity]
  this.m=identity;this.target=null;this.measure=true;this.count=0
 }
 group(x,y,z,rx,ry,rz,f){
  const m=this.m;this.m=multiply(m,transform(x,y,z,rx,ry,rz));f();this.m=m
 }
 focus(x,y,z,r=1.4){this.target=[...point(this.m,x,y,z),r]}
 part(shape,m,s,detail,material,kind,uv){
  const [red,green,blue,metal,rough,type]=pigment(material)
  const key=shape+(type===5?'!':'')
  let b=this.batches.get(key)
  if(!b)this.batches.set(key,b={shape,glass:type===5,data:new Float32Array(32*40),n:0})
  let i=(b.n++)*32
  if(i===b.data.length){const next=new Float32Array(i*2);next.set(b.data);b.data=next}
  const a=b.data;a.set(m,i);a.set(s,i+16);a[i+19]=detail
  a.set([red,green,blue,metal,rough,type,kind,0],i+20)
  if(uv)a.set(uv,i+28)
  this.count++
  if(this.measure&&type!==8){
   for(let k=0;k<3;k++){
    const extent=Math.abs(m[k])*s[0]+Math.abs(m[4+k])*s[1]+Math.abs(m[8+k])*s[2]
    this.min[k]=Math.min(this.min[k],m[k+12]-extent)
    this.max[k]=Math.max(this.max[k],m[k+12]+extent)
   }
  }
 }
 at(x,y,z,axis='y',angle=0){
  const rot=transform(x,y,z,axis==='z'?pi/2:0,0,axis==='x'?-pi/2:0)
  return multiply(this.m,angle?multiply(rot,transform(0,0,0,0,angle,0)):rot)
 }
 box(x,y,z,w,h,d,mat,bevel=.035){
  const size=[Math.abs(w/2),Math.abs(h/2),Math.abs(d/2)]
  this.part('box',this.at(x,y,z),size,Math.max(0,Math.min(bevel,.975*Math.min(...size))),mat,0)
 }
 cyl(x,y,z,r,h,mat,axis='y',top=r){
  this.part(Math.max(r,top)>.18?'cyl':'pin',this.at(x,y,z,axis),[r,Math.abs(h)*.5,top],Math.max(0,Math.min(r*.115,Math.abs(h)*.12,top*.115,.022)),mat,1)
 }
 apple(q,scale,mat){
  this.part('apple'+q,this.m,[scale,scale,scale],0,mat,2)
 }
 ball(x,y,z,rx,ry,rz,mat){this.part(Math.max(rx,ry,rz)>.18?'ball':'small',this.at(x,y,z),[rx,ry,rz],0,mat,2)}
 torus(x,y,z,r,t,mat,axis='y'){this.part('ring',this.at(x,y,z,axis),[r+t,t,r+t],t,mat,3)}
 gear(x,y,z,r,h,teeth,mat,angle=0,axis='z'){this.part('gear'+Math.max(5,Math.round(teeth)),this.at(x,y,z,axis,angle),[r,h/2,r],0,mat,4)}
 rod(a,b,r,mat){
  let dir=add(b,a,-1),len=Math.hypot(...dir)
  if(len<1e-6)return
  let v=unit(dir),u=unit(cross(v,Math.abs(v[2])<.98?[0,0,1]:[1,0,0])),w=cross(u,v)
  this.part('pin',multiply(this.m,[...u,0,...v,0,...w,0,...add(a,dir,.5),1]),[r,len*.5,r],r*.12,mat,1)
 }
 path(pts,r,mat){for(let i=1;i<pts.length;i++)this.rod(pts[i-1],pts[i],r,mat)}
 screw(x,y,z,r,axis='z',angle=0){
  const m=this.m
  this.m=this.at(x,y,z,axis,angle)
  this.cyl(0,0,0,r,r*.39,'chrome')
  this.box(0,r*.199,0,1.63*r,.009,.21*r,'rubber',.002)
  this.m=m
 }
 label(t,x,y,z,w,h,c='#efe4ca',v0=0,v1=1){
  if(!String(t).length)return
  const [u,v,du,dv]=this.atlas.cell(String(t))
  this.part('plate',this.at(x,y,z),[w/2,h/2,0],0,c,5,[u,v+dv*v0,du,dv*(v1-v0)])
 }
}
