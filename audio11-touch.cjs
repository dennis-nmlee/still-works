// Serve this directory locally. Playwright drives the actual SVG guide with
// Chromium touch input. No game overrides, speed changes or microphone.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const base=process.env.HAND_URL||'http://127.0.0.1:8898/'
assert.ok(['localhost','127.0.0.1'].includes(new URL(base).hostname))
async function check(browser,id){
 const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,serviceWorkers:'block'})
 try{
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  // Tap a parallel, silent analysis path at the game's last gain node.
  await p.addInitScript(()=>{
   window.meter={peaks:[],loops:[]}
   const connect=AudioNode.prototype.connect
   AudioNode.prototype.connect=function(node,...args){
    if(node instanceof AudioDestinationNode&&this instanceof GainNode&&!meter.ctx){
      const c=meter.ctx=this.context
      const proc=c.createScriptProcessor(8192,2,1)
      proc.onaudioprocess=e=>{
        const x=e.inputBuffer.getChannelData(0),y=e.inputBuffer.getChannelData(1)
        let peak=0
        for(let i=0;i<x.length;i++)peak=Math.max(peak,Math.abs((x[i]+y[i])/2))
        meter.peaks.push(peak)
      }
      connect.call(this,proc);connect.call(proc,node)
    }
    return connect.call(this,node,...args)
   }
   const play=AudioBufferSourceNode.prototype.start
   AudioBufferSourceNode.prototype.start=function(...args){
    if(this.loop)meter.loops.push(this.buffer.duration)
    return play.apply(this,args)
   }
  })
  await p.goto(base+'?job='+id+'&fresh&software&lite')
  await p.locator('#guide:not([hidden])').waitFor()
  const session=await p.context().newCDPSession(p)
  const touch=(type,xy)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:xy?[{x:xy[0],y:xy[1],id:1}]:[]})
  const read=()=>p.evaluate(i=>JSON.parse(localStorage['still.test.4.'+i]).state,id)
  const tap=key=>p.locator('[data-do="'+key+'"]').tap()
  async function trace(){
   const pts=await p.locator('#rail').evaluate(e=>{
    const length=e.getTotalLength(),m=e.getScreenCTM()
    return Array.from({length:12},(_,i)=>{
     const pt=e.getPointAtLength(length*i/11).matrixTransform(m)
     return [pt.x,pt.y]
    })
   })
   await touch('touchStart',pts[0])
   for(const pt of pts.slice(1)){
    await touch('touchMove',pt)
    await p.waitForTimeout(38)
   }
   await touch('touchEnd')
   await p.waitForFunction(()=>!document.querySelector('#controls.busy'))
  }
  async function go(key){
    await trace()
    const state=await read()
    assert.ok(state.parts[key]||state.travel,'Failed '+key)
  }
  if(id===1){
    for(const key of ['failure','again','open'])await go(key)
    for(const k of [1,0]){
      await tap('testSite'+k)
      await p.waitForFunction(k=>JSON.parse(localStorage['still.test.4.1']).state.survey?.seen.includes(k),k)
    }
    await tap('locate')
    for(let i=0;i<3;i++)await go('clean')
    await go('probe')
    await tap('trial0');await tap('trial2')
    await tap('opt0');await trace()
    assert.ok((await read()).error,'Should have missed the tooth')
    await tap('opt1');await go('fixed')
    await go('verify')
    await tap('opt0');await go('aligned')
    for(const key of ['close','preset','print0','print1','print2','print3','finish'])await go(key)
    assert.deepEqual((await read()).strip,['0098','0099','0100','0101','0102'])
    assert.ok(await p.evaluate(()=>meter.loops.filter(d=>d>7&&d<8).length>=3),'Missing brush')
  }else{
    await trace()
    assert.ok(Object.keys((await read()).parts).length,'First action failed')
  }
  await p.waitForTimeout(1500)
  const out=await p.evaluate(()=>({state:meter.ctx?.state,peak:Math.max(...meter.peaks),tail:meter.peaks.at(-1)}))
  console.log('Job',id,out)
  assert.equal(out.state,'running')
  assert.ok(out.peak>.001&&out.peak<.99&&out.tail<.0001,'Unexpected master signal')
  assert.deepEqual(errors,[])
 }finally{await p.close()}
}
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--autoplay-policy=user-gesture-required']})
 try{
  const ids=process.argv.length>2?process.argv.slice(2).map(Number):Array.from({length:20},(_,i)=>i+1)
  for(const id of ids)await check(browser,id)
  console.log('PASS',ids.length,'touch routes')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
