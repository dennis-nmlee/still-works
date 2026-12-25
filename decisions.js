// Short, reversible bench trials. Each card sits between the player's own
// observations and the physical fit. Wrong trials change only the trial card.
// No import from the engine: job definitions can also use refineChoices below.
export const decisions=[null]
const trial=(id,required,evidence,question,pairs,right,notice,reason)=>{
 const options=pairs.map(p=>p[0]),results=pairs.map(p=>p[1])
 decisions[id]={required:required.split(' '),evidence,question,options,results,right,
  hints:[notice,reason,'Choose “'+options[right]+'”. '+results[right]]}
}

trial(1,'again probe',
 'On 0099 the last two wheels turned. The hundreds catch slipped.',
 'Which trial number will call on that catch again?',[
 ['0189','0190. Only the last two wheels move. The hundreds catch can stay still.'],
 ['0198','0199. Only the last wheel moves. The deep cuts are just lining up.'],
 ['0199','Both nines roll over. The hundred should change too.']
 ],2,'Watch the next wheel when the nines roll over.',
 'A nine has a deeper cut. The two wheels on the right must both show nine for the short catch to reach.')

trial(2,'trace button probe',
 'The straight seam follows the chalk. The template lifts at the far bend.',
 'Where would a little pressure keep the teeth together?',[
 ['Template rim','With the curve held down, the teeth stay in contact.'],
 ['Cloth clamp','The cloth lies flat. The metal pattern can still lift out of reach.'],
 ['Drive fork','The fork moves the gear. The curved slot still rises above it.']
 ],0,'Which part moves up when the stitch misses the chalk?',
 'The small gear turns freely. Watch the edge of the metal pattern where its curved row of teeth lifts.')

trial(3,'light slow trace probe',
 'A thin crescent remains after the snap. There are two separate light paths.',
 'Where should a white card catch light leaking onto film?',[
 ['In the hood','The hood shades the viewing screen. Light reaches it even with the shutter closed.'],
 ['At the film gate','Behind the lower lens the card catches a last sliver of light.'],
 ['At the mirror','The mirror belongs to the upper lens. It sees the scene for as long as the lamp is on.']
 ],1,'Which lens has the five shutter leaves?',
 'The upper lens sends light to a mirror and a screen. The lower one exposes the film at the back.')

trial(4,'extend probe',
 'The sac springs back. Air should escape only as the plunger reaches its stop.',
 'Pause the plunger where a leak would be easiest to feel.',[
 ['Halfway in','The vent is still shut. Air should be building up against the seal.'],
 ['Fully out','The plunger has yet to compress any air. There is no pressure to lose.'],
 ['At the stop','The vent opens here even on a sound pen. A puff at this point is normal.']
 ],0,'Where did the long hiss start?',
 'The air must squeeze the sac before the end vent opens. Stop after compression starts but before the vent opens.')

trial(5,'mark weight probe',
 'As the needle rises, the old loop must slip down its stem and open the latch.',
 'Where can you add tension to keep that loop down?',[
 ['Yarn guide','This tightens the new strand. The old loop still rises with the needle.'],
 ['Needle heel','The heel rides up the cam. Pressing it down would shorten the stroke.'],
 ['Hanging sock','The fabric takes the pull. The old loop slides below the hook.']
 ],2,'Follow the marked loop down to the last row.',
 'The old loop is part of the fabric already knitted. The yarn guide feeds the next strand.')

trial(6,'wood rock probe',
 'The wooden oval runs true. The arm moves out freely but is slow to come back.',
 'Where would a thin paper strip slip free of the shoe?',[
 ['Widening side','The rising wood pushes the shoe out. The paper stays pinched against it.'],
 ['Narrowing side','The wood falls away. The spring must pull the shoe in to follow it.'],
 ['Widest point','The wood has just pushed the shoe as far out as it goes. There is still contact.']
 ],1,'The gap appears when the arm has to follow the surface on its own.',
 'A larger radius pushes the arm out. As the radius shrinks, only the spring can bring the arm back.')

trial(7,'first space testfeed',
 'Two letters overlap. The first click of the handle is the space setting.',
 'Try the roller without raising another letter.',[
 ['Full squeeze','A third letter rises over the others. The die and the feed both took part.'],
 ['Turn the dial','A new letter lines up. The handle has yet to move the feed arm.'],
 ['Space, release','Only the feed is at work. The tip slips as the handle opens.']
 ],2,'A space uses the same amount of tape as a letter.',
 'The first part of a squeeze sets up the feed. A deeper squeeze also presses a character into the tape.')

