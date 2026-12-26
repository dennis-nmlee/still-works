// Serve the extracted package from a second site with directory access
// forbidden. Runs entirely on localhost with temporary browser profiles.
const {chromium}=require('playwright'),http=require('node:http'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {gesture}=require('./pad-input.cjs')
const root=process.argv[2]
if(!root||!fs.readFileSync(path.join(root,'index.html'),'utf8').includes('data-embedded'))throw Error('Pass the extracted HTML5 build')
const errs=[],logs=[]
const src=http.createServer((r,s)=>{
 const p=r.url.split('?')[0]
 if(!/^\/game\/[0-9a-zA-Z_.-]+$/.test(p)){s.writeHead(403);s.end();logs.push(p);return}
 const file=path.join(root,p.slice(6))
 if(!fs.existsSync(file)){s.writeHead(404);s.end();logs.push(p);return}
 s.setHeader('Content-Type',({js:'text/javascript',html:'text/html',css:'text/css',mp3:'audio/mpeg',webp:'image/webp',woff2:'font/woff2'})[file.split('.').pop()]||'text/plain')
 fs.createReadStream(file).pipe(s)
})
const parent=http.createServer((r,s)=>{s.setHeader('Content-type','text/html');s.end('<meta name="viewport" content="width=device-width,initial-scale=1"><style>*{margin:0;border:0}iframe{width:100vw;height:100dvh;display:block}</style><iframe src="http://127.0.0.1:'+src.address().port+'/game/index.html" allow="autoplay; fullscreen" sandbox="allow-scripts allow-forms allow-same-origin allow-popups allow-modals"></iframe>')})
const listen=s=>new Promise(r=>s.listen(0,'127.0.0.1',r))
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--host-resolver-rules=MAP localhost 127.0.0.1','--no-proxy-server']})
 try{
 await listen(src);await listen(parent)
 for(const [width,height] of [[390,844],[844,390],[960,600]]){
 const mobile=width!==960
 const p=await b.newPage({viewport:{width,height},isMobile:mobile,hasTouch:true,reducedMotion:'reduce'})
 p.setDefaultTimeout(22000)
 p.on('pageerror',e=>errs.push(e.message))
 await p.goto('http://localhost:'+parent.address().port)
 const body=p.frameLocator('iframe')
 const btn=k=>body.locator('[data-do="'+k+'"]').first()
 const tap=async(...keys)=>{for(const k of keys)await btn(k).tap()}
 const assertBox=async k=>{
   const r=await btn(k).boundingBox()
   assert(r&&r.y>=0&&r.y+r.height<=height+1,'offscreen '+k+JSON.stringify(r))
 }
 await tap('score','direct')
 const {points}=await gesture(body)
 const session=await p.context().newCDPSession(p)
 const send=(type,xy)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:xy?[{x:xy[0],y:xy[1],id:1}]:[]})
 await send('touchStart',points[0])
 for(const pt of points.slice(1))await send('touchMove',pt)
 await send('touchEnd')
 await body.getByText('Try another print',{exact:true}).waitFor()
 await assertBox('how')
 await tap('how','buttonMode')
 await btn('act').waitFor()
 await assertBox('act')
 await tap('sound')
 assert.equal(await btn('cacheGame').count(),0)
 await tap('dismiss')
 for(const next of ['Inspect the catches','Hundreds catch']){
   await tap('act')
   if(next==='Hundreds catch')await btn('testSite0').waitFor();else await body.getByText(next,{exact:true}).first().waitFor()
 }
 await assertBox('testSite0')
 await tap('testSite2')
 // In portrait, tap the second part during the first reading.
 if(width!==390){
  await btn('locate').waitFor()
  assert(await btn('locate').isDisabled())
 }
 await tap('testSite1')
 await body.getByText('Work on tens catch',{exact:true}).waitFor()
 await tap('locate')
 await body.getByText('Try another part',{exact:true}).waitFor()
 await p.reload()
 await tap('direct')
 await body.getByText('Try another part',{exact:true}).waitFor()
 await tap('fieldNotes')
 await body.getByText('Bates automatic numbering machine',{exact:true}).waitFor()
 await tap('dismiss')
 const pin=body.locator('#probes i').first()
 const r=await pin.boundingBox()
 await p.mouse.move(r.x+15,r.y+15);await p.mouse.down()
 await p.mouse.move(r.x+15,r.y+108,{steps:6});await p.mouse.up()
 await body.getByText('Work on hundreds catch',{exact:true}).waitFor()
 await tap('locate')
 await btn('act').waitFor()
 await tap('undo')
 await btn('locate').waitFor()
 await tap('locate')
 await btn('act').waitFor()
 assert.equal(await body.locator('html').evaluate(e=>e.scrollWidth),width)
 console.log('PASS',width,height,'gesture pad, controls, embedded save and resume, diagnosis, source, probe drag, undo')
 await p.close()
 }
 assert.deepEqual(errs,[]);assert.deepEqual(logs,[])
 }finally{await b.close();src.close();parent.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
