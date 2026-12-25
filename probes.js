// Controlled experiments on the open assembly. Loads are normalised bench
// gestures, never service tolerances or readings taken from a real specimen.
const studies=[null,
 [0,'miss','Which catch misses the next tooth?',
 'Hundreds catch|The tip slips past the tooth. The hundreds wheel stays at zero.',
 'Tens catch|A click. The tens wheel steps from nine to zero.',
 'Units catch|The short arm clicks into place on every stroke.'],
 [2,'lift','Where does the guide lose contact on a bend?',
 'Fork|Each lift moves the drive by the same amount.',
 'Pinion|The little teeth are intact. They turn freely with the load off.',
 'Template|One rounded end lifts under the pinion. The teeth part.'],
 [1,'drag','What holds the shutter open?',
 'Iris|The aperture closes to a smaller circle and opens cleanly again.',
 'Return lever|The arm stops just shy of its pin. A sliver of light remains.',
 'Release|The lever trips the shutter at once. The delay comes afterwards.'],
 [0,'leak','Where is the plunger losing air?',
 'Seal|Air leaks around the rear collar throughout the stroke.',
 'Sac|The rubber springs back when you lift the test pad.',
 'Tube|A drop passes freely through the fine tube.'],
 [1,'drag','What interrupts the yarn in the same column?',
 'Yarn|A light pull pays out yarn without a snag.',
 'Latch|The little tongue stays shut as the next loop arrives.',
 'Cam|The needle follows the slope all the way to the top.'],
 [2,'drag','What keeps the edge off one side of the fruit?',
 'Fork|The wooden gauge turns about its centre without wobbling.',
 'Feed screw|The carriage advances evenly with each turn.',
 'Pivot|The feeler sticks as the curve falls away. A gap opens.'],
 [1,'miss','Why does the second letter land on the first?',
 'Die wheel|Each letter settles at a separate stop.',
 'Feed pawl|The tip slides over the tooth on release. The tape stays still.',
 'Cutter|The cutting edge returns clear of the tape.'],
 [1,'miss','Where does the supply of wire stop?',
 'Reel|The reel pays out a little wire under a light pull.',
 'Wire guide|The end pokes past the first guide and misses the grip.',
 'Former|The forming block completes the stroke with its groove empty.'],
 [0,'drag','Where does the carry stop after the third nine?',
 'Carry lever|This lever rises late. The rotor has already passed.',
 'Register|The wheels turn freely when moved separately.',
 'Reset|The sweep puts every wheel back against its zero stop.'],
 [2,'miss','Which part slips as the pencil should turn?',
 'Cutter|The cutter passes the same side of the pencil again.',
 'Crank|The shaft follows the handle without slipping.',
 'Sleeve|The drive passes a finger without catching. The pencil mark stays up.'],
 [1,'miss','Why does the line collect at one end?',
 'Rotor|One full turn sweeps the line all the way around.',
 'Slide|The drive pin passes the slot. The spool barely travels.',
 'Line guide|The line slips freely through the guide under light tension.'],
 [0,'miss','Which part leaves a gap in the coast?',
 'Left pawl|The nose stays down after the tooth rolls past.',
 'Right pawl|The nose rises promptly behind each tooth.',
 'Bearing|With both pawls held clear, the shell rolls evenly.'],
 [2,'rub','Why does the cylinder slow on one note?',
 'Comb|The tooth rings freely once the pin lets go.',
 'Barrel|The winding ratchet holds the spring at each stop.',
 'Governor|A strand catches a fan blade. The whirr falls away.'],
 [1,'drag','Where does the minute change hang up?',
 'Hour flap|The hour page drops cleanly when its tab clears.',
 'Minute lip|The upper corner stays caught even as the drum advances.',
 'Drive|The isolated bench drive advances the drum one step.'],
 [0,'drag','Why is there no ring at the dies?',
 'Guide|A reversed ring wedges across both rails.',
 'Lever|The plunger returns to its upper stop.',
 'Lower die|The recess is clear. A loose test ring sits flat.'],
 [2,'miss','What lets the handle slide without driving the bit?',
 'Spiral|The groove turns the ratchet on the inward stroke.',
 'Bit|The shank stays locked in its chuck.',
 'Pawl|The nose lifts out of the ratchet as the load comes on.'],
 [2,'drag','The token was accepted. Where did the ball stop?',
 'Coin gate|The test token clears the lock. The crank completes a turn.',
 'Pocket|A ball fits the recess. Check the index after clearing the exit.',
 'Chute|The test ball stops against a paper scrap at the lip of the chute.'],
 [0,'drag','What keeps the flag down after time runs out?',
 'Flag pivot|The latch releases. The flag sticks on its pin.',
 'Pointer|The pointer reaches the end of its travel. Check zero later.',
 'Timer|The train runs evenly right up to release.'],
 [2,'rub','Where is the drive lost under load?',
 'Mainspring|The key winds the spring. Each click holds.',
 'Gears|With the guard lifted and the head isolated, the train runs evenly.',
 'Rotor coupling|The shaft spins, but the drive finger slips past the pin.'],
 [1,'miss','Why does the slip stay pale while the clock runs?',
 'Escapement|The beat behind the dial is steady. The hands keep time.',
 'Paper path|The strip advances on the wrong side of the ribbon.',
 'Pad|The platen leaves a square mark on a test scrap.']
]
export const probes=studies.map(row=>{
 if(!row)return null
 const [fault,mode,question,...parts]=row
 return {fault,mode,question,sites:parts.map(pair=>{const [label,reading]=pair.split('|');return {label,reading}})}
})
const travel=x=>Math.max(0,Math.min(1,x))
export function response(id,site,x,repaired=false){
 const {fault,mode}=probes[id], t=travel(x)
 const load=t*t*(3-2*t)
 if(site!==fault||repaired)return load
 if(mode==='lift')return load*(1-.75*travel((t-.48)*5.2))
 if(mode==='leak')return load*Math.exp(-t*t*3.5)
 if(mode==='drag')return Math.min(load,.57)+.04*travel((t-.84)*7)
 if(mode==='miss')return load-.53*travel((t-.44)*6)
 if(mode==='rub')return load-.09*(.5-.5*Math.cos(22*t))*travel((t-.3)*3)
 return load
}
export function testPart(s,i,travelAmount){
 const j=probes[s.id]
 if(!Number.isInteger(i)||!j?.sites[i]||s.parts.fixed||!s.parts.open||s.survey?.solved||s.done||!Number.isFinite(travelAmount)||travelAmount<.7)return false
 const trial=s.survey??={seen:[],excluded:[]}
 trial.selected=i;trial.rejected=trial.excluded.includes(i)
 if(!trial.seen.includes(i))trial.seen.push(i)
 return true
}
// A single trial has no control to compare it with. This rule holds even
// when the first point tested happens to be the source of the fault.
export function compared(s){
 const sites=probes[s.id]?.sites
 return new Set((s.survey?.seen||[]).filter(i=>Number.isInteger(i)&&sites?.[i])).size>=2
}
export function isolate(s,i,assisted=false){
 const trial=s.survey
 if(!trial||!s.parts.open||trial.selected!==i||!trial.seen.includes(i)||trial.solved||s.done||s.parts.fixed)return false
 if(!compared(s)&&!(assisted&&s.hint===3))return false
 if(i===probes[s.id].fault){trial.solved=true;s.hint=0;return true}
 if(!trial.excluded.includes(i))trial.excluded.push(i)
 trial.rejected=true
 return false
}
