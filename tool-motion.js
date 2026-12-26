// The names describe the moving implement. A brace bears on a second
// contact, independently of the tool following the free end of the part.
// Both visuals and foley use travel in [0,1]. Only this pacing table uses ms.
import {cleanTime,strokes} from './strokes.js?v=18'

const motions=Array.from({length:21},()=>Object.create(null))
function register(id,key,tool,manual,assisted,brace=null){
 motions[id][key]={tool,brace,manual,assisted}
}
for(let id=1;id<=20;id++){
 const cloth=[4,6,7,11,16,20].includes(id)
 register(id,'clean',cloth?'cloth':'brush',strokes*1200,cleanTime)
}

// The pre-rendered stamp has a fork on the pivot, a sliding selector
// and two separate contacts with the setting stylus.
register(1,'fixed','pick',2240,4040,'fork')
register(1,'aligned','fork',1760,3310)
register(1,'preset','stylus',2100,3860)

// Real-time contact geometry lives in tools17.js. Keep this table free
// of renderer imports for the listening bench and offline audio tests.
const primary=[null,null,'setter','tweezers','setter','tweezers','pliers','tweezers',
 'pliers','tweezers','pliers','pliers','tweezers','tweezers','probe','tweezers',
 'setter','tweezers','tweezers','pliers','tweezers']
for(let id=2;id<=20;id++){
 const brace=[5,6,7,11,19].includes(id)?'probe':[2,3,8,14,17,20].includes(id)?'setter':null
 register(id,'fixed',primary[id],brace?2150:1850,brace?4070:3630,brace)
}
const alignment={2:'tweezers',3:'cup',4:'tweezers',7:'setter',8:'probe',11:'tweezers',
 12:'pliers',13:'pliers',14:'probe',15:'setter',17:'probe',18:'probe',19:'setter',20:'driver'}
for(const [id,tool] of Object.entries(alignment))register(id,'aligned',tool,1690,3470)
for(const id of [3,6,9,10,12,13,14,15,16,17,18])register(id,'probe','probe',1430,3180)
for(const key of ['open','close']){
 register(5,key,'pliers',1780,4060)
 register(6,key,'driver',2210,4380)
}
register(7,'testfeed','probe',1550,3650)
register(7,'thread','tweezers',1910,3790)
register(8,'straight','pliers',1710,3340)
register(11,'shaft','probe',1430,3180)
register(11,'unwind','tweezers',1740,3760)

// Additional tools modelled directly within the assemblies.
register(2,'slit','blade',1620,3230)
for(const key of ['ladder','aligned'])register(5,key,'hook',1960,3980)
register(10,'finish','pencil',2590,6920)
for(const key of ['push','drive','back','finish'])register(16,key,'driver',1440,3770)
register(16,'return','driver',1210,3200)
register(16,'verify','driver',1640,3710)
register(16,'seat','driver',1500,3250)

export function toolMotion(id,key){return motions[id]?.[key]??null}

// Project the same point for pan and rendering. Do not include the
// approach from outside the frame, where there is no surface contact.
const widths={3:.29,4:.38,5:.32,6:.4,7:.45,9:.4,11:.51,14:.42,16:.62,19:.9,20:.67}
export function sweepPoint(id,p,[x,y,z,r]){
 const phase=p*strokes*Math.PI,travel=-.5*Math.cos(phase),pass=Math.sin(Math.PI*(p-.5))
 const vertical=id===16,h=Math.abs(Math.sin(phase))
 return [x+(vertical?.093*Math.sin(phase*3):travel*r*(widths[id]||.68)),
  y+.017+.034*(1-h)+(vertical?travel*r*.85:.051*pass),z+.027+.042*pass]
}

// Manual timings cap the velocity of the moving part while the pad follows
// the finger immediately. A player can always work more slowly or pause.
export function toolTime(motion,assisted,pace){
 const sweep=motion.tool==='brush'||motion.tool==='cloth'
 const scale=pace==='extra'?(assisted?1.55:sweep?1.36:1.45):
  pace==='brisk'&&!sweep?(assisted?.74:.79):1
 return Math.round((assisted?motion.assisted:motion.manual)*scale)
}