trial(8,'spool straight clutch',
 'One grip travels with the feed. Its partner stays beside the guide.',
 'Which part must hold the wire as the moving grip resets?',[
 ['Spool rim','The spool can steady the supply, but the bent length beside the nose can still slip back.'],
 ['Fixed grip','The fixed jaw keeps the wire in place while the other jaw returns.'],
 ['Moving grip','If it holds on both trips, it takes the wire back with it.']
 ],1,'Think about what would happen if both grips moved back at once.',
 'The advancing grip must let go to take a fresh bite. Its partner has to stay in one place.')

trial(9,'nines fault probe',
 'The third lever should lift as the hundreds wheel goes from nine to zero.',
 'Choose a trial that crosses only that nine.',[
 ['0900 → 1000','The last two wheels stay on zero. Only the hundreds lever has to lift.'],
 ['0090 → 0100','The tens wheel passes zero. It lifts the second lever, one place too far right.'],
 ['0999 → 1000','All three nines turn over. A delay in either earlier lever could mask this one.']
 ],0,'Count the wheels from the right. Leave the first two on zero.',
 'Compare the two ends of each trial. Only one needs a nine in the third place with zeros to its right.')

trial(10,'mark crank probe',
 'The pencil line stays up. The holder could be slipping or standing still.',
 'Where should a second line go to tell the two apart?',[
 ['On the crank','The crank turns in both cases. It tells you nothing about the grip on the wood.'],
 ['On the sleeve','If both marks stay put, the drive never turned the sleeve.'],
 ['On the cutter','The cutter keeps moving even if its bent end misses every finger.']
 ],1,'One mark is already on the wood. Which part grips that wood?',
 'A slipping grip means the holder turns without the wood. Mark the holder beside the pencil line.')

trial(11,'trace shaft',
 'The shaft slides freely. Its drive pin circles the gear, pushing the slide out and back.',
 'From one end of the stroke, turn the pin to the other end.',[
 ['Half a turn','The pin reaches the opposite side of its circle. The slide should follow.'],
 ['A full turn','The pin has come all the way home. The spool would finish where it started.'],
 ['A quarter turn','The pin is midway between the two ends of its travel.']
 ],0,'Follow the pin itself rather than the handle.',
 'The farthest two points on a circle lie directly opposite each other. Start at one and travel to the other.')

trial(12,'coast drive probe',
 'One tip stays down after a tooth goes past. Under drive the other tip holds.',
 'Which movement tests the return spring on every tooth?',[
 ['Turn together','The teeth stay beside the same pawls. Neither spring has to return.'],
 ['Drive sprocket','A pawl locks to a tooth under load. It has no reason to lift and drop again.'],
 ['Coast shell','With the sprocket still, each passing slope presses a tip down and lets go.']
 ],2,'Listen for the gap that vanished under pedal load.',
 'The spring works when the shell runs ahead of the sprocket. Each click is a tip coming up again.')

trial(13,'hear track probe',
 'The steel tooth rings freely. The little fan slows as the thread pulls tight.',
 'What would reveal a pause in the drive outside the case?',[
 ['Note length','A tooth can keep ringing while the cylinder stands still. Its decay also changes with the case.'],
 ['Gaps between notes','The same gap grows longer when the thread catches. The cylinder is losing time.'],
 ['Note pitch','A tooth keeps its pitch when the cylinder slows. The next pin simply arrives later.']
 ],1,'Compare when each note starts on two turns of the same cylinder.',
 'The pins decide when to pluck. The steel and wood change the tone and how long each note rings.')

trial(14,'trial edge probe',
 'The right corner hangs. The 59 page also holds back the outgoing hour.',
 'Test just the minute flap, leaving the hour in place.',[
 ['12:58 → 12:59','Only the minute flap should fall. The hour stays on twelve.'],
 ['12:59 → 1:00','The 59 tab lets the hour fall too. Two different releases could be at fault.'],
 ['12:58 → 1:00','Two steps include the hour change. Try a single fall before the hour.']
 ],0,'Look for a single change that leaves the first number alone.',
 'When 59 falls, its tab releases the hour. Stop one step earlier to isolate the minute flap.')

trial(15,'tilt probe',
 'One reversed eyelet jams the rails. The rest of the row presses against it.',
 'Where should you hold the row to lift just the first ring?',[
 ['At the hopper','The rings already on the rails can still slide down behind the jam.'],
 ['At the dies','The dies are below the jam. The row can still push on the first ring.'],
 ['At ring two','The row stays on the rails and the leading ring is free to turn.']
 ],2,'The rings slide towards the dies under their own weight.',
 'Hold back the neighbour touching the jam. Every ring behind it will stay in line.')

