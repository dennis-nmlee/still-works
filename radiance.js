// Grids are traced once against this game's actual closed and opened mesh.
// The camera and the parts are still free to turn. Lighting never owns a pose.
import {volumes} from './volumes.js?v=10'
const N=96*80*64
const sat=t=>Math.max(0,Math.min(1,t))
const ease=t=>t*t*(3-2*t)
export function access(s){
 let p=s.latched&&['snap','press'].includes(s.kind)?1:s.p||0
 return s.key==='open'?ease(p):s.key==='close'?1-ease(p):+!!s.open
}
export function loadField(raw,id){
 const floor=new Uint8Array(384*384*2),volume=new Uint8Array(N*8)
 for(let j=0;j<2;j++){
  for(let z=0;z<64;z++)for(let y=0;y<80;y++){
   let p=j*3*N+(z>>3)*80*768+y*768+(z%8)*96,q=(j*N+z*96*80+y*96)*4
   for(let x=0;x<96;x++,q+=4,p++){
    volume[q]=raw[p*4];volume[q+1]=raw[(p+N)*4];volume[q+2]=raw[(p+N*2)*4];volume[q+3]=255
   }
  }
  for(let i=0;i<384*384;i++)
   floor[i*2+j]=raw[(N*6+(i/384|0)*768+i%384+j*384)*4]
 }
 const box=volumes[id]
 return {box,volume,floor,id,ox:box[0]+box[3]*.5,oz:box[2]+box[5]*.5,scale:box[6],fx:96/box[3],fy:80/box[4],fz:64/box[5]}
}
export class Radiance{
 constructor(refresh){
  this.refresh=refresh
  this.request=()=>{this.pending=null;this.refresh?.()}
 }
 sample(s){
  if(this.id!==s.id){
   this.id=s.id;this.data=null;this.mix=0
   if(typeof document!=='undefined'&&volumes[s.id]&&!s.fast){
    const img=new Image()
    this.image=img
    img.onload=()=>{
     if(img!==this.image||img.width!==768||img.height!==4224)return
     const c=document.createElement('canvas')
     c.width=img.width;c.height=img.height
     const g=c.getContext('2d',{willReadFrequently:true})
     g.drawImage(img,0,0)
     this.data=loadField(g.getImageData(0,0,c.width,c.height).data,s.id)
     c.width=c.height=1;this.image=null
     this.start=performance.now()
     this.refresh?.()
    }
    img.src='lamp'+s.id+(s.id===19?'b':'')+'.webp'
   }
  }
  this.mix=!this.data?0:s.reduced?1:ease(sat((performance.now()-this.start)/590))
  if(this.data&&this.mix<1&&!this.pending&&this.refresh)this.pending=requestAnimationFrame(this.request)
  return this.data
 }
}
// A trilinear CPU lookup. 96 x 80 x 64 on each side of the hinge.
export function readProbe(field,x,y,z,a,weights){
 x=(x-field.box[0])*field.fx-.5;y*=field.fy;y-=.5;z=(z-field.box[2])*field.fz-.5
 if(x<0||x>=95||y<0||y>=79||z<0||z>=63){weights[0]=.73;weights[1]=.84;weights[2]=.5;return}
 const X=x|0,Y=y|0,Z=z|0,u=x-X,v=y-Y,w=z-Z,i=4*(X+Y*96+Z*7680),d=field.volume
 for(let k=0;k<3;k++){
  let sum=0
  for(let j=0;j<2;j++){
   const f=j?a:1-a
   if(f===0)continue
   let p=i+k+j*4*N
   for(let l=0;l<2;l++,p+=30720){
    sum+=f*(l?w:1-w)*((1-v)*((1-u)*d[p]+u*d[p+4])+v*((1-u)*d[p+384]+u*d[p+388]))
   }
  }
  weights[k]=sum/255
 }
}
export function ground(field,x,z,a){
 const u=(x-field.ox)*(384/2.35)/field.scale+191.5,v=(z-field.oz)*(384/2.35)/field.scale+191.5
 if(u<0||v<0||u>=383||v>=383)return 0
 const i=u|0,j=v|0,p=(i+j*384)*2,d=field.floor,b=u-i,c=v-j
 return ((1-a)*((1-c)*((1-b)*d[p]+b*d[p+2])+c*((1-b)*d[p+768]+b*d[p+770]))+
 a*((1-c)*((1-b)*d[p+1]+b*d[p+3])+c*((1-b)*d[p+769]+b*d[p+771])))/255
}
