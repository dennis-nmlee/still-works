// Exercise both ways back to manual gestures at ordinary tool speeds.
// Playwright creates a temporary profile. Only use a local game server.
const {chromium,webkit}=require('playwright'),{gesture}=require('./pad-input.cjs'),assert=require('node:assert/strict')
const url=new URL(process.env.ROUTE_URL||'http://127.0.0.1:8080/')
assert(['localhost','127.0.0.1','[::1]'].includes(url.hostname),'Loopback only')
const base=url.href
const engines=process.env.ENGINE==='webkit'?[webkit]:process.env.ENGINE==='chromium'?[chromium]:[chromium,webkit]
async function exercise(engine){
 const b=await engine.launch(engine===chromium?{executablePath:process.env.CHROMIUM}:{})
 try{
  const p=await b.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844},serviceWorkers:'block'})
  const el=key=>p.locator((key.startsWith('@')?'dialog[open] ':'')+'[data-do='+key.replace('@','')+']:visible').first()
  const tap=async (...keys)=>{for(const key of keys)await el(key).tap()}
  const read=()=>p.evaluate(()=>JSON.parse(localStorage['still.workshop.4']))
  const type=engine.name()
  p.setDefaultTimeout(28000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  const cdp=engine===chromium?await p.context().newCDPSession(p):null
  const drag=async(positions)=>{
    const {points}=await gesture(p,positions)
    if(cdp){
     for(let i=0;i<points.length;i++){
      const [x,y]=points[i]
      await cdp.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{id:3,x,y}]})
     }
     await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    }else{
     await p.mouse.move(...points[0]);await p.mouse.down()
     for(const pt of points.slice(1))await p.mouse.move(...pt)
     await p.mouse.up()
    }
   }
  const busy=()=>p.locator('#controls.busy').waitFor({state:'hidden'})
  const active=()=>p.waitForFunction(()=>parseFloat(document.querySelector('#track').style.transform.split('(')[1])>.04&&document.querySelector('#controls.busy')!==null)
  const guide=p.locator('#guide')
  await p.goto(base+'?software&lite')
  await tap('direct','how','buttonMode','act')
  await active()
  assert(await p.getByRole('button',{name:'Back to tap & swipe'}).isVisible())
  await tap('handMode')
  assert(await el('handMode').isDisabled())
  assert.equal((await read()).opt.buttons,false)
  await busy()
  await guide.waitFor()
  const one=await read()
  assert.deepEqual(one.state.parts,{failure:true})
  assert.equal(one.state.strip.length,1)
  assert.equal(one.past.length,1)
  console.log(type,'PASS back during stamp one print')
  await drag()
  await p.waitForFunction(()=>JSON.parse(localStorage['still.workshop.4']).state.parts.again)
  assert.equal((await read()).state.strip.length,2)
  console.log(type,'PASS second print after switching')
  await p.goto(base+'OFL.txt')
  await p.evaluate(async()=>{
    let {step,create,act,commit,pilot}=await import('./engine.js')
    const old=JSON.parse(localStorage['still.workshop.4'])
    let state=create(2)
    while(step(state).key!=='clean'){
     if(act(state,step(state).key,step(state).right)!==true)throw Error('Could not prepare partial cleaning')
    }
    state.travel=.13
    old.opt.buttons=false
    old.opt.size=145
    old.opt.mute=true
    old.story.started=true;old.story.enabled=false
    localStorage['still.workshop.4']=JSON.stringify({...old,state,album:{1:commit(pilot(1))},past:[]})
  })
  await p.goto(base+'?software&lite')
  await tap('direct')
  await guide.waitFor()
  const o=await read()
  assert.equal(o.state.travel,.13)
  await tap('how','buttonMode')
  const large=await read();assert.deepEqual(o.state,large.state)
  await tap('handMode')
  await guide.waitFor()
  const back=await read();assert.deepEqual(o.state,back.state)
  console.log(type,'PASS partial travel unchanged',await guide.getAttribute('data-progress'))
  await drag([0,.12,.24,.36]);await busy()
  const next=await read()

  assert(next.state.travel>.13&&next.state.travel<1)
  await tap('how','buttonMode','extras','@handMode')
  await guide.waitFor()
  assert.deepEqual(next.state,(await read()).state)
  console.log(type,'PASS partial brush via More options')
  await tap('how','buttonMode','act')
  await active()
  await tap('handMode')
  await busy()
  const adv=await read()
  assert(adv.state.parts.clean)
  assert.equal(adv.opt.buttons,false)
  assert.equal(adv.past.length,1)
  console.log(type,'PASS partial brush finished once')
  await tap('extras','cabinet','box1','replay1','how','buttonMode')
  const replay=await read();assert(replay.opt.buttons)
  await tap('handMode')
  await guide.waitFor()
  await tap('home')
  const result=await read();assert.deepEqual(result.state,adv.state);assert.deepEqual(result.album,adv.album);assert.equal(result.opt.buttons,false)
  assert.deepEqual(errors,[])
  console.log(type,'PASS replay')
 }finally{await b.close()}
}
;(async()=>{for(const engine of engines)await exercise(engine)})().catch(e=>{console.error(e);process.exitCode=1})
