// Device-independent travel and steering for one-handed work.
const unit=n=>Math.min(1,Math.max(0,n))
export const turns=k=>['turn','dial','wind','pluck','test'].includes(k)
export const regrip=k=>turns(k)||['write','brush','cloth'].includes(k)
export function phaseAt(base,kind,p,good){
  if(!turns(kind))return base+.19*p
  const engaged=Math.max(0,p-.045)/.955
  const catchAt=!good?Math.sin(unit((engaged-.48)*5)*Math.PI)*.045:0
  return base+engaged-catchAt
}
// The dead zone at the origin lets a player withdraw without selecting a detent.
export function fitting(dx,dy,n,left,width){
  const down=n===3&&dy>Math.abs(dx)*.95
  const shift=down?dy:Math.abs(dx)
  const slot=down?1:(dx<0)!==left?0:n-1
  const amount=unit((shift-8)/Math.min(width*.235,92))
  return {slot,amount}
}
// Sample the line at regular distances on the paper. A slow stroke retains its end,
// and a sparse series of touch events produces the same width as a dense series.
export const segments=72
export const flourish=p=>.5+.15*Math.sin(40*p)+.15*Math.cos(9*p)
export function inkPoint(trace,p){
 if(!trace?.length)return flourish(p)
 const i=Math.min(trace.length-1,Math.floor(p*segments+1e-8))
 const a=trace[i],b=trace[i+1]
 if(!b)return a[1]
 const r=unit((p-a[0])/(b[0]-a[0]||1))
 return a[1]+(b[1]-a[1])*r
}
export function lineTo(trace,p,y){
 const last=trace.at(-1)
 if(!last){trace.push([0,y]);if(!p)return}
 const [x0,y0]=last||trace[0]
 if(p<=x0)return
 let n=Math.floor(x0*segments+1e-8)
 trace.length=n+1
 while(n<segments&&(n+1)/segments<=p){
   const x=++n/segments
   trace.push([x,y0+(y-y0)*(x-x0)/(p-x0)])
 }
 if(trace.at(-1)[0]<p)trace.push([p,y])
}

// Lanes and angular contact positions of the six steel pins on the drum.
export const pinLanes=[1,8,4,12,6,16]
export const contactAt=i=>.079+i/pinLanes.length
export function drumAngle(p,cleared,adjusted){
 const t=Math.max(0,p-.045)/.955
 const rub=(1-Number(adjusted))*.014*Math.sin(Math.PI*8*t)
 const delay=.068*(1-Number(cleared))*Math.sin(Math.PI*unit((t-.321)*5.4))
 return t-delay-rub
}
