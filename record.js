// Optional QA recorder. Recompose the game's live surfaces with their current
// captions. The only audio source is BenchAudio's post-mix stream.
let session=null

function notice(message,url,name){
 const bar=document.createElement('div')
 bar.style.cssText='position:fixed;z-index:99999;left:50%;transform:translateX(-50%);bottom:max(14px,env(safe-area-inset-bottom));display:flex;align-items:center;gap:12px;padding:6px 12px;background:#17382f;color:#fff8df;border:1px solid #dfbd82;border-radius:10px;font:16px system-ui;width:max-content;max-width:94vw;box-sizing:border-box'
 const text=document.createElement(url?'a':'span')
 text.textContent=message
 text.style.cssText='color:inherit;padding:12px 4px'
 if(url){text.href=url;text.download=name;text.id='recording-download'}
 const close=document.createElement('button')
 close.type='button';close.textContent='×';close.setAttribute('aria-label','Dismiss recording')
 close.style.cssText='background:none;color:inherit;font:24px system-ui;width:44px;height:44px;border:0'
 close.onclick=()=>{bar.remove();if(url)URL.revokeObjectURL(url)}
 bar.append(text,close);document.body.append(bar)
}

function layout(element,mechanism){
 const frame=document.createElement('canvas')
 frame.width=540;frame.height=810
 const c=frame.getContext('2d',{alpha:false})
 const part=id=>element.querySelector('#'+id)||document.getElementById(id)
 const text=id=>part(id)?.textContent?.replace(/\s+/g,' ').trim()||''
 const bench=new Image()
 bench.src="sw-bench.webp"
 const shade=c.createLinearGradient(0,0,0,115)
 shade.addColorStop(0,'rgba(6,15,12,.89)');shade.addColorStop(1,'rgba(6,15,12,0)')
 function photo(img,h){
   if(!img?.width||!img.height)return
   // Centre-crop without changing the object's aspect ratio.
   const scale=Math.max(540/img.width,h/img.height)
   const w=540/scale,hh=h/scale
   c.drawImage(img,(img.width-w)/2,(img.height-hh)/2,w,hh,0,0,540,h)
 }
 function note(content){
   let line='',y=707
   c.font='21px system-ui'
   for(const word of content.split(' ')){
     const next=(line+' '+word).trim()
     if(line&&c.measureText(next).width>488){
       if(y>=785){line+='…';break}
       c.fillText(line,26,y,488);y+=26;line=word
     }else line=next
   }
   c.fillText(line,26,y,488)
 }
 function paint(moving){
   const visible=mechanism?.width&&mechanism.height&&(moving||mechanism.getClientRects().length>0&&getComputedStyle(mechanism).visibility!=='hidden'&&Number(getComputedStyle(mechanism.parentElement).opacity)>.05)
   c.fillStyle='#20382f';c.fillRect(0,0,540,810)
   const surface=part('object').dataset.surface
   if(surface==='live'||surface==='soft'){
     if(bench.naturalWidth)photo(bench,630)
     photo(part(surface),630)
   }else if(surface==='press')photo(part('press'),630)
   else {photo(part('photo'),visible?270:630);if(visible)c.drawImage(mechanism,0,270,540,360)}
   if(text('print')){
     c.fillStyle='#f8ecca';c.fillRect(62,567,416,48);c.fillStyle='#243838';c.font='bold 24px monospace'
     c.textAlign='center';c.fillText(text('print'),270,600,390);c.textAlign='left'
   }
   c.fillStyle=shade;c.fillRect(0,0,540,115)
   c.fillStyle='#ebcf9e';c.font='bold 15px system-ui';c.fillText('S T I L L   W O R K S',25,32)
   c.fillStyle='#fff8e6';c.font='30px Georgia,serif';c.fillText(text('job'),24,71,492)
   c.fillStyle='#f1e9d7';c.fillRect(0,630,540,180)
   c.fillStyle='#b08c55';c.fillRect(0,630,540,3)
   c.fillStyle='#162e25';c.font='bold 28px Georgia,serif';c.fillText(text('action'),25,674,490)
   c.fillStyle='#34483e';note(text('note'))
 }
 return {frame,paint}
}

// Call synchronously from the Record button. A second call finishes the file.
// No screen sharing, microphone permission, upload or gameplay automation.
export function record(audio,element,canvas){
 if(session){session.stop();return false}
 let stream,raf,recorder
 const cleanup=()=>{
   cancelAnimationFrame(raf)
   stream?.getTracks().forEach(track=>track.stop())
   if(session?.recorder===recorder)session=null
 }
 try{
   const {frame,paint}=layout(element,canvas)
   if(!globalThis.MediaRecorder||!frame.captureStream)throw Error('Recording requires canvas video support.')
   const mix=audio.captureStream()?.getAudioTracks()[0]
   if(!mix)throw Error('This browser cannot record the game sound.')
   stream=frame.captureStream(30)
   // Stop only the clone, leaving the game's original audio bus reusable.
   stream.addTrack(mix.clone())
   const types=['video/mp4;codecs=avc1.42E01F,mp4a.40.2','video/webm;codecs=vp8,opus','video/mp4','video/webm']
   const mimeType=types.find(v=>MediaRecorder.isTypeSupported(v))
   recorder=new MediaRecorder(stream,{...(mimeType?{mimeType}:{}),videoBitsPerSecond:3500000,audioBitsPerSecond:128000})
   const chunks=[]
   recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
   recorder.onerror=()=>{cleanup();notice('The browser stopped recording.')}
   recorder.onstop=()=>{
     cleanup()
     if(!chunks.length){notice('No frames captured.');return}
     const type=chunks[0].type||recorder.mimeType
     const ext=type.includes('mp4')?'mp4':'webm'
     const file=new Blob(chunks,{type})
     notice('Download gameplay ('+ext.toUpperCase()+')',URL.createObjectURL(file),'Still-Works-'+Date.now()+'.'+ext)
   }
   let previous=-100
   function draw(t){
     if(t-previous>=31){paint(!!audio.g);previous=t}
     raf=requestAnimationFrame(draw)
   }
   paint(false)
   recorder.start(1000)
   session={recorder,stop(){
     cancelAnimationFrame(raf)
     if(recorder.state!=='inactive')recorder.stop()
     session=null
   }}
   raf=requestAnimationFrame(draw)
   return true
 }catch(err){
   cleanup()
   notice(err.message||'Recording unavailable.')
   return false
 }
}
