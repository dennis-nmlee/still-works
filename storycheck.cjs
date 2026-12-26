// Run against a local HTTP server with Playwright. Only isolated test saves are used.
const assert = require('node:assert/strict')
const {chromium} = require('playwright')
const {gesture}=require('./pad-input.cjs')
const base = process.env.STORY_URL || 'http://127.0.0.1:8124/'
if (!['localhost','127.0.0.1'].includes(new URL(base).hostname)) throw Error('Use a local server')
const key='still.test.4.story'
const state = p => p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
const core = d=>[d.state,d.past,d.last,d.album,d.end]
const same = (a,b,n)=>assert.deepEqual(core(a),core(b),n)
const go = (p,fresh=false)=>p.goto(base+'?qa=story&software'+(process.env.STORY_LITE?'&lite':'')+(fresh?'&fresh':''),{waitUntil:'load',timeout:45000})
async function click(p,...names){
  for(const name of names){
    const error=await p.evaluate(k=>{
      const scope=document.querySelector('dialog[open]')||document.querySelector('#story:not([hidden])')||document
      const active=[...scope.querySelectorAll('[data-do]')].filter(b=>!b.disabled&&!b.closest('[inert]')&&b.getClientRects().length&&getComputedStyle(b).visibility!=='hidden')
      const target=active.find(b=>b.dataset.do===k)
      if(!target)return 'Missing '+k+' among '+active.map(b=>b.dataset.do).join(', ')
      target.click()
    },name)
    if(error)throw Error(error)
  }
}
async function screen(p,page){
  const s=p.locator(page?'#story[data-page="'+page+'"]:not([hidden])':'#story[hidden]')
  await s.waitFor({state:'attached',timeout:5000})
  if(!page)return
  assert(await s.isVisible(),page+' not visible')
  const info=await s.evaluate(root=>({
    overflow:root.scrollWidth-root.clientWidth,
    missing:[...root.querySelectorAll('img')].filter(i=>i.complete&&i.getClientRects().length&&!i.naturalWidth).map(i=>i.src),
    text:root.innerText
  }))
  assert(info.overflow<=2,page+' horizontal overflow of '+info.overflow)
  assert.deepEqual(info.missing,[],page+' broken images')
  assert(info.text.length>10 && !/\b(undefined|null)\b/.test(info.text),page+' incomplete text')
  return info.text
}
async function seed(p,d){
  await p.goto(base+'README.md')
  await p.evaluate(([k,d])=>localStorage.setItem(k,JSON.stringify(d)),[key,d])
  await go(p)
  same(await state(p),d,'Save changed on load')
}
async function legacy(p,d){
  const {state,album,past,last,end}=d
  const opt=Object.fromEntries('closeup mute contact mechanism ambience haptics profile smooth left captions reduced size'.split(' ').map(x=>[x,d.opt[x]]))
  const old={state,album,past,last,end,opt}
  await seed(p,old)
  await screen(p,'cover')
  await click(p,'begin')
  const resumed=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
  for(const [k,v] of Object.entries(opt))assert.equal(resumed.opt[k],v,'Existing preference '+k)
  same(resumed,old,'Legacy save changed on resume')
}
async function repair(p,j,collect){
  let d=await state(p)
  assert.equal(d.state.id,j.id,'Expected unlocked job '+j.id)
  assert.equal(Object.keys(d.album).length,j.id-1,'Prior album size')
  if(!d.opt.buttons){
    await click(p,'sound')
    await p.locator('[data-pref=buttons]').check()
    await click(p,'dismiss')
  }
  for(const op of j.steps){
    if(op.key==='fixed'&&!d.state.parts.fixed&&!d.state.decision?.solved&&d.state.survey?.solved){
      await click(p,'hint','more','more','assistTrial')
      assert((await state(p)).state.decision.solved,'Trial was not run')
    }
    if(d.state.parts[op.key]) continue
    if(op.key==='style'&&j.id===7){
      await click(p,'opt2')
      await p.fill('#labelText','WREN 20')
      await click(p,'custom')
    }else{
      const index=op.key==='style'&&op.options?op.options.length-1:op.right
      await click(p,op.options?'opt'+index:'act')
      if(op.key==='open'){await click(p,'hint','more','more','guidePart')}
    }
    d=await state(p)
    if(!d.state.parts[op.key]){
      await p.waitForFunction(([k,t])=>JSON.parse(localStorage.getItem(k)).state.parts[t],[key,op.key],{timeout:4500})
      d=await state(p)
    }
    assert(!d.state.error,'Unexpected mechanical error at '+j.id+' / '+op.key)
    assert.equal(Object.keys(d.album).length,j.id-1+Number(op.key==='finish'&&j.id!==20),'Album at '+j.id+' / '+op.key)
    if(collect)collect(d,op)
  }
  assert(d.state.done&&d.state.proof,'Missing proof for '+j.id)
  if(j.id>=7)assert.equal(d.album[7].choice,'WREN 20','Custom label')
  return d
}
async function lastSlip(p){
  for(let n=0;n<3;n++){
    const d=await state(p)
    assert.equal(d.end,n,'Arrival stage')
    assert(!d.album[20],'Final piece added before tucking')
    assert.deepEqual(d.state.strip,['14:06','14:18'])
    await click(p,'act')
    await p.waitForFunction(([k,index])=>JSON.parse(localStorage.getItem(k)).end===index,[key,n+1],{timeout:5500})
  }
  const d=await state(p)
  assert.equal(d.album[20].stamp,'0020')
  assert.equal(Object.keys(d.album).length,20)
  return d
}
async function album(p){
  assert.equal(await p.locator('dialog[open]').count(),0,'Unexpected dialog at the bench')
  await click(p,'extras','album')
  await p.waitForSelector('dialog[open] .grid [data-do="piece20"]',{timeout:5000})
  assert.equal(await p.locator('.grid [data-do^=piece]').count(),20,'Missing final album pieces')
  const text=await p.locator('.grid [data-do="piece20"]').innerText()
  for(const s of ['14:06','14:18','0020'])assert(text.includes(s),'Missing time or stamp '+s)
}
async function replay(p){
  const saved=await state(p)
  await click(p,'cabinet')
  assert.equal(await p.locator('[data-do^=box]:enabled').count(),20)
  assert((await p.locator('#panel').innerText()).includes('WREN 20'),'Cabinet label did not persist')
  await click(p,'box1','replay1','act','home')
  same(await state(p),saved,'Replay changed original')
  await click(p,'extras','cabinet','box13','listen13','dismiss','act','hint','act','undo')
  same(await state(p),saved,'Listening changed original')
}
async function musicPrefs(p){
  await click(p,'sound')
  const prefs=await p.evaluate(()=>{
    const m=document.querySelector('#panel [data-pref=music]')
    const v=document.querySelector('#panel [data-pref=volume]')
    if(!m||!v)throw Error('Music controls missing')
    const on=m.checked
    v.value=30
    v.dispatchEvent(new Event('input',{bubbles:true}))
    m.click()
    return [on,m.checked]
  })
  assert.deepEqual(prefs,[true,false])
  assert.equal((await state(p)).opt.volume,.30)
  assert.equal((await state(p)).opt.music,false)
  await click(p,'dismiss')
}
// Observe the browser audio graph without changing its output. A second read-only
// branch from the master gain measures PCM while no gestures or room tones play.
function observeScore(){
  const tracks=[]
  const buses=new WeakMap()
  let meter
  const connect=AudioNode.prototype.connect,start=AudioBufferSourceNode.prototype.start
  AudioNode.prototype.connect=function(...args){
    const result=connect.apply(this,args)
    if(this instanceof AudioBufferSourceNode && args[0] instanceof GainNode)buses.set(this,args[0])
    if(args[0]===this.context.destination && this instanceof GainNode){
      meter=this.context.createAnalyser()
      connect.call(this,meter)
    }
    return result
  }
  AudioBufferSourceNode.prototype.start=function(...args){
    const result=start.apply(this,args)
    if(this.loop&&this.buffer?.duration>10){
      const track={seconds:Math.round(this.buffer.duration),playing:true,bus:buses.get(this)}
      tracks.push(track)
      this.addEventListener('ended',()=>{track.playing=false},{once:true})
    }
    return result
  }
  window.scoreTrace=()=>{
    const data=new Float32Array(meter?.fftSize||0)
    meter?.getFloatTimeDomainData(data)
    return {playing:tracks.filter(t=>t.playing).map(t=>t.seconds),running:meter?.context.state==='running',level:tracks.at(-1)?.bus?.gain.value,
      peak:data.reduce((m,v)=>Math.max(m,Math.abs(v)),0)}
  }
}
async function musicOnly(p,seconds){
  await p.waitForFunction(d=>{
    const t=window.scoreTrace()
    return d?t.running&&t.playing.length===1&&t.playing[0]===d&&t.peak>.0001:!t.playing.length&&t.peak<.000001
  },seconds,{timeout:9000})
  console.log('Master gain observation',await p.evaluate(()=>window.scoreTrace()))
}
async function duck(p){
  const {points:[start,partial]}=await gesture(p,[0,.35])
  await p.waitForFunction(()=>window.scoreTrace().level>.01)
  const level=await p.evaluate(()=>window.scoreTrace().level)
  const before=await state(p)
  await p.mouse.move(...start)
  await p.mouse.down()
  await p.mouse.move(...partial,{steps:3})
  await p.waitForFunction(l=>window.scoreTrace().level<.33*l,level)
  const quiet=await p.evaluate(()=>window.scoreTrace().level)
  await p.mouse.up()
  await p.waitForFunction(l=>window.scoreTrace().level>.75*l,level)
  const restored=await p.evaluate(()=>window.scoreTrace().level)
  same(await state(p),before,'Partial press should never print')
  console.log('Music gain before, during a partial press and on recovery',level,quiet,restored)
}
async function run(browser) {
  const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  const cdp=await p.context().newCDPSession(p)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
  p.setDefaultTimeout(7500)
  await p.addInitScript(observeScore)
  await go(p,true)
  const jobs=await p.evaluate(async()=> (await import('./jobs.js')).jobs.slice(1))
  await screen(p,'cover')
  assert.equal((await state(p)).opt.music,true,'The first start action should play music')
  assert.equal((await state(p)).opt.volume,.55,'Initial music volume')
  await musicOnly(p,0)
  await click(p,'begin')
  await screen(p,'intro')
  await musicOnly(p,62)
  await click(p,'enter')
  await screen(p)
  await musicOnly(p,132)
  await duck(p)
  await musicPrefs(p)
  await musicOnly(p,0)
  console.log('Cover, intro and music controls passed')
  let actions=0,mid,pending,finished,chapterCount=0
  const chapters=new Set()
  for(const j of jobs){
    await cdp.send('HeapProfiler.collectGarbage')
    if(process.env.VERBOSE)console.log('Job',j.id)
    const done=await repair(p,j,(d,o)=>{
      actions++
      if(j.id===11&&o.key==='clean')mid=d
    })
    if(j.id===20){finished=done;break}
    await click(p,'next')
    const d=await state(p)
    assert.equal(d.state.id,j.id+1)
    if(j.id%4===0){
      chapterCount++
      const text=await screen(p,'chapter')
      chapters.add(text)
      if(j.id===8)assert(text.includes('WREN 20'),'Custom label missing from chapter 3')
      if(j.id===4)pending=d
      assert(d.story.pending,'Missing pending chapter '+j.id)
      await go(p)
      await screen(p,'cover')
      await click(p,'begin')
      assert.equal(await screen(p,'chapter'),text,'Chapter changed on reload')
      const reloaded=await state(p)
      assert.equal(reloaded.opt.music,false)
      assert.equal(reloaded.opt.volume,.30)
      same(reloaded,d,'Interrupted chapter lost progress')
      await click(p,j.id===4?'window':'enter')
      const after=await state(p)
      assert(!after.story.pending,'Chapter still pending')
      assert.equal(after.story.place,'window')
      console.log('Chapter '+(chapterCount+1)+' resumed before job '+(j.id+1))
    }
    await screen(p)
  }
  assert.equal(chapters.size,4)
  assert.equal(actions,287)
  const complete=await lastSlip(p)
  const endText=await screen(p,'ending')
  const letter=()=>p.locator('#story .letter').innerText()
  const originalLetter=await letter()
  assert(endText.includes('0020')&&endText.includes('14:06')&&endText.includes('14:18'),'Ending receipt')
  await click(p,'otherEnding')
  const alternate=await screen(p,'ending')
  assert.notEqual(alternate,endText)
  assert.equal((await state(p)).story.place,'window','Alternate ending changed saved choice')
  await click(p,'otherEnding')
  await screen(p,'ending')
  assert.equal(await letter(),originalLetter)
  assert(await p.locator('#story [data-do=toCover]').isVisible())
  await click(p,'backWorkshop')
  await album(p)
  await click(p,'storyEnd')
  await screen(p,'ending')
  assert.equal(await letter(),originalLetter,'Ending replay')
  assert(await p.locator('#story [data-do=backAlbum]').isVisible())
  await click(p,'credits')
  await screen(p,'credits')
  await click(p,'backCredits')
  await screen(p,'ending')
  assert.equal(await letter(),originalLetter)
  assert(await p.locator('#story [data-do=backAlbum]').isVisible())
  same(await state(p),complete,'Credits changed progress')
  await go(p)
  await screen(p,'cover')
  await click(p,'begin')
  await album(p)
  await replay(p)
  console.log('Story PASS 20 jobs, '+actions+' operations, final strip, album, ending, credits, cabinet, replay and listening')
  await legacy(p,mid)
  await screen(p)
  assert(mid.state.tray.length,'Expected a part in the open tray')
  await repair(p,jobs[mid.state.id-1])
  await legacy(p,complete)
  await album(p)
  console.log('Legacy PASS mid-repair and complete saves')
  await p.setViewportSize({width:320,height:568})
  await seed(p,pending)
  await screen(p,'cover')
  await click(p,'begin')
  await screen(p,'chapter')
  await click(p,'bench')
  assert.equal((await state(p)).story.place,'bench')
  await screen(p)
  await seed(p,{...finished,story:(await state(p)).story})
  await click(p,'begin')
  await lastSlip(p)
  const benchEnd=await screen(p,'ending')
  assert.notEqual(benchEnd,endText,'Album placement did not affect ending')
  console.log('Second placement and narrow viewport PASS')
  await click(p,'backWorkshop','extras','album','piece12','feature12')
  assert.equal((await state(p)).story.featured,12)
  assert.equal(await p.locator('.grid button').first().getAttribute('data-do'),'piece12')
  await click(p,'storyEnd')
  assert.match(await screen(p,'ending'),/wheel marks/)
  await click(p,'backWorkshop','extras','album','toBook')
  assert.equal(await p.locator('#panel [data-do^=chapter]:enabled').count(),5)
  for(let i=0;i<5;i++){
    await click(p,'chapter'+i)
    await screen(p,i?'chapter':'intro')
    await click(p,'enter')
  }
  await click(p,'storyEnd','credits','backCredits','backWorkshop')
  await album(p)
  await go(p,true)
  await click(p,'credits','backCredits','begin','skipStory')
  const skipped=await state(p)
  assert(!skipped.story.enabled)
  await click(p,'extras','album','toBook')
  assert.equal(await p.locator('#panel [data-do^=chapter]:enabled').count(),1)
  await click(p,'switchMode','chapter0')
  assert((await state(p)).story.enabled)
  await screen(p,'intro')
  await click(p,'enter','dismiss')
  same(await state(p),skipped,'Story reader corrupted save')
  console.log('Featured album piece, chapter access and story switch PASS')
  await p.setViewportSize({width:375,height:667})
  await go(p,true)
  await screen(p,'cover')
  await click(p,'direct')
  await screen(p)
  assert.equal((await state(p)).story.enabled,false)
  await go(p)
  await screen(p,'cover')
  assert.equal(await p.locator('.openShop button').first().getAttribute('data-do'),'direct','Resume should respect repairs-only mode')
  await click(p,'direct')
  await screen(p)
  for(const j of jobs){
    await cdp.send('HeapProfiler.collectGarbage')
    if(process.env.VERBOSE)console.log('Job',j.id)
    await repair(p,j)
    if(j.id===20)break
    await click(p,'next')
    await screen(p)
    assert.equal((await state(p)).story.enabled,false,'Direct mode changed')
  }
  await lastSlip(p)
  await screen(p)
  await album(p)
  assert.equal(await p.evaluate(()=>localStorage.getItem('still.workshop.4')),null)
  assert.deepEqual(errors,[])
  console.log('Direct mode PASS 20 jobs, no interludes, final album and no changes to campaign storage')
}
;(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']})
  try{await run(browser)}
  catch(e){
    const p=browser.contexts()[0]?.pages()?.[0]
    if(p)console.error((await p.locator('body').innerText().catch(()=>'' )).slice(-850))
    throw e
  }
  finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
