// CPU path for devices without a WebGL 2 context. The workshop generates one
// set of articulated model matrices for both renderers. The nearest visible
// fragment wins in a reciprocal depth buffer, including on intersecting parts.
import {Radiance,access,ground,readProbe} from './radiance.js?v=13'
import {Assembly,shape,aim,point,unit} from './lathe.js?v=8'
import {followLens,orient,build,repairTool,WorkshopCamera,changedScene} from './workshop.js?v=13'

const {sin,cos,sqrt,abs,min,max,ceil,floor}=Math
const sun=unit([-.575,.707,.412]),light=aim(sun,[0,0,0])
const meshes=new Map()
const bound=t=>min(1,max(0,t))
const numChannels=12
const levels=new Uint8ClampedArray(8192)
for(let i=0;i<levels.length;i++){
 const x=i/1024
 levels[i]=255*bound(.002+x*(2.07*x+.088)/(x*(2.13*x+.68)+.15))**.455
}
// Fewer circular segments on small parts. Corners, normals and cap bevels
// use the same layout as the instanced vertex shader.
function mesh(name,small,tiny){
 const tag=name+(tiny?"@":small?'*':'')
 if(meshes.has(tag))return meshes.get(tag)
 let {verts,indices}=shape(name)
 const reduced=[],tri=[],map=new Map()
 const keep=i=>{
  if(map.has(i))return map.get(i)
  const next=reduced.length/6
  for(let j=0;j<6;j++)reduced.push(verts[i*6+j])
  map.set(i,next)
  return next
 }
 const grid=(n,x,y,base=0)=>{
  for(let i=1;i<x.length;i++)for(let j=1;j<y.length;j++){
   const k=base+x[i-1]+(n+1)*y[j-1], xx=x[i]-x[i-1], yy=(y[j]-y[j-1])*(n+1)
   const a=keep(k),b=keep(k+xx),c=keep(k+yy),d=keep(k+yy+xx)
   tri.push(a,b,c,b,c,d)
  }
 }
 const lin=(n,step)=>Array.from({length:n/step+1},(_,i)=>i*step)
 if(name==='cyl'||name==='pin'){
  const n=name==='pin'?12:36
  grid(n,lin(n,tiny?(n===12?2:4):small?(n===12?2:3):1),tiny?[0,1,6,7]:small?[0,1,3,4,6,7]:[0,1,2,3,4,5,6,7])
 }else if(name==='ring'){
   grid(40,lin(40,tiny?5:small?2:1),lin(10,(small||tiny)?2:1))
 }else if(name==='box'){
   const a=tiny?[2,3]:small?[0,2,3,5]:[0,1,2,3,4,5]
   for(let i=0;i<6;i++)grid(5,a,a,36*i)
 }else if(name==='ball'||name==='small'){
   if(name==='ball')grid(32,lin(32,small?2:1),lin(16,small?2:1))
   else grid(14,lin(14,small?2:1),small?[0,2,3,5,7]:lin(7,1))
 }
 if(tri.length){
  verts=new Float32Array(reduced);indices=new Uint16Array(tri)
  // A cap still needs side normals when both fillet bands are omitted.
  if(tiny&&(name==='pin'||name==='cyl')){
    for(let i=0;i<verts.length;i+=6)if(verts[i+1]&&verts[i]*verts[i]+verts[i+2]*verts[i+2]>.5){
      verts[i+3]=verts[i];verts[i+4]*=.2;verts[i+5]=verts[i+2]
    }
  }
 }
 orient(verts,indices)
 const result={verts,indices,tmp:new Float32Array(verts.length/6*numChannels)}
 meshes.set(tag,result)
 return result
}
class Letterpress{
 constructor(canvas){
  const c=canvas.ownerDocument?.createElement('canvas')||new canvas.constructor(140,64)
  c.width=140;c.height=64
  this.ctx=c.getContext('2d',{willReadFrequently:true})
  this.clear()
 }
 clear(){this.ids=new Map();this.cells=[]}
 cell(txt){
  if(this.ids.has(txt))return this.ids.get(txt)
  const c=this.ctx
  c.clearRect(0,0,140,64)
  c.font='bold 55px Georgia,serif';c.textAlign='center';c.textBaseline='middle'
  c.fillStyle='white';c.fillText(txt,70,34,134)
  const w=min(134,ceil(c.measureText(txt).width)+6)
  const result=[this.cells.length,0,1,1]
  this.cells.push({pix:c.getImageData(floor((140-w)*.5),3,w,58).data,w})
  this.ids.set(txt,result)
  return result
 }
}
// Approximate linear-luminance daylight reflected by the window, its dark
// surround and the two cards on opposite sides. The lookup is indexed by
// direction so the metal rolls through the light as the work turns.
function reflected(x,y,z,r){
 const hx=abs(x+.538),hy=abs(y-.414)
 const dx=max(hx-.292,0),dy=max(hy-.387,0)
 const window=bound(1-(dx+dy)/(.022+r*.54))*bound(z*4+.48)
 const card=bound(1-abs(x-.737)/(.097+.167*r))*bound((.766-abs(y-.182))*6)*bound((z+.40)*5)
 const rim=bound(1-abs(y-.481-x*.089)/(.039+.181*r))*bound(.18-z)
 const sky=bound((y+.114)*(.816+r+.7))
 return .073+sky*.247+.127*bound(-y-.22)+(window*3.61+card*1.754+rim*2.84)/(1+2.88*r)
}
const power5=x=>x*x*x*x*x
const lobe=(d,r)=>{const v=1.002-d+r;return r*r/(v*v)}
const noise=new Float32Array(256*256)
let seed=321
for(let i=0;i<noise.length;i++){
 seed=(Math.imul(1664525,seed)+1013904223)>>>0
 noise[i]=seed/4294967295-.5
}
const at=(x,y)=>noise[(floor(x)&255)+((floor(y)&255)<<8)]
function cloudAt(x,y){
 const a=floor(x),b=floor(y),p=x-a,q=y-b
 return (1-q)*((1-p)*at(a,b)+p*at(a+1,b))+q*((1-p)*at(a,b+1)+p*at(a+1,b+1))
}
export class Software{
 constructor(canvas,refresh){
  this.field=new Radiance(refresh)
  this.cam=new WorkshopCamera(refresh)
  this.canvas=canvas
  this.ctx=canvas.getContext('2d',{alpha:true})
  this.atlas=new Letterpress(canvas)
  this.R=new Assembly(this.atlas)
  this.materials=[]
  this.frames=0
  this.slow=false
  const n=this.side=384
  this.shadow=new Float32Array(n*n)
 }
 resize(w,h){
  if(this.w===w&&this.h===h)return
  this.canvas.width=this.w=w;this.canvas.height=this.h=h
  this.image=this.ctx.createImageData(w,h)
  this.color=this.image.data
  const n=w*h
  this.z=new Float32Array(n);this.glass=new Float32Array(n)
  this.ids=new Uint16Array(n)
  this.attrs=new Float32Array(n*5);this.tint=new Uint8ClampedArray(n)
 }
 draw(s,width,height){
  const begin=performance.now()
  if(this.job!==s.id||this.atlas.cells.length>127){this.atlas.clear();this.job=s.id}
  const R=this.R
  const {size,center,target,origin,eye,tan,offset,active}=this.cam.sample(s,build(R,s),width/height,begin)
  followLens(this.canvas,this.cam)
  const camera=aim(eye,origin),moving=s.moving||active
  const slow=s.low||this.slow
  const budget=s.fast?151000:moving?(slow?103680:166400):559000
  const factor=min(1,sqrt(budget/max(1,width*height)))
  const w=max(1,Math.round(width*factor)),h=max(1,Math.round(height*factor))
  this.resize(w,h)
  this.realtime=moving;this.z.fill(0);this.glass.fill(0);this.ids.fill(0);this.tint.fill(0)
  this.cy=h*.5*(1+offset)
  const zoom=this.zoom=h/(2*tan)
  const extent=this.extent=max(...size)
  this.center=center;this.view=camera;this.eye=eye
  this.lscale=this.side/(max(extent*.94,3.7)*2)
  this.lightCentre=point(light,...center)
  repairTool(R,s,target)
  this.reuseDepth=!changedScene(R,s,center,extent)&&active
  if(!this.reuseDepth)this.shadow.fill(-1e4)
  this.count=R.count
  let slot=0
  for(let b of R.batches.values()){
   if(!b.n)continue
   const v=b.data
   for(let i=0;i<b.n;i++){
    const m=v.subarray(i*32,i*32+32),type=m[25]
    const x=m[12],y=m[13],z=m[14],r=sqrt(m[16]*m[16]+m[17]*m[17]+m[18]*m[18])
    const dist=-(x*camera[2]+y*camera[6]+z*camera[10]+camera[14])
    if(dist+r<.13)continue
    if(this.reuseDepth){
     // Off-screen parts can still cast shadows. Only skip them once the
     // light pass is available. Use the far side for a conservative test.
     const right=camera[0]*x+camera[4]*y+camera[8]*z+camera[12]
     const up=camera[1]*x+camera[5]*y+camera[9]*z+camera[13]
     const far=(dist+r)/zoom
     if(abs(right)>w*.5*far+r||up>this.cy*far+r||-up>max(0,h-this.cy)*far+r)continue
    }
    let sizePx=r*zoom/max(dist,.15)
    if(sizePx<.43)continue
    const item=this.materials[++slot]||(this.materials[slot]=new Float32Array(6))
    for(let j=0;j<3;j++)item[j]=m[20+j]**2.2
    item[3]=m[23];item[4]=m[24];item[5]=type
    const density=zoom/max(.18,dist)
    const small=sizePx<(moving?50:24)||b.shape==='pin'||moving&&b.shape==='ring'&&sizePx<84
    const tiny=moving&&(
      b.shape==='box'?m[19]*density<.95:
      b.shape==='pin'||b.shape==='cyl'?max(m[16],m[18])*density<3.4:
      sizePx<10)
    this.submit(mesh(b.shape,small,tiny),m,slot,tiny)
   }
  }
  this.compose(this.field.sample(s),this.field.mix,access(s))
  this.ctx.putImageData(this.image,0,0)
  this.frames++
  if(moving&&performance.now()-begin>48)this.slow=true
 }
 submit(geometry,m,index,tiny){
  const {verts,indices,tmp}=geometry
  const sx=m[16],sy=m[17],sz=m[18],kind=m[26],r=tiny&&kind<=1?0:m[19]
  const camera=this.view,L=this.lightCentre,S=this.lscale,half=this.side*.5
  const cx=this.w*.5,cy=this.cy
  const glass=m[25]===5, label=kind===5?this.atlas.cells[m[28]]:null
  let ax=1e5,bx=-1e5,ay=1e5,by=-1e5
  for(let i=0,n=0;i<verts.length;i+=6,n+=12){
   const x=verts[i],y=verts[i+1],z=verts[i+2]
   let u=verts[i+3],v=verts[i+4],w=verts[i+5]
   let px=x*sx,py=y*sy,pz=z*sz
   if(kind===0||kind===3){px+=r*(u-x);py+=r*(v-y);pz+=r*(w-z)}
   if(kind===1){
    const rad=y>0?sz:sx
    px=x*(rad-r)+r*u;py=y*(sy-r)+r*v;pz=z*(rad-r)+r*w
    if(sx!==sz)v+=sqrt(u*u+w*w)*(sx-sz)/max(.001,2*sy)
   }
   if(kind===2){u/=max(1e-5,sx);v/=max(1e-5,sy);w/=max(1e-5,sz)}
   const X=m[0]*px+m[4]*py+m[8]*pz+m[12],Y=m[1]*px+m[5]*py+m[9]*pz+m[13],Z=m[2]*px+m[6]*py+m[10]*pz+m[14]
   const d=-1/(camera[2]*X+camera[6]*Y+camera[10]*Z+camera[14])
   const xx=cx+this.zoom*d*(camera[0]*X+camera[4]*Y+camera[8]*Z+camera[12])
   const yy=cy-this.zoom*d*(camera[1]*X+camera[5]*Y+camera[9]*Z+camera[13])
   ax=min(ax,xx);bx=max(bx,xx);ay=min(ay,yy);by=max(by,yy)
   tmp[n]=xx;tmp[n+1]=yy;tmp[n+2]=d
   if(!this.reuseDepth){
    tmp[n+3]=half+S*(light[0]*X+light[4]*Y+light[8]*Z+light[12]-L[0])
    tmp[n+4]=half+S*(light[1]*X+light[5]*Y+light[9]*Z+light[13]-L[1])
    tmp[n+5]=light[2]*X+light[6]*Y+light[10]*Z
   }
   tmp[n+6]=m[0]*u+m[4]*v+m[8]*w
   tmp[n+7]=m[1]*u+m[5]*v+m[9]*w
   tmp[n+8]=m[2]*u+m[6]*v+m[10]*w
   tmp[n+9]=label?(.5+.5*x)*label.w:px+.477*pz
   tmp[n+10]=label?(m[29]+m[31]*(.5-.5*y))*58:py+.64*pz
  }
  let onScreen=bx>=0&&ax<this.w&&by>=0&&ay<this.h
  if(!this.reuseDepth&&!glass&&!label&&(!tiny||max(bx-ax,by-ay)>4.6))this.raster(tmp,indices,3,index,false,null)
  if(onScreen)this.raster(tmp,indices,0,index,glass,label)
 }
 raster(v,I,shift,index,glass,label){
  const shadow=!!shift,w=shadow?this.side:this.w,h=shadow?this.side:this.h
  const z=shadow?this.shadow:glass?this.glass:this.z, ids=this.ids, attr=this.attrs
  for(let i=0;i<I.length;i+=3){
   const a=I[i]*12+shift,b=I[i+1]*12+shift,c=I[i+2]*12+shift
   const ax=v[a],ay=v[a+1],bx=v[b],by=v[b+1],cx=v[c],cy=v[c+1]
   const area=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy)
   // Light coordinates have Y up. Screen coordinates have Y down.
   if((shadow?area:(glass||label)?abs(area):-area)<1e-5)continue
   const x0=max(0,ceil(min(ax,bx,cx))),x1=min(w-1,floor(max(ax,bx,cx)))
   if(x0>x1)continue
   const y0=max(0,ceil(min(ay,by,cy))),y1=min(h-1,floor(max(ay,by,cy)))
   if(y0>y1)continue
   const d1=v[a+2],d2=v[b+2],d3=v[c+2]
   if(!shadow&&(d1<0||d2<0||d3<0))continue
   const is=1/area,du=(by-cy)*is,dv=(cy-ay)*is,fu=(cx-bx)*is,fv=(ax-cx)*is
   // A diagonal brass pin or case bevel can span the view but cover only
   // two pixels per row. Clip long rows to the triangle's three edge planes.
   const trim=x1-x0>15,dl=-du-dv
   for(let y=y0;y<=y1;y++){
    let u=(x0-cx)*du+(y-cy)*fu,t=(x0-cx)*dv+(y-cy)*fv
    let start=x0,stop=x1
    if(trim){
     const l=1-u-t
     if(du>0)start=max(start,x0+floor((-.00001-u)/du))
     else if(du<0)stop=min(stop,x0+ceil((-.00001-u)/du))
     if(dv>0)start=max(start,x0+floor((-.00001-t)/dv))
     else if(dv<0)stop=min(stop,x0+ceil((-.00001-t)/dv))
     if(dl>0)start=max(start,x0+floor((-.00001-l)/dl))
     else if(dl<0)stop=min(stop,x0+ceil((-.00001-l)/dl))
     if(start>stop)continue
     u+=(start-x0)*du;t+=(start-x0)*dv
    }
    for(let pos=y*w+start,end=y*w+stop;pos<=end;pos++,u+=du,t+=dv){
     let l=1-u-t
     if(u<-.00001||t<-.00001||l<-.00001)continue
     const depth=u*d1+t*d2+l*d3
     if(depth<=z[pos])continue
     if(shadow){z[pos]=depth;continue}
     const g=u*d1/depth,j=t*d2/depth,k=1-g-j
     const U=g*v[a+9]+j*v[b+9]+k*v[c+9],V=g*v[a+10]+j*v[b+10]+k*v[c+10]
     if(label){
      const tx=U|0,ty=V|0
      if(tx<0||ty<0||tx>=label.w||ty>=58||label.pix[(ty*label.w+tx)*4+3]<=80)continue
     }
     z[pos]=depth
     const nx=g*v[a+6]+j*v[b+6]+k*v[c+6],ny=g*v[a+7]+j*v[b+7]+k*v[c+7],nz=g*v[a+8]+j*v[b+8]+k*v[c+8]
     if(glass){
      const cam=this.view,front=max(0,nx*cam[2]+ny*cam[6]+nz*cam[10])/sqrt(nx*nx+ny*ny+nz*nz+.000001)
      // Reflected window, mullions and a narrow light card on curved glass.
      const inv=2*front/sqrt(nx*nx+ny*ny+nz*nz+.000001)
      const rx=nx*inv-cam[2],ry=ny*inv-cam[6],rz=nz*inv-cam[10]
      const r=abs(rx+.52),u=abs(ry-.42)
      const window=bound((.255-r)*14)*bound((.333-u)*13)*bound((rz-.2)*4)*(.3+.7*bound(r*51)*bound(u*64))
      const streak=bound((.045-abs(rx-.598-.09*ry))*24)*bound((.55-abs(ry-.15))*8)*bound(rz*6)
      this.tint[pos]=6+117*power5(1-front)+83*window+55*streak+45*lobe(.26*nx+.749*ny+.612*nz,.023)
     }else{
      ids[pos]=index
      const q=pos*5
      attr[q]=nx;attr[q+1]=ny;attr[q+2]=nz;attr[q+3]=U;attr[q+4]=V
     }
    }
   }
  }
 }
 occlusion(X,Y,Z,bias){
  const h=this.side*.5,S=this.lscale,C=this.lightCentre,n=this.side
  const x=h+S*(light[0]*X+light[4]*Y+light[8]*Z+light[12]-C[0])
  const y=h+S*(light[1]*X+light[5]*Y+light[9]*Z+light[13]-C[1])
  if(x<1||x>=n-2||y<1||y>=n-2)return 0
  const z=light[2]*X+light[6]*Y+light[10]*Z+bias
  const ix=x|0,iy=y|0,p=iy*n+ix,U=x-ix,V=y-iy,D=this.shadow
  return ((D[p]>z)*(1-U)+(D[p+1]>z)*U)*(1-V)+((D[p+n]>z)*(1-U)+(D[p+n+1]>z)*U)*V
 }
 compose(field,blend,opening){
  const weights=new Float32Array(3),offset=field?.scale*.0126
  const {w,h,color,z,ids,attrs,view,eye,center,extent,materials}=this
  const scale=1/this.zoom, texel=1/this.lscale
  const rx=view[0]*scale,ry=view[4]*scale,rz=view[8]*scale
  for(let y=0,i=0;y<h;y++){
   const ty=(this.cy-y)*scale
   let dx=view[1]*ty-view[2]-w*.5*rx,dy=view[5]*ty-view[6]-w*.5*ry,dz=view[9]*ty-view[10]-w*.5*rz
   for(let x=0;x<w;x++,i++,dx+=rx,dy+=ry,dz+=rz){
    const pixel=4*i,id=ids[i],glass=this.glass[i]>z[i]?this.tint[i]/255:0
    if(!id){
     // Intersect the eye ray with the bench to receive a real cast shadow.
     const d=dy<-.001?-eye[1]/dy:0
     let alpha=0
     if(d>0){
      const X=eye[0]+d*dx,Z=eye[2]+d*dz
      const mx=2.33*(X-center[0])/extent,mz=3.76*(Z-center[2])/extent
      const r2=mx*mx+mz*mz
      if(r2<11){
       let occlusion=this.occlusion(X,0,Z,.53*texel)
       if(!this.realtime){
        const o=texel*1.95
        occlusion=.36*occlusion+.16*(this.occlusion(X-o,0,Z,.5*texel)+this.occlusion(X+o,0,Z,.5*texel)+this.occlusion(X,0,Z-o,.5*texel)+this.occlusion(X,0,Z+o,.5*texel))
       }
       alpha=min(.844,.23*occlusion+.53/(1+r2*(1+r2*.72)))
       if(field)alpha+=blend*(min(.926,.87*ground(field,X,Z,opening)+.105*occlusion+.097/(1+r2*2))-alpha)
      }
     }
     if(glass){
      const out=glass+(1-glass)*alpha,amount=glass/out
      color[pixel]=7+178*amount;color[pixel+1]=5+196*amount;color[pixel+2]=3+206*amount;color[pixel+3]=out*255
     }else{
      color[pixel]=7;color[pixel+1]=5;color[pixel+2]=3;color[pixel+3]=255*alpha
     }
     continue
    }
    const distance=1/z[i],X=eye[0]+dx*distance,Y=eye[1]+dy*distance,Z=eye[2]+dz*distance
    const m=materials[id],metal=m[3],type=m[5]
    const j=i*5,U=attrs[j+3],V=attrs[j+4]
    let nx=attrs[j],ny=attrs[j+1],nz=attrs[j+2]
    const grain=at(U*76,V*76),cloud=cloudAt(U*6,V*6),line=at(U*4,V*155)
    let stain=1,rough=m[4]
    if(type===1){
     const wear=.11*grain+.276*cloud+.15*line
     stain=.903+1.13*wear;rough=min(.87,max(.148,rough+.56*wear))
     nx+=.043*grain;ny+=.045*line
    }else if(type===4){
     const bands=V*34+U*1.47+cloud*1.52+cloudAt(U*1.5,V*1.85)*5
     stain=.63+.077*sin(bands)+.044*sin(2.9*bands)+.21*line+.14*grain+.3*cloud
     rough+=cloud*.12
     ny+=.028*line
    }else{
     const grainSize=type===2?.098:type===7?.162:type===6?.074:.023
     nx+=grain*grainSize;ny+=line*grainSize
     stain+=grainSize*(grain+.5*cloud)
     if(type===7)stain*=.934+.072*(cos(U*280)+cos(V*260))
    }
    const inv=1/sqrt(nx*nx+ny*ny+nz*nz+.000001)
    nx*=inv;ny*=inv;nz*=inv
    const vn=1/sqrt(dx*dx+dy*dy+dz*dz)
    const vx=-dx*vn,vy=-dy*vn,vz=-dz*vn
    const facing=bound(nx*vx+ny*vy+nz*vz), specX=2*facing*nx-vx,specY=2*facing*ny-vy,specZ=2*facing*nz-vz
    const diffuse=max(0,sun[0]*nx+sun[1]*ny+sun[2]*nz)
    let shade=this.occlusion(X,Y,Z,(.52+1.266*(1-diffuse))*texel)
    let visibility=1-.69*shade,baseOcclusion=(1-.38*shade)*(.72+.28*bound(Y*3.06)),warm=0
    if(field){
      readProbe(field,X+nx*offset,Y+ny*offset,Z+nz*offset,opening,weights)
      const occ=bound((weights[0]-.12)*1.55)
      baseOcclusion+=blend*((.125+.875*occ*occ)*(.84+.16*bound(Y*6))-baseOcclusion)
      visibility+=blend*(.13+.18*(1-shade)+.69*weights[1]-visibility)
      warm=blend*(weights[2]-.5)
    }
    const rim=max(0,-.279*nx+.623*ny-.729*nz),fill=max(0,.869*nx+.17*ny+.456*nz)
    const window=reflected(specX,specY,specZ,rough)
    const width=.082+.538*rough*rough
    const flash=lobe(specX*sun[0]+specY*sun[1]+specZ*sun[2],width)*visibility*2.078
    const soft=lobe(.87*specX+.18*specY+.451*specZ,width)*.743
    const edge=lobe(-.28*specX+.62*specY-.734*specZ,width)*1.18
    const reflect=(flash+soft+edge)*(.665-.521*rough)+(window+.117)*baseOcclusion
    const gloss=power5(1-facing)*(.847-.67*rough)
    const spec=reflect*((type===3?.053:.042)*(1-metal)+gloss)
    const albedo=stain*((1-metal)*((.296+.095*ny)*baseOcclusion+.947*diffuse*visibility+.18*fill+.311*rim)+metal*reflect)
    let red=albedo*m[0]*(1.05+.073*diffuse)+spec
    let green=albedo*m[1]+spec
    let blue=albedo*m[2]*(.947-.078*diffuse+.094*fill)+spec
    const seal=.41+.59*baseOcclusion
    red*=seal*(1.02+.57*warm);green*=seal*1.02;blue*=seal*(.986-.58*warm)
    if(glass){red+=(.58-red)*glass;green+=(.69-green)*glass;blue+=(.78-blue)*glass}
    color[pixel]=levels[min(8191,max(0,(red*1024)|0))]
    color[pixel+1]=levels[min(8191,max(0,(green*1024)|0))]
    color[pixel+2]=levels[min(8191,max(0,(blue*1024)|0))]
    color[pixel+3]=255
   }
  }
 }
}