trial(16,'return reverse probe',
 'The bit slips going in. The same bit grips when the selector is reversed.',
 'Which comparison isolates the two ratchets?',[
 ['Two screw sizes','A different slot changes how the bit grips. Keep the slot the same.'],
 ['Two bit tips','Changing tips tests the fit in the slot. It leaves the same pawl under load.'],
 ['Two directions','One push in each direction loads a different pawl against the same screw.']
 ],2,'Keep the bit, screw and length of push the same.',
 'The selector swaps which pawl takes the push. The working side shows how deep the other nose should sit.')

trial(17,'token empty probe',
 'The accepted token turns the wheel. A test ball sticks at the bend above the cup.',
 'Where can you start a ball to test the chute alone?',[
 ['In a pocket','The pocket still has to line up with the exit. An empty turn could have two causes.'],
 ['Below the wheel','The wheel is out of the test. The ball stops against the little tongue.'],
 ['Below the bend','The ball lands in the cup without passing the obstruction. Start a little higher.']
 ],1,'The ball must pass the bend without having to leave a pocket first.',
 'Start just after the wheel releases a ball, at the top of the chute.')

trial(18,'wind expire probe',
 'The latch lets go at expiry, but the flag rubs the plate and stays hidden.',
 'Check the spring without moving the pointer or helping the flag rise.',[
 ['Lift arm clear','With a little side clearance the flag rises on its own. The spring still works.'],
 ['Turn the cam','The follower climbs out of the gap and holds the flag back again.'],
 ['Push flag up','Your push supplies the lift. It can hide a weak spring.']
 ],0,'The flag needs to move upwards under its own power.',
 'Separate the rubbing faces without helping the flag rise. Leave the follower in the gap.')

trial(19,'run lock probe',
 'The shaft runs evenly. A cross-pin should carry the three arms round as one.',
 'For one pin revolution, how many arms should pass a mark?',[
 ['One','Only one arm has passed. The rotor has travelled a third of a turn.'],
 ['Three','All three pass once as the pin completes a turn. Any fewer would expose slip.'],
 ['Six','That would take two rotor turns. The pin drives the head directly.']
 ],1,'Follow the arms beneath the closed screen. They share one centre.',
 'One full turn brings every arm past the same point once. Count the three arms rather than the pin.')

trial(20,'proof probe ink transfer',
 'The fresh ribbon marks a scrap evenly. The edge of the slip was missing.',
 'Which trial isolates the paper path from a change of type?',[
 ['Two identical times','The same digits make a fixed reference. Any sideways shift comes from the strip.'],
 ['Two arrival times','The shape of the digits changes as well as the position of the paper.'],
 ['Two ink blots','The ribbon is dark now. Neither blot passes through the paper guides.']
 ],0,'Make two marks that should sit exactly one above the other.',
 'Hold the dial still for two trial strikes. Keep the same digits and advance only the strip.')

export function needsDecision(s){
 const d=decisions[s?.id]
 return !!(d && !s.done && s.survey?.solved && !s.survey.bypass && !s.decision?.solved &&
  s.parts?.open && s.parts.clean && !s.parts.fixed && d.required.every(k=>s.parts[k]))
}
export function chooseRepair(s,i){
 if(!needsDecision(s)||!Number.isInteger(i)||!decisions[s.id].options[i])return false
 const d=decisions[s.id],attempts=s.decision?.attempts||[]
 // A second tap on the same trial must never count as new work.
 if(s.decision?.selected===i)return false
 const solved=i===d.right
 s.decision={selected:i,solved,attempts:attempts.includes(i)?attempts.slice():[...attempts,i],feedback:d.results[i]}
 return solved||'miss'
}

