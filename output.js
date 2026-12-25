// Outputs are calculated from the coupled parts and from the previous input.
const add=(a,b,carry)=>{let sum=a+b;return carry?sum:Math.floor(a/1000)*1000+sum%1000}
const arrivals=['14:06','14:18']
// A wrong setting leaves a measurable trial. The tested mechanism and its
// fitted neighbour stay on the bench, ready for a second local adjustment.
export function misfit(s,key){
 const position=key==='aligned'
 switch(s.id){
 case 2:if(position)s.length=21;else s.drift=3;break
 case 3:if(position)s.focusError=4;else s.gap=18;break
 case 4:if(!position)s.pressure=0;break
 case 5:if(position)s.crossed=true;break
 case 6:if(position)s.clearance=s.settings.aligned===0?4:0;break
 case 7:s.pitch=0;break
 case 8:if(position)s.legs=[5,2];break
 case 9:if(position)s.value=String(add(999,10,true));break
 case 11:if(position)s.wrap=[10,2,2];break
 case 14:if(position)s.value='1:59';break
 case 18:if(position)s.pointer=1;break
 case 19:if(!position)s.stroke=0;break
 case 20:if(!position)s.margin=0;break
 }
}
export function advance(s,k,g,drive){
 const a=s.parts
 switch(s.id){
 case 18:
  if(k==='wind'||k==='start'){s.remaining=(k==='wind'?a.coin:a.load)?60:0;s.flag=false}
  if(k==='aligned')s.pointer=0
  if(k==='expire'||k==='finish'){s.flag=drive&&s.remaining===60;s.remaining=0;s.pointer=g?0:1}
  break
 case 19:
  // Preserve the original save key. One count is one complete
  // rotor revolution in the two-turn bench check.
  if(k==='verify')s.stroke=drive?2:0
  if(k==='rewind')s.charge=1
  if(k==='finish'){s.trimmed=g&&a.swatch&&s.charge&&s.stroke===2;s.charge=0}
  break
 case 20:
  if(k==='transfer')s.tint=a.ink&&a.clean?1:0
  if(k==='proof2')s.margin=drive&&s.tint?3:0
  if(k==='aligned')s.slot=0
  if(k==='ring1'||k==='ring2'){
   const i=k==='ring1'?0:1
   s.ring=g&&s.slot===i&&s.strip.length===i
   s.value=arrivals[i]
  }
  if(k==='arrival1'||k==='arrival2'){
   if(s.ring&&s.margin===3&&s.tint===1&&g){s.strip.push(s.value);s.slot++;s.ring=false}
  }
  if(k==='finish')s.matched=arrivals.filter((time,i)=>s.strip[i]===time).length
  break
 case 2:
  if(k==='follow')s.drift=drive?0:3
  if(k==='aligned')s.length=16
  if(k==='sew')s.seam=g&&a.cloth&&s.drift===0?s.length:0
  if(k==='finish')s.fits=a.slit&&s.seam>=16&&s.seam<=18
  break
 case 3:
  if(k==='light'||k==='verify')s.gap=drive?0:18
  if(k==='focus')s.focusError=g?0:4
  if(k==='finish')s.exposed=s.choice&&s.gap===0&&!s.focusError&&a.focus&&a.hood
  break
 case 6:
  if(k==='rock')s.clearance=4
  if(k==='centre')s.eccentricity=drive?0:2
  if(k==='aligned')s.clearance=drive?1:4
  if(k==='finish')s.spiral=a.feed&&s.clearance===1&&s.eccentricity===0?8:0
  break
 case 7:
  if(k==='first')s.value='KK'
  if(k==='check')s.pitch=g&&a.thread?3:0
  if(k==='trim')s.value=''
  if(k==='style')s.value=s.choice
  if(k==='emboss')s.width=s.pitch*s.choice.length
  if(k==='finish')s.tape=s.width===s.choice.length*3&&s.choice.length?s.choice:''
  break
 case 8:
  if(k==='grip')s.grip=a.clutch&&a.straight&&drive
  if(k==='aligned')s.legs=[]
  if(k==='form')s.legs=s.grip&&s.settings.aligned===1?[5,5]:[5,2]
  if(k==='fasten')s.pages=g&&a.stack&&s.legs?.[1]===5?3:0
  if(k==='finish')s.join=s.pages===3&&s.legs?.length===2&&s.legs.every(n=>n===5)
  break
 case 9:
  // Transfer the first entry, clear the input only, then set the second.
  // Older saved games had only the result, so infer their pending entry.
  if(k==='small'){s.value='0007';s.entry=2}
  if(k==='sum')s.value=String(add(Number(s.value||7),s.entry??2,true)).padStart(4,'0')
  if(['clear','reset'].includes(k)){s.value='0000';s.entry=0}
  if(k==='nines'||k==='load'){s.value='0999';s.entry=1}
  if(k==='fault'||k==='verify'||k==='aligned'||k==='finish'){
   const operand=k==='finish'?Number(s.value):999
   if(k==='finish')s.addend=operand
   s.value=String(add(operand,s.entry??1,drive)).padStart(4,'0')
  }
  break
 case 10:
  if(k==='crank')s.angleMark=drive?60:0
  if(k==='sharpen'){
   s.angleMark=g&&a.centre&&a.seat?360:0
   s.facets=Math.max(1,s.angleMark/60)
  }
  if(k==='finish'){
   // Earlier saves counted facets but only recorded the initial stalled angle.
   if(s.facets===6&&!s.angleMark&&a.sharpen)s.angleMark=360
   s.leaf=s.facets===6&&s.angleMark===360
  }
  break
 case 11:
  if(k==='trace'||k==='verify')s.travelMm=drive?14:3
  if(k==='finish')s.wrap=g&&a.snap&&a.unwind&&s.travelMm===14?Array(7).fill(2):[10,2,2]
  break
 case 12:
  if(k==='free')s.pawls=drive&&a.second?2:1
  if(['low','middle','finish'].includes(k)){
   const r={low:3/4,middle:1,finish:4/3}[k]
   s.degrees=[...(s.degrees||[]),g&&s.pawls===2?r*360:0]
   s.value=['Low','Direct','High'][s.degrees.length-1]
  }break
 case 13:
  // A restrained first wind supplies all three bench runs, including
  // the comparison on felt. Keep partly played v9 repairs resumable.
  if(k==='wind'||k==='rewind'){
    s.reserveVersion=1
    s.tension=k==='wind'?3:1
  }
  if(['hear','test','bare','finish'].includes(k)){
   if(!s.reserveVersion&&a.wind&&k!=='finish'){
    s.reserveVersion=1
    s.tension=3-Number(!!a.hear)-Number(!!a.test)
   }
   s.beats=s.tension>0?(drive?[1,1,1,1,1,1]:[1,1,0,1]):[]
   if(k==='finish')s.ring=s.tension===1&&a.bare&&g&&s.beats.length===6&&s.beats.every(Boolean)
   s.tension=Math.max(0,(s.tension||0)-1)
  }break
 case 14:
  if(k==='check')s.value='1:59'
  if(k==='aligned')s.value='12:59'
  if(k==='preset'){s.minute=58;s.faces=['12:58'];s.value='12:58'}
  if(['minute','hour','finish'].includes(k)){
    if(drive)s.minute++
    s.value=(s.minute>=60&&g?'1':'12')+':'+String(s.minute%60).padStart(2,'0')
    s.faces.push(s.value)
  }break
 case 15:
  if(k==='feed')s.rings=drive?1:0
  if(k==='set'){s.hole=g&&a.tag&&s.rings===1;s.rings=0}
  if(k==='finish')s.cord=s.hole?s.choice:null
  break
 case 16:
  if(k==='seat')s.height=6
  if(k==='drive'||k==='finish')s.height-=g?6:0
  if(k==='back'){s.height+=a.draw&&drive?6:0;s.removed=s.height===6}
  break
 case 17:
  if(k==='token'||k==='load')s.token=1
  if(k==='empty'||k==='finish'){
    s.cup=(s.token&&g&&s.choice)?[s.choice]:[]
    s.token=0
  }break
 }
}
// Validate the output itself, including its dimensions and current mechanism.
// A dry run may already show the right number before the functional test.
export function proof(s){
 switch(s.id){
 case 2:return s.fits&&s.drift===0&&s.seam===16&&s.length===16&&'16 mm · button through'
 case 3:return s.exposed&&s.gap===0&&s.focusError===0&&'No light leak · focus matched'
 case 6:return s.spiral===8&&s.clearance===1&&s.eccentricity===0&&'Eight turns in one piece'
 case 7:return s.tape&&s.tape===s.choice&&s.pitch===3&&s.width===s.pitch*s.tape.length&&s.width+' mm · '+s.tape
 case 8:return s.join&&s.grip&&s.pages===3&&s.legs?.join()==='5,5'&&'3 sheets · two even legs'
 case 9:return s.addend===999&&s.value==='1000'&&'999 + 1 = 1000'
 case 10:return s.leaf&&s.facets===6&&s.angleMark===360&&'Six even facets'
 case 11:return s.travelMm===14&&s.wrap?.length===7&&s.wrap.every(n=>n===2)&&'Even across 14 mm'
 case 12:return s.pawls===2&&s.degrees?.join()==='270,360,480'&&'270° · 360° · 480°'
 case 13:return s.ring&&s.beats?.join()==='1,1,1,1,1,1'&&s.tension===0&&'Six even plucks'
 case 14:return s.minute===61&&s.value==='1:01'&&s.faces?.join()==='12:58,12:59,1:00,1:01'&&'12:58 to 1:01'
 case 15:return s.hole&&s.cord&&s.cord===s.choice&&s.rings===0&&'One ring · cord slides freely'
 case 16:return s.removed&&s.height===0&&'Flush, out and flush again'
 case 17:return s.cup?.length===1&&s.cup[0]===s.choice&&s.token===0&&'One token · one sweet'
 case 18:return s.flag&&s.pointer===0&&s.remaining===0&&'Flag raised at zero'
 case 19:return s.trimmed&&s.stroke===2&&s.charge===0&&'Even cut across the swatch'
 case 20:return s.matched===2&&s.tint===1&&s.margin===3&&!s.ring&&s.strip.join(' ')===arrivals.join(' ')&&s.slot===2&&arrivals.join(' · ')
 }
 return false
}
