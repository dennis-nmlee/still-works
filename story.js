import {glide,pageTurn} from './travel.js?v=8'
import {$,btn,esc,icon,modal} from './ui.js?v=21'
import {jobs} from './jobs.js?v=14'
import {pad} from './engine.js?v=14'
const key='<svg class="brass" viewBox="0 0 178 38" aria-hidden="true"><path d="M2 19h47m79 0h48m-67-2H81a10 10 0 1 0 0 4h15v6h4v-6h4v4h5zm-27-2h4m-4 8h4M70 16a3 3 0 1 0 0 6 3 3 0 1 0 0-6Z"/><circle cx="57" cy="19" r="1.5"/><circle cx="120" cy="19" r="1.5"/></svg>'
const musicIcon='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M9 17.5V6l11-2v12M9 9l11-2"/><ellipse cx="6" cy="18" rx="3" ry="2.5"/><ellipse cx="17" cy="16.5" rx="3" ry="2.5"/></svg>'
const titles=['The spare key','A place for the album','Payment in kind','The long note','Before the race','Open Sunday']
const numerals=['I','II','III','IV','V']
const images=['An old key in a blue-rimmed tea saucer','The green shopfront in morning sunlight','A pie on a kitchen cloth beside a long apple peel','A music box on the green felt','Two pigeons at the loft door','An open album and two cups of tea']
const resultNames=['','ticket','buttonhole','photograph','ink drawing','knitted cuff','apple peel','drawer label','stapled sheets','adding slip','pencil drawing','winding sample','wheel marks','pin pattern','minute cards','pottery tag','screw sample','colour card','flag rubbing','test swatch','arrival slip']
export const after=[
 '', 'Nell bought ticket 0100 herself. She won a bag of onions.',
 'He came back on his bike. This time he had both hands on the handlebars.',
 'There was a whole roll of film in the kitchen drawer. The first picture was of the drawer.',
 'The bakery was the last stop. Underneath it, in smaller letters, someone had added “two more rolls”.',
 'She sent the spare yarn back wound round an old playing card.',
 'Her grandson measured the peel against himself. He had to stand on a chair.',
 'A week later the spare keys were still in the right drawer.',
 'The alto pencilled a little comma above the last line so everyone would breathe together.',
 'A stray sixpence turned up in the spine of the ledger.',
 'He brought in a real leaf to show you which vein he had missed.',
 'Saturday’s catch was a bootlace and a very small perch.',
 'At the foot of the hill she turned round and rode up again.',
 'Two people came in from the street to see where the tune was coming from.',
 'She finished the crossword at three minutes past one.',
 'The first thing to sell was a tiny jug with a blue handle.',
 'He ran a silk stocking over all the handles to be sure.',
 'The barber keeps a spare token in his waistcoat for anyone brave enough to try the big chair.',
 'Both players agreed to a rematch. The café put another pot on.',
 'A visitor came back twice to listen to the little motor running down.',
 'Nell’s brother took the long way home so he could show the clock to the other fanciers.'
]
function art(i,decorative=false){
 const label=decorative?'aria-hidden="true"':'role="img" aria-label="'+images[i]+'"'
 return '<div '+label+' class="scenePic art'+i+'" style="--x:'+(i%2*100)+'%;--y:'+(Math.floor(i/2)*50)+'%"></div>'
}
const arrow=icon('next')
const action=(k,t)=>btn(k,t+arrow,'primary')
const minor=(k,t)=>btn(k,t,'textAction')
export function createStory({db,fast,home,save,render,setScore,scoreState,returnLabel=()=>'Back to the bench',openAlbum}){
 const root=$('story'),work=$('work')
 let opt=db.opt,st=db.story
 const complete=()=>db.end===3&&!!db.album[20]
 const advanced=()=>!!st.started||db.state.id>1||Object.keys(db.state.parts).length>0||db.state.travel
 const chapter=()=>Math.floor((db.state.id-1)/4)
 let page='',reader=false,creditBack='',altEnding=false,endingBack='toCover',bookFromAlbum=false
 const inAlbum=()=>!!openAlbum&&$('panel').open&&$('panel').classList.contains('album')
 function musicStatus(){
  if(!opt.music||opt.mute||!opt.volume)return ['Music off',false]
  const state=scoreState()
  if(state==='playing')return ['Music on',true]
  if(state==='loading')return ['Loading…',true]
  if(state==='error')return ['Retry music',false]
  return ['Play music',false]
 }
 function music(){
  const [label,on]=musicStatus()
  return btn('score',musicIcon+'<span>'+label+'</span>','scoreToggle','aria-pressed="'+on+'"')
 }
 function refreshMusic(){
  const b=root.querySelector('[data-do="score"]')
  if(!b)return
  const [label,on]=musicStatus()
  b.querySelector('span').textContent=label
  b.setAttribute('aria-pressed',String(on))
 }
 function screen(name,markup){
  if($('panel').open)$('panel').close()
  const moving=!fast&&!opt.reduced
  const dir=name==='cover'||page==='credits'?-1:1
  const enter=moving&&page?pageTurn(root,root,dir):null
  page=name;root.dataset.page=page
  work.inert=true;root.hidden=false
  document.documentElement.classList.add('front')
  root.innerHTML=markup
  root.scrollTop=0
  if(enter)enter();else if(moving&&name!=='cover')glide(null,root,1)
  root.querySelector('h1,h2')?.focus({preventScroll:true})
  setScore()
 }
 function close(){
  const slideOff=!fast&&!opt.reduced&&page?pageTurn(root,work):null
  root.hidden=true;root.dataset.page='';page='';root.innerHTML=''
  document.documentElement.classList.remove('front')
  work.inert=false
  window.scrollTo(0,0);render();slideOff?.()
  $('job').focus({preventScroll:true})
 }
 function restart(next){
  db=next;opt=db.opt;st=db.story
  reader=false;creditBack='';altEnding=false;endingBack='toCover';bookFromAlbum=false
  cover()
 }
 function cover(){
  const finished=complete(),resume=advanced(),current=jobs[db.state.id]
  const actions=finished?action('begin','Return to the bench')+minor('storyEnd','Read the ending'):
   resume&&!st.enabled?action('direct','Continue repairs')+minor('begin','Continue with story'):
   action('begin',resume?'Continue story':'Begin story')+minor('direct','Just the repairs')
  const status=finished?'20 repairs complete':resume?(db.state.done&&current.id<20?'Restored':'Job')+' '+pad(current.id)+' · '+current.name:'Twenty small machines to bring back to life'
  screen('cover','<div class="jacket"><div class="coverArt"></div><div class="haze"></div><div class="dust" aria-hidden="true"></div>'+
   '<div class="coverTop">'+minor('credits','Credits')+
    (resume?btn('newGame','New game','textAction','aria-haspopup="dialog"'):'')+music()+'</div>'+
   '<div class="wordmark">'+key+'<h1 tabindex="-1">Still Works</h1><div class="coverLine">'+status+'</div></div>'+
   '<div class="openShop">'+actions+'</div></div>')
 }
 function storyText(i,other=false){
  const a=db.album
  const atWindow=other?st.place==='bench':st.place!=='bench'
  const first=resultNames[st.featured]||'photograph'
  const visitor=atWindow?'In the window, the album lies open at your '+first+'. A cyclist stops to look. He taps his top button and grins through the glass.':'You leave the album open at your '+first+' on the bench. The baker takes off her floury apron before she turns the page.'
  const pick=a[3]?.choice?' of '+esc(a[3].choice).toLowerCase():''
  const label=a[7]?.choice?' “'+esc(a[7].choice)+'”':''
  const where=atWindow?'on the window ledge':'at the end of the bench'
  return [
   ['Nell has left the shop key in a saucer. There’s a note inside an empty album.',
    '“I’m running the raffle for open day. Will you mind the shop until Sunday? Keep one sample from each repair in here.”',
    '“Start with my numbering stamp. I’m stuck at ninety-nine.”'],
   ['Nell stops by with a roll of raffle tickets. She slips your photograph'+pick+' under the paper corners.',
    '“People walk past every day and wonder what we do in here. Let’s show them on Sunday.”',
    st.place?'You put the album '+where+'.':'Where shall the album go?'],
   ['The baker brings the first pie from the mended peeler. You put it well away from the album '+where+'.',
    'Nell opens the drawer marked'+label+'. Inside, someone has left a fork for each of you.'],
   ['A bicycle ticks past the door. You know the sound of that hub now.',
    'Nell sets a music box down beside you. “I thought we could play this when we open. Listen to what happens on the long note.”'],
   ['It’s Saturday. The barber has sent over his sweet machine. Three more parcels wait behind it.',
    'The last is a pigeon clock from Nell’s brother. His birds fly home tomorrow. He needs a clear print of the moment each one arrives.'],
   ['A grey hen lands on the loft roof. A minute later Nell’s brother waves a fresh, legible slip from his window.',
    visitor,
    'You put the key back in its saucer. Nell slides it towards you. “Keep it. We open at nine on Monday.”']
  ][i]
 }
 function scene(i,review=false,other=false){
  reader=review;altEnding=other
  const choice=i===1&&!st.place
  const end=i===5
  const str=storyText(i,other)
  let controls=''
  if(end)controls=action('backWorkshop',returnLabel())+'<div class="postlinks">'+minor('otherEnding',other?'Your ending':'The other ending')+minor('credits','Credits')+'</div>'
  else if(choice)controls='<div class="places">'+btn('window','In the window','primary')+btn('bench','On the bench','secondary')+'</div>'
  else {
   const midJob=(db.state.id-1)%4||Object.keys(db.state.parts).length||db.state.travel
   const next=midJob?'Back to the bench':['Take the key','Back to work','Repair the calculator','Repair the music box','Repair the gumball machine'][i]
   controls=action('enter',review?'Back to chapters':next)
  }
  const tag=end?(other?'Another Sunday':'Epilogue'):'Chapter '+numerals[i]+' &nbsp;·&nbsp; Jobs '+pad(i*4+1)+'–'+pad(i*4+4)
  const upper=end?minor(endingBack,{toBook:'Chapters',backAlbum:'Album',toCover:'Title page'}[endingBack]):
   review?minor('toBook','Chapters'):btn('skipStory','Repairs only','textAction','title="Turn off story scenes and return to work"')
  const imprint=end?'<div class="lastProof">'+db.album[20].strip.map(esc).join(' &nbsp; ')+' &nbsp; № 0020</div>':''
  screen(end?'ending':i?'chapter':'intro','<div class="spread"><div class="sceneArt">'+art(i)+'<div class="storyTools">'+upper+(end?'':music())+'</div></div>'+
   '<div class="letter"><div class="folio">'+tag+'</div><h2 tabindex="-1">'+titles[i]+'</h2>'+
   str.map((line,k)=>'<p class="'+(!i&&k?'inknote':'')+'">'+line+'</p>').join('')+imprint+
   '<div class="storyActions">'+controls+'</div></div></div>')
 }
 function credits(){
  creditBack=page
  screen('credits','<div class="spread"><div class="sceneArt">'+art(1)+'<div class="storyTools">'+minor('backCredits','Back')+music()+'</div></div>'+
   '<div class="letter"><div class="folio">Still Works</div><h2 tabindex="-1">At the workshop</h2>'+
   '<p>A game by Dennis Lee, made with OpenAI Codex.</p>'+
   '<p><b>Original score</b><br>“The Spare Key” and “On the Bench”<br>Created with OpenAI Sound.</p>'+
   '<p><b>Art and sound</b><br>Blender, original 3D models, OpenAI illustrations and mechanical sounds made in Web Audio. Open the pictures on each bench to see its historical source.</p>'+
   '<p class="byline">Lora and Caveat · SIL Open Font License</p>'+
   '<p class="thanks">Thank you for taking the time to mend things.</p>'+
   '<div class="storyActions">'+action('backCredits',creditBack==='ending'?'Back to the ending':'Back to title page')+'</div></div></div>')
 }
 function book(){
  if(page)close()
  const last=complete()?5:chapter()
  const next=last===5?'':last===4?'The ending follows the final repair.':'Next chapter at job '+pad((last+1)*4+1)+'.'
  let contents=''
  for(let i=0;i<=last;i++){
   const tag=i===5?'Epilogue':'Chapter '+numerals[i]+' · Jobs '+pad(i*4+1)+'–'+pad(i*4+4)
   contents+=btn(i===5?'storyEnd':'chapter'+i,art(i,true)+'<span><small>'+tag+'</small>'+titles[i]+'</span>'+arrow,'contentsRow')
  }
  const mode=complete()?'':btn('switchMode','Story scenes <span>'+(st.enabled?'On':'Off')+'</span>','sceneSwitch','aria-pressed="'+st.enabled+'"')
  modal('Chapters',btn('dismiss',returnLabel(),'primary')+
   '<div class="bookNav">'+btn('toCover','Title page','secondary')+(bookFromAlbum?btn('backAlbum','Album','secondary'):'')+'</div>'+
   mode+contents+(next?'<p class="soft">'+next+'</p>':''),'chapters')
 }
 function next(){
  if(st.enabled&&(db.state.id-1)%4===0){
   st.pending=true;save();scene(chapter());return true
  }
  return false
 }
 function handle(k){
  if(k==='score'){
   const b=root.querySelector('[data-do="score"]')
   opt.music=b.getAttribute('aria-pressed')!=='true'
   opt.musicChosen=true
   if(opt.music){opt.mute=false;if(!opt.volume)opt.volume=.55}
   save();setScore();refreshMusic();return true
  }
  if(k==='toCover'){if(!page)home();cover();return true}
  if(k==='backAlbum'&&openAlbum){if(page)close();openAlbum();return true}
  if(k==='credits'){credits();return true}
  if(k==='backCredits'){if(creditBack==='ending')scene(5,false,altEnding);else cover();return true}
  if(k==='storyEnd'&&complete()){
   endingBack=page?'toCover':inAlbum()?'backAlbum':'toBook'
   scene(5);return true
  }
  if(k==='otherEnding'){scene(5,false,!altEnding);return true}
  if(k==='toBook'){
   if(!page)bookFromAlbum=inAlbum()
   book();return true
  }
  if(k==='switchMode'){
   st.enabled=!st.enabled;st.started=true;st.pending=false
   save();book()
   $('panel').querySelector('[data-do="switchMode"]')?.focus()
   return true
  }
  if(/^chapter[0-4]$/.test(k)&&+k.at(-1)<=chapter()){scene(+k.at(-1),true);return true}
  if(k==='backWorkshop'||k==='begin'&&complete()){close();return true}
  if(k==='direct'||k==='skipStory'){
   st.started=true;st.enabled=false;st.pending=false;save();close();return true
  }
  if(k==='begin'){
   const first=!advanced()||!st.enabled
   st.enabled=true;st.started=true
   if(first)st.pending=true
   save()
   if(st.pending)scene(chapter())
   else close()
   return true
  }
  if(k==='enter'||k==='window'||k==='bench'){
   if(k!=='enter')st.place=k
   st.pending=false;save()
   if(reader)book();else close()
   return true
  }
  return false
 }
 root.addEventListener('keydown',ev=>{
  if(ev.key!=='Escape'||ev.repeat||!page||page==='cover')return
  ev.preventDefault()
  handle(page==='credits'?'backCredits':page==='ending'?endingBack:reader?'toBook':'toCover')
 })
 return {cover,restart,handle,next,book,refreshMusic,get page(){return page},finish:()=>{endingBack='toCover';scene(5)}}
}