// Refine the labels alongside the trial, preserving existing mechanical slot
// numbers, old saves, hint lookup and the outcome of a misplaced part.
export function refineChoices(jobs){
 const edit=(id,key,note,options,wrong,label)=>{
  const op=jobs[id].steps.find(o=>o.key===key)
  if(note)op.note=note
  if(options)op.options=options.split('|')
  if(wrong)op.wrong=wrong.split('|')
  if(label)op.label=label
 }
 edit(1,'fixed','The long finger drops at nine. Set the shorter tip so it can follow.','On the rim|In the notch')
 edit(1,'aligned','Each ticket stays with its owner. There is no matching stub to print.','One each|Two each')
 edit(2,'fixed','The curved end lifts as the gear goes round. Set the lip against the spring.','Under spring|Over spring')
 edit(2,'aligned','Match the opening you measured against the button on the first scrap.')
 edit(3,'fixed','On the way back, the fork must bring the pin along with it.','Outside fork|Inside fork')
 edit(3,'aligned','The near end of the ruler is sharp. The far end blurs when the rear corner rises.','Lower rear edge|Lower front edge',
  'The front edge already rests on its rail. The back corner still rocks.')
 edit(4,'fixed','The plunger should slide while the rubber ring stays put.','In the groove|On the lip')
 edit(4,'aligned','Ink must pass from the tube into the channel beneath the nib.','Slit away|Slit to feed')
 edit(5,'fixed','Set the tongue for the instant the yarn guide passes the hook.','Hook closed|Hook open')
 edit(5,'aligned','The two legs of this loop should run straight down into the same column.','At the thread|One slot ahead')
 edit(6,'fixed','The inner seat pulls inwards. The outer seat pushes out. Keep the shoe against the narrowing wood.')
 edit(6,'aligned','The light cut left a red patch. Move in just enough to lift a ribbon with no white flesh.',
  'Light cut|One stop in|Two stops in')
 edit(7,'fixed','One side of the tooth pushes back. The other lets the tip slide over it. Set the drive face.')
 edit(7,'aligned','The strip must stay flat as the roller draws it past the two guide lips.',
  'Lift right edge|Lower right edge','The high edge rides over the lip. A test letter starts to walk across the tape.','Guide the tape')
 edit(8,'fixed','The end must stay straight between the open grip and the forming block.',
  'Past front eye|Through front eye','The wire bows beside the forming block. Draw the end back as far as the front guide.')
 edit(8,'aligned','The near mark leaves a short end past the block. The first leg needs the same length as the second.',
  'Near mark|Far mark')
 edit(9,'fixed','The pin rises as the wheel crosses zero. The lever must rise with it.')
 edit(9,'aligned','The slip says to add one. Slide the final entry wheel under the column that counts single steps.')
 edit(10,'fixed','The arm passes the sleeve once per cut. Set its bent tip so it can catch the next finger.',
  'Over the tips|In the gap')
 edit(10,'aligned','The pencil still has to slide forwards. Let the sleeve take the wood with it as it turns.',
  'Just touching|Light spring load')
 edit(11,'fixed','One half turn pushes out, the next draws back. The pin has to meet two working faces.',
  'In the slot|By the outer wall')
 edit(11,'aligned','The wire sweeps the line round the spool. A small polished groove keeps it from looping.',
  'Over the wire|Round the guide')
 edit(12,'fixed','The good pawl rises as the slope goes past. Place the free spring end to match it.',
  'Under heel|Over nose')
 edit(12,'aligned','The axle end is your reference in second. Place the end of the rod against that line.',
  'One mark proud|Level with end')
 edit(13,'fixed','Take the loose end with tweezers. Keep the thread away from the next row of pins.',
  'Across the comb|Along the frame')
 edit(13,'aligned','The lever stops the movement by touching the rim. Set it for a full run.',
  'Leave a gap|Rest on rim')
 edit(14,'fixed','The page must hang for a minute, then slide off the guide as the drum steps.')
 edit(14,'aligned','In the old photo the hour still shows twelve while the 59 page is up.')
 edit(15,'fixed','One end can pass through the gap. Set the end that should bridge the rails.',
  'Wide flange|Narrow barrel')
 edit(15,'aligned','The lower tool sits left of the upper circle. Choose a move for the lower guide.',
  'Shift left|Shift right','The left wall folds first again. The lower mark has moved further from the upper one.')
 edit(16,'fixed','The working pawl rests nose down in a tooth. Match the direction of spring pressure.',
  'Lift from below|Press from above')
 edit(16,'aligned','Driving in takes a firm click. The switch has moved forwards but still has a little play.',
  'Push to click|Keep position',null,'Set the switch')
 edit(17,'fixed','The flap swings down from its top hinge and opens into the space below. Draw out the card.',
  'Toward the cup|Toward the wheel')
 edit(17,'aligned','The bridge between two pockets covers the opening. A half step moves a pocket over it.',
  'One whole step|One half step','Another bridge covers the chute. The pocket has gone past the opening.')
 edit(18,'fixed','The flag rubs the plate. Put the thin spacer where it will give the arm room to swing.',
  'Above arm|Against plate')
 edit(18,'aligned','The flag has risen, but the pointer still shows one division of time left.',
  'Back one tick|Keep position')
 edit(19,'fixed','The central post keeps the rotor level. A lug on the underside takes the turning force.',
  'Beside the pin|Above the pin')
 edit(19,'aligned','One tab holds the rim. The opposite edge lifts when the fixture tests it.',
  'Tighten first tab|Catch second tab')
 edit(20,'fixed','The pad moves towards the inked face of the ribbon. Choose the path for the strip.',
  'Behind the pad|On pad face')
 edit(20,'aligned','A divider is visible in the slot. Position one empty chamber for the first ring.',
  'Next click|Halfway back')
 return jobs
}
