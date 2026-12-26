import {decisions} from './decisions.js?v=14'
// Browser acceptance run. It can use the practice save only.
import {probes} from './probes.js?v=14'
export async function campaign({snapshot,jobs,busy}){
 const b=k=>(document.querySelector('dialog[open]')||document.getElementById('work')).querySelector('[data-do="'+k+'"]')
 const click=k=>{const t=b(k);if(!t||t.disabled)throw Error('Cannot press '+k);t.click()}
 const tag=document.createElement('output')
 tag.style='position:fixed;top:0;left:0;background:white;color:black;z-index:990'
 document.body.append(tag)
 const check=(x,msg)=>{if(!x)throw Error(msg)}
 const idle=async()=>{while(busy())await new Promise(r=>requestAnimationFrame(r))}
 let n=0,wrongs=0,tests=0
 try{
  click('sound')
  const field=k=>document.querySelector('[data-pref="'+k+'"]')
  field('buttons').click();field('mute').click();const vibration=field('haptics')
  if(vibration){vibration.value=0;vibration.dispatchEvent(new Event('input',{bubbles:true}))}
  click('dismiss')
  check(snapshot().opt.mute&&(!vibration||snapshot().opt.haptics===0),'Silent mode')
  for(let j of jobs.slice(1)){
   tag.textContent='Running job '+j.id
   check(j.id===snapshot().state.id,'Progression')
   click('hint');click('more');click('more');check(snapshot().state.hint===3,'Hints');click('dismiss')
   click('zoom');click('zoom');click('gallery');click('photo2');click('gallery');click('resetAngle')
   const im=new Image();im.src='m'+j.id+'.webp';await im.decode()
   for(let o of j.steps){
    if(o.key==='fixed'){
     const d=decisions[j.id]
     check(!!b('trial0'),'Trial missing '+j.id)
     click('hint');click('more');click('more');click('dismiss')
     for(let t=0;t<3;t++)if(t!==d.right){
       click('trial'+t)
       check(!snapshot().state.decision.solved&&!b('opt0'),'Trial falsely passed')
     }
     click('trial'+d.right)
     check(snapshot().state.decision.solved,'Trial failed')
    }
    if(o.wrong)for(let c=0;c<o.options.length;c++){
     if(c===o.right)continue
     click('opt'+c);await idle();wrongs++
     check(snapshot().state.error,'Uncaught wrong fit')
    }
    click(o.options?'opt'+o.right:'act');await idle();n++
    check(snapshot().state.parts[o.key],j.id+' '+o.key)
    if(o.key==='open'){
     const site=probes[j.id].fault
     for(const n of [(site+1)%3,(site+2)%3,site]){
      click('testSite'+n);while(!b('locate')||snapshot().state.survey.selected!==n)await new Promise(r=>requestAnimationFrame(r))
      if(snapshot().state.survey.seen.length===1){check(b('locate').disabled,'Missing comparison gate');continue}
      click('locate')
      check(!!snapshot().state.survey.solved===(n===site),'Incorrect diagnosis '+j.id)
     }
     click('tray');click('dismiss');check(snapshot().state.tray.length===1,'Tray')}
    if(o.key==='clean'){click('undo');check(!snapshot().state.parts.clean,'Undo');click('act');await idle()}
   }
   check(snapshot().state.done,'Finish '+j.id)
   if(j.id===20){
    for(let k=0;k<3;k++){click('act');await idle()}
    check(!document.querySelector('dialog[open]'),'Unexpected dialog after the last repair')
    click('extras');click('album');check(document.querySelectorAll('.grid button').length===20,'Album');click('dismiss')
   }
   check(!b('album')&&!b('cabinet')&&!b('againHere')&&document.getElementById('sub').hidden,'Replay controls on the bench')
   check(j.id===20||b('next')?.textContent.includes(jobs[j.id+1].name),'Next repair')
   document.getElementById('object').click()
   check(!document.querySelector('dialog[open]'),'Machine tap opened a dialog')
   click('extras');click('sampleResult');check(b('listen'+j.id),'Listening access from result');click('dismiss')
   const before=JSON.stringify(snapshot().album)
   click('extras');click('cabinet');click('box'+j.id);click('listen'+j.id);click('dismiss')
   click('act');await idle();click('hint');click('act');await idle();click('undo')
   check(before===JSON.stringify(snapshot().album),'Listening isolation')
   click('extras');click('cabinet');click('box'+j.id);click('replay'+j.id);click('act');await idle();click('home')
   check(before===JSON.stringify(snapshot().album),'Replay isolation')
   tests++
   if(j.id!==20)click('next')
  }
  check(snapshot().album[20].stamp==='0020','Last impression')
  tag.textContent='PASS • '+tests+' jobs • '+n+' actions • '+wrongs+' wrong fits • 60 probes • 20 trials • 20 pieces • replay + listening'
  document.title=tag.textContent
 }catch(e){tag.textContent='FAIL '+n+' '+e.message;document.title=tag.textContent;console.error(e)}
}
