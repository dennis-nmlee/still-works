// Stereo peak protection for the last stage of the game mixer. Delay the
// signal by the same six milliseconds as the native fallback so switching
// paths does not repeat or drop an attack. No allocations in process().
class BenchCeiling extends AudioWorkletProcessor {
 constructor(){
  super()
  this.delay=Math.floor(sampleRate*.006)
  this.mask=2047
  this.left=new Float32Array(this.mask+1)
  this.right=new Float32Array(this.mask+1)
  this.planned=new Float32Array(this.mask+1).fill(1)
  this.gain=1
  this.index=0
  this.attack=Math.min(128,this.delay-36)
  this.release=1-Math.exp(-1/(sampleRate*.048))
  // Three inter-sample phases and the original sample. Normalise each
  // windowed-sinc kernel to unity for DC, including quarter-sample offsets.
  this.bank=new Float32Array(72)
  for(let j=0;j<3;j++){
   let sum=0
   for(let i=0;i<24;i++){
    const x=Math.PI*(i-11-(j+1)*.25)
    const v=Math.sin(x)/x*(.5+.5*Math.cos(x/12))
    this.bank[j*24+i]=v
    sum+=v
   }
   for(let i=0;i<24;i++)this.bank[j*24+i]/=sum
  }
 }
 peak(data,start,high){
  const m=this.mask,b=this.bank
  let largest=0
  for(let i=-11;i<28;i++)largest=Math.max(largest,Math.abs(data[(start+i)&m]))
  // Each kernel's absolute weights sum to less than 3. Most foley can
  // therefore take the exact unity path without running the interpolator.
  if(largest<.28)return high
  for(let i=start;i<start+16;i++){
   high=Math.max(high,Math.abs(data[i&m]))
   let a=0,c=0,d=0
   for(let tap=0;tap<24;tap++){
    const v=data[(i-11+tap)&m]
    a+=b[tap]*v;c+=b[tap+24]*v;d+=b[tap+48]*v
   }
   high=Math.max(high,Math.abs(a),Math.abs(c),Math.abs(d))
  }
  return high
 }
 plan(start){
  const top=this.peak(this.right,start,this.peak(this.left,start,0))
  // Allow reconstruction margin below 90%. Pull both channels down
  // together before a peak. Do not reshape individual samples.
  if(top<=.865)return
  const target=.865/top,n=this.attack,p=this.planned
  for(let k=-n;k<32;k++){
   const i=(start+k)&this.mask
   const u=Math.min(1,(k+n)/(n-12))
   p[i]=Math.min(p[i],1-(1-target)*u*u*(3-2*u))
  }
 }
 process(inputs,outputs){
  const out=outputs[0],input=inputs[0],l=input[0],r=input[1]||l
  const m=this.mask,p=this.planned
  for(let i=0;i<out[0].length;i++){
   const n=this.index++,j=n&m
   this.left[j]=l?l[i]:0
   this.right[j]=r?r[i]:0
   if((n&15)===15)this.plan(n-31)
   const k=(n-this.delay)&m
   this.gain=Math.min(p[k],this.gain+(1-this.gain)*this.release)
   p[k]=1
   out[0][i]=this.left[k]*this.gain
   out[1][i]=this.right[k]*this.gain
  }
  return true
 }
}
registerProcessor('still-works-ceiling',BenchCeiling)
