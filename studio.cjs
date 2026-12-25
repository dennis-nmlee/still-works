// Re-shoot historical studies directly from the operating models.
// Run against a local server using "CHROMIUM=... node studio.cjs 2 6 8 11 19".
const {chromium}=require('playwright'),fs=require('fs')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox']})
 const base=process.env.STUDIO_URL||'http://127.0.0.1:8832/'
 if(!['localhost','127.0.0.1'].includes(new URL(base).hostname))throw Error('Use a local server')
 try{
 const p=await browser.newPage()
 p.on('pageerror',e=>console.error(e.message))
 await p.goto(base+'README.md')
 await p.evaluate(async ()=>{
   const {Software}=await import('./software.js')
   const {create,view,act,step}=await import('./engine.js')
   const {jobs}=await import('./jobs.js')
   const make=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c}
   const c=make(1,1),bench=new Image(),b=new Software(c)
   bench.src='sw-bench.webp';await bench.decode()
   window.shoot=async id=>{
    const j=jobs[id],n=448,out=make(n*3,n*4),g=out.getContext('2d')
    const open=j.steps.findIndex(o=>o.key==='open')
    const shots=[[0,0,.02,0],[0,-1.12,.27,0],[open-1,.24,.13,1],[open+1,-.42,.28,0],[open+1,.18,.12,1],['fixed',-.25,.32,1],
      ['aligned',.12,-.14,1],['aligned',-.49,.6,0],['close',-.54,.15,1],['finish',-.43,.16,1],['finish',.09,.07,0],['finish',.32,.32,1]]
    let i=0
    for(const [op,yaw,tilt,peek] of shots){
     const state=create(id)
     let o
     while(o=step(state)){
       if(o.key===op||o.index===op)break
       if(!act(state,o.key,o.right))throw Error('Unexpected assembly state')
     }
     const s={...view(state,o,0),key:o.key,state,moving:false,peek:!!peek,reduced:true,orbit:yaw,tilt}
     b.field.sample(s)
     for(let z=0;z<160&&!b.field.data;z++)await new Promise(r=>setTimeout(r,20))
     if(!b.field.data)throw Error('Lighting data missing for '+id)
     b.cam.id=-1
     if(i===11){s.p=.83;s.phase=.83}
     b.draw(s,744,744)
     g.save();g.translate(i%3*n,Math.floor(i/3)*n)
     g.beginPath();g.rect(0,0,n,n);g.clip()
     g.imageSmoothingQuality='high'
     g.drawImage(bench,-.1*n,-n*(peek?.44:.18),n*1.24,n*1.5)
     g.drawImage(c,0,0,n,n)
     const v=g.createRadialGradient(n*.5,n*.5,n*.18,n*.5,n*.5,n*.72)
     v.addColorStop(0,'#80401000');v.addColorStop(1,'#180f0a55')
     g.fillStyle=v;g.fillRect(0,0,n,n);g.restore();i++
    }
    return out.toDataURL('image/webp',.91).split(',')[1]
   }
 })
 for(const id of process.argv.slice(2).map(Number)){
   if(!Number.isInteger(id)||id<2||id>20)throw Error('Choose a 3D machine number from 2 to 20')
   const img=await p.evaluate(id=>window.shoot(id),id)
   const path='m'+id+'.webp'
   fs.writeFileSync(path,Buffer.from(img,'base64'))
   console.log(id,fs.statSync(path).size)
 }
 }finally{await browser.close()}
})()
