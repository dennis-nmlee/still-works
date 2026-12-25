// Outputs are calculated from the coupled parts and from the previous input.
const add=(a,b,carry)=>{let sum=a+b;return carry?sum:Math.floor(a/1000)*1000+sum%1000}
export function advance(s,k,g,drive){
 const a=s.parts
 switch(s.id){
 case 18:
  if(k==='wind'||k==='start'){s.remaining=(a.coin||a.load)?60:0;s.flag=false}
  if(k==='expire'||k==='finish'){s.flag=drive&&s.remaining===60;s.remaining=0;s.pointer=g?0:1}
  break
 case 19:
  if(k==='verify')s.stroke=drive?2:0
  if(k==='rewind')s.charge=1
  if(k==='finish'){s.trimmed=g&&a.swatch&&s.charge&&s.stroke===2;s.charge=0}
  break
 case 20:
  if(k==='transfer')s.tint=a.ink&&a.clean?1:0
  if(k==='proof2')s.margin=drive&&s.tint?3:0
  if(k==='aligned')s.slot=0
  if(k==='ring1'||k==='ring2'){s.ring=g&&s.slot===s.strip.length;s.value=k==='ring1'?'14:06':'14:18'}
  if(k==='arrival1'||k==='arrival2'){
   if(s.ring&&s.margin&&g){s.strip.push(s.value);s.slot++;s.ring=false}
  }break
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
  if(k==='form')s.legs=s.grip&&s.settings.aligned!=null?[5,5]:[5,2]
  if(k==='fasten')s.pages=g&&a.stack&&s.legs?.[1]===5?3:0
  break
 case 9:
  if(k==='sum')s.value='0009'
  if(['clear','reset'].includes(k))s.value='0000'
  if(k==='nines'||k==='load')s.value='0999'
  if(k==='fault'||k==='verify'||k==='finish')s.value=String(add(k==='finish'?Number(s.value):999,1,drive)).padStart(4,'0')
  break
 case 10:
  if(k==='crank')s.angleMark=drive?60:0
  if(k==='sharpen')s.facets=g&&a.centre&&a.seat?6:1
  if(k==='finish')s.leaf=s.facets===6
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
  if(k==='wind'||k==='rewind')s.tension=1
  if(['hear','test','bare','finish'].includes(k)){
   s.beats=drive?[1,1,1,1,1,1]:[1,1,0,1]
   if(k==='finish')s.ring=s.tension&&a.bare&&g&&s.beats.every(Boolean)
   s.tension=0
  }break
 case 14:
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
export function proof(s){
 switch(s.id){
 case 18:return s.flag&&s.pointer===0&&'Flag raised at zero'
 case 19:return s.trimmed&&'Even cut across the swatch'
 case 20:return s.strip.join(' ')==='14:06 14:18'&&s.slot===2&&'14:06 · 14:18'
 case 2:return s.fits&&'16 mm · button through'
 case 3:return s.exposed&&'No light leak · focus matched'
 case 6:return s.spiral===8&&'Eight turns in one piece'
 case 7:return s.tape&&s.width+' mm · '+s.tape
 case 8:return s.pages===3&&'3 sheets · two even legs'
 case 9:return s.value==='1000'&&'999 + 1 = 1000'
 case 10:return s.leaf&&'Six even facets'
 case 11:return s.wrap?.every(n=>n===2)&&'Even across 14 mm'
 case 12:return s.degrees?.join()==='270,360,480'&&'270° · 360° · 480°'
 case 13:return s.ring&&'Six even plucks'
 case 14:return s.faces?.join()==='12:58,12:59,1:00,1:01'&&'12:58 to 1:01'
 case 15:return s.cord&&'One ring · cord slides freely'
 case 16:return s.removed&&s.height===0&&'Flush, out and flush again'
 case 17:return s.cup?.length===1&&!s.token&&'One token · one sweet'
 }
 return false
}
