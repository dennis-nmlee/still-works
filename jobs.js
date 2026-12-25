import {refineChoices} from "./decisions.js?v=12"
// A card describes visible actions, their mechanical properties and branch outcomes.
export const jobs=[null]
function job(id,name,owner,reply,sample,part,clue,relation,sounds,steps){
  jobs[id]={id,name,owner,reply,sample,part,clue,relation,sounds:sounds.split('|'),steps:steps.trim().split('\n').map((row,index)=>{
    let [spec,label,note,list,right,wrong,success]=row.trim().split('|'),[key,kind,photo]=spec.split(' ')
    const parallel=key[0]==='+'
    if(parallel) key=key.slice(1)
    return {index,key,parallel,kind,photo:+photo,label,note,options:list?.split('/'),right:right?+right:0,wrong:wrong?.split('/'),success}
  })}
}
job(1,'Numbering stamp','It always goes wrong here.','I can finish the raffle books tonight.','Raffle ticket','Carry pawl','Watch the next wheel when the nines roll over.','The left catch should fall into the deep notch beside the nine. Watch the gap on the return stroke.','Wood creaks, then the pad lands|A missing click after the nines|Three wheels step together',`
failure press 0|Press the stamp|The last ticket reads 0099. What comes next?
again press 1|Try another print|0000. The two nines turned, but the next wheel stayed still.
open lift 3|Inspect the catches|0001. Bring the catches into the light to see the row of teeth.
+clean brush 5|Brush the digits|Sweep the old ink out of the narrow grooves.
+probe turn 4|Rock the handle|The long finger finds a deep notch at nine. Watch the shorter fingers on its left.
fixed fit 7|Seat the catch|At nine the gap is deep. Where should the small tip rest?|On the rim/In the notch|1|The tip rides above the tooth. The hundreds wheel stays still.|The catch drops as far as its neighbour.
verify turn 4|Rock across nine|Try the return stroke without touching the paper.
aligned dial 6|Set the selector|The raffle needs a new number on every ticket.|One each/Two each|0|The first pair are both 0098. The selector is holding the wheels for a second impression.|The repeat lever clears on every stroke.
close fit 8|Close the base|The pawl stays in its notch under the guide.
preset dial 9|Set 0098|Turn the wheels back to the start of the test strip.
print0 press 0|Print 0098|Start a fresh strip. Watch the number as the handle comes back.
print1 press 0|Print 0099|Both nines should pull the next wheel over on release.
print2 press 0|Print 0100|Check that the hundreds wheel has advanced.
print3 press 0|Print 0101|Advance the units wheel once more.
finish press 0|Print 0102|One last impression to check all five numbers.
`)

job(4,'Pneumatic pen','I run out of ink halfway down a shopping list.','That should get me as far as the bakery.','Ink study','Barrel','Listen for a long hiss as the plunger goes in.','The rear ring traps air around the sac. Only at the end of the stroke should you hear a brief puff.','Air escapes around the barrel|A brief puff at full travel|The nib hums on the paper',`
dry write 0|Try a line|The line fades before the nib reaches the margin.
extend turn 2|Turn the end cap|Stop at the click. A hair-thin tube comes out beneath the nib.
open lift 3|Lift the barrel|The rubber ink sac sits inside a slotted metal shield.
+probe press 4|Test the sac|A squeeze makes it rebound. The leak is farther back.
+clean cloth 5|Wipe the groove|A fibre caught under the rear seal leaves a path for air.
fixed fit 7|Seat the seal|The rubber ring must hold air as the plunger slides.|In the groove/On the lip|0|The lip pinches one edge. A thin hiss continues all the way down.|The ring sits flat in its groove.
verify press 4|Test the air seal|Block the vent on the test jig and push gently.
aligned slide 6|Centre the tube|The slit belongs under the feed channel.|Slit down/Slit to feed|1|The tube slides, but the nib gets no ink. Rotate the slit towards the feed.|The tube lines up with the feed.
close fit 8|Refit the barrel|Slide the shield home, leaving the tube extended.
draw slide 9|Pull out the plunger|Keep the tube above the bottle as you pull.
style dial 6|Choose an ink|The colour will stay on the page.|Indigo/Claret/Pine
dip slide 6|Dip just the tube|Lower the thin tip below the surface.
fill press 8|Push to the stop|Listen for the vent. Leave the tube in the ink as the sac springs back and fills.
retract turn 10|Retract the tube|Lift the nib clear and turn the end cap snugly home.
rough write 9|Try laid paper|Feel the fine ridges under the nib.
finish write 11|Draw a long line|On smooth paper, draw from one margin to the other.
`)
job(5,'Circular sock knitter','The same little ladder runs down every left sock.','Two matching socks. It’s been a while.','Striped cuff','Latch needle','Does the gap in the clicks follow the yarn or stay in one slot?','The needle rises through the old loop. Its tiny hinged tongue must open before it catches new yarn.','One silent slot|A latch ticks against the hook|Wool slides over the rim',`
fault turn 0|Turn the crank|A loose loop hangs just below the rim.
mark look 1|Mark the gap|Place a thread beside the dropped column.
probe turn 2|Follow one lap|The same slot stays quiet when the carrier comes round.
weight fit 3|Support the fabric|A weight holds the other loops down while you work.
open lift 4|Lift the needle|Keep the old loop on a hook while the needle is out.
clean brush 5|Brush the hinge|Sweep a twist of wool out from under the tongue.
fixed fit 7|Set the latch|The hook needs room to take the next strand.|Closed/Open|1|The strand skims over the closed tongue. Lift the latch again.|The tongue swings clear of the hook.
verify turn 4|Swing the tongue|Watch the latch close across the hook, then swing clear again.
ladder thread 6|Rebuild the loop|Pull the loose bar through the last sound stitch.
aligned thread 7|Return the loop|Follow the marked column up to the rim.|Marked slot/Next slot|0|The two strands cross. Lift this loop one slot back.|The strand hangs straight down.
close fit 8|Lower the needle|Slide it back until its heel meets the cam.
style dial 9|Pick a stripe|Choose a wool for the next row.|Rust/Fir/Denim
feed thread 9|Lay in the yarn|Run the yarn under the guide and across the open hooks.
row turn 10|Knit the first row|Feel each needle climb the cam and slip through its old loop.
finish turn 11|Knit a clean band|Watch the marked column pass the yarn guide again.
`)
job(2,'Buttonholer','The top button keeps slipping out of my work shirt.','That held all the way home on the bike.','Buttonhole sample','Template cover','Follow the chalk line around the far end. Where does the seam wander?','The pinion walks around a toothed slot. A tilted template lifts the teeth away on just one bend.','Needle through cotton|A hitch in the linkage|The template settles flat',`
sample turn 0|Sew a trial loop|Follow the white chalk around the buttonhole on this scrap.
trace look 1|Trace the seam|The first side stays straight. The needle misses the chalk at the far end.
button fit 2|Lay down the button|Allow a little room for its thickness. The chalk opening is 16 mm long.
open lift 3|Lift the cover|The metal pattern inside sets the path of the cloth.
+clean brush 5|Brush the slot|Take the lint out from under the curved lip.
+probe turn 4|Turn the handwheel|Watch the pinion at the bend. The cloth should move only when the needle is clear.
fixed fit 7|Seat the template|The far end lifts as the teeth turn. Where should the lip sit?|Under the spring/Above the spring|0|The spring pushes the template up. The last stitches step out again.|The spring holds the curve level with the pinion.
follow turn 8|Trace one circuit|The cloth clamp moves around the needle. The pinion stays in the slot.
aligned fit 6|Choose the length|Try the button against each pattern. Match the 16 mm chalk opening.|21 mm/16 mm|1|The seam is straight but the button slides through without turning. The opening is too long.|There is just enough room to tip the button through.
close fit 8|Refit the cover|Keep the lip under its spring as the plate settles.
cloth slide 9|Clamp fresh cotton|Line up the beginning of the chalk mark under the needle.
sew turn 10|Sew the full loop|Take the curve at your own pace. Let the clamp carry the cloth back.
slit cut 11|Open the slit|Run the guarded cutter between the two stitched rows.
finish thread 11|Pass the button|Tip it through the slit and pull gently against the closed seam.
`)
job(3,'Twin-lens camera','Leave the dent by the finder, please. That’s how I know it’s Dad’s.','There’s the dent. And I can see the grain on the table again.','Square print','Shutter trim','Look through the lower lens after the shutter sounds. Is the light gone?','One leaf trails the others. Its return lever must reach the stop before you check the separate viewing screen.','The hood unfolds|A scrape after the snap|The leaves close together',`
light press 0|Release the shutter|The shutter is cocked. A lamp behind the empty camera makes any gap easy to see.
slow test 1|Watch in slow motion|A thin crescent stays bright long after the first snap.
trace look 2|Find the last leaf|Follow its small pin to the lever beside the lower lens.
open lift 3|Lift the trim ring|The lower lens takes the photograph. Leave the dented finder alone.
+clean brush 5|Clear the pivot|Lift the loose grit beside the pin. Keep the shutter leaves dry.
+probe slide 4|Move the arm|See where the pin sits when the other leaves have closed.
fixed fit 7|Engage the return|The fork needs to pull the pin both ways. Where does the pin belong?|Beside the fork/Between the tips|1|The arm opens the leaf but slips past it on return. The crescent remains.|Both tips travel with the pin. The last leaf closes.
verify snap 8|Fire against the lamp|Check the opening and the instant the light disappears.
close fit 8|Replace the trim|Leave the finder hood free to unfold.
hood lift 10|Unfold the hood|The upper lens projects an image onto a separate screen.
target dial 9|Focus on the ruler|At the marked distance the fine lines still look soft.
aligned fit 6|Seat the screen|One corner is proud of the frame. Check both support rails.|Both rails/Front rail only|0|The rear edge rocks. One end of the ruler stays blurred.|The screen rests level and both ends of the ruler look sharp.
focus dial 9|Refine the focus|Turn the knob until the fine divisions separate.
style look 10|Frame a still life|Choose a subject for the square print.|Pears/Spools/Tools
finish press 11|Take the photograph|Listen for the clean closing snap. Keep the print with its white border.
`)
job(6,'Apple peeler','We make six pies on market mornings. I’m tired of trimming every apple twice.','One long peel. My grandson has already claimed it.','Apple spiral','Pivot cap','Does the bare strip follow the fruit, or does it stay beside the same stiff arm?','The fork turns the fruit. The spring lets the arm follow its curve. Try the round wooden test piece with the edge covered.','Crank teeth roll|The arm sticks at the shoulder|Peel falls onto wood',`
turn turn 0|Turn the crank|Look for the line of red skin left near one shoulder.
lift lift 1|Lift off the apple|Close the edge guard and check the mark left by the fork.
wood fit 2|Fit the wooden oval|Seat the centre mark on the fork to rule out a crooked apple.
rock turn 1|Turn the test piece|The fork runs true. The little arm hangs back as the oval narrows.
open lift 3|Lift the pivot cap|The arm follows the fruit on a spring. The test edge stays covered.
+clean cloth 5|Wipe the pivot|Use the damp cloth to lift the dried juice around the hinge.
+probe slide 4|Check the spring|The long end has slipped off its seat. Look for a worn notch.
fixed fit 7|Set the spring|Which seat draws the arm towards the test piece?|Outer peg/Inner notch|1|The arm returns away from the fruit. There is daylight between wood and guide.|The guide stays against the wood as the shoulder passes.
close fit 8|Refit the cap|The spring should keep the shoe against the wood as the curve falls away.
centre fit 9|Centre a fresh apple|Replace the oval with an apple. Put the stem and blossom on the fork axis.
aligned dial 6|Set cutting depth|Try a strip at the shoulder. Look for colour on the peel and very little flesh.|Shallow/Middle/Deep|1|A patch of skin survives at the shoulder. Use a fresh apple and move in one stop./The ribbon has a thick white back. Try one stop shallower on fresh fruit.|A thin red shaving curls away from the pale flesh.
style look 10|Choose an apple|Take a fresh one for the album spiral.|Red/Green
feed fit 10|Engage the carriage|The screw will carry the arm along the fruit with each turn.
finish turn 11|Peel one spiral|Crank from end to end. Watch the ribbon settle on the wood.
`)
job(7,'Label maker','I keep opening the wrong drawer for the spare keys.','I can read that from the doorway. Keep a strip for your own drawer.','Cabinet label','Tape cover','Try a short squeeze between two letters. Does the tape move when the handle opens?','The squeeze raises a letter. On return the small catch must move the feed roller one tooth. Both tape edges need support.','Alphabet wheel detents|A heavy plastic squeeze|The cutter snips',`
wheel dial 0|Select K|Bring the letter round to the little index line.
first press 1|Emboss twice|Two raised letters crowd the same spot. Check the gap between them.
space press 2|Try a half squeeze|Stop at the first click for a space. The tape barely moves on release.
open lift 3|Lift the tape cover|Find the rubber roller just ahead of the cartridge.
+clean cloth 5|Wipe the roller|Turn the rubber against the cloth to lift the waxy streak.
+testfeed turn 4|Rock the feeder|Watch the tip of the small arm pass over the teeth.
fixed fit 7|Place the feed pawl|The roller must turn as the handle opens. Which face will the tip push?|Flat face/Sloping face|0|The tip climbs the slope on release. Both K marks sit in the same place.|The tip pushes one tooth and returns over the slope.
thread thread 8|Start the tape|Set the cartridge opening down. Guide the end into the slot.
aligned thread 6|Route both edges|The strip must run square between the roller and the letter wheel.|Over one lip/Inside both lips|1|The letters are raised but the strip walks sideways. Draw it back to the lips.|Both edges stay level as the strip feeds.
close fit 8|Snap the cover shut|Leave the leading edge just beyond the cutter.
check press 9|Space two marks|Try two letters on the scrap end. Check the equal gap and straight edges.
trim cut 10|Trim the test strip|Use the separate cutter to leave a clean end.
style dial 10|Name your drawer|Choose a short label for the wooden cabinet.|TOOLS/KEYS/Custom
emboss press 10|Emboss the name|Let the handle open between letters to advance one space.
finish cut 11|Cut the label|Snip the end and press the strip onto the drawer front.
`)
job(8,'Wire stapler','The choir needs these three pages to stay together when we turn them.','We got through the last verse without losing a page.','Three-sheet join','Feed cover','Two holes, no staple. Can you follow one length of wire from the spool to the nose?','The clutch opens the grip for threading. The wire needs both guides. Measure the free end against the forming block.','The little spool turns|A short wire snip|Two ends fold under',`
press press 0|Press a scrap|Turn the sheet over. Two punctures show where a staple should have been.
open lift 3|Lift the feed cover|This machine makes each staple from a spool of wire.
spool turn 1|Roll the spool|The wire is still there. Its end stops short of the front guide.
+clean brush 5|Brush the guides|Sweep paper dust out of the two small holes.
+straight slide 2|Straighten the end|Ease the kink out against the smooth block beside the spool.
clutch slide 4|Hold the clutch open|The little lever lifts the grip while the wire goes in.
fixed thread 7|Thread the wire|Follow the straight path between the spool and the forming block.|First guide only/Both guides|1|The end bows beside the nose. Pull it back and catch the second opening.|The wire reaches the nose in a straight line.
grip snap 8|Release the clutch|Try a light pull. One grip prevents rollback. The other feeds wire as the handle rises.
aligned slide 6|Set the feed length|Centre the wire across the forming block. Compare the two ends.|Short/To the far mark|1|The near leg folds but the far leg barely reaches the sheet. Pull the wire back one feed.|The same length projects past each side.
form press 4|Watch a staple form|Follow the legs round the block. On the way up, watch the spool pay out the next length.
close fit 8|Replace the cover|Keep the wire inside its guides.
stack paper 10|Square three pages|Tap the edges together and slide one corner under the nose.
fasten press 10|Staple the corner|Press through the stack and let the handle rise.
finish paper 11|Turn the pages over|Run across both folded ends. They should lie flat and feel even.
`)
job(9,'Pinwheel calculator','I’m checking the old shop books. It loses a thousand at a time.','The December column finally agrees with the ledger.','Adding slip','Register cover','On the slip, 7 plus 2 works. What changes when three nines turn together?','A wheel passing zero raises a small lever. The carry rotor reads it and moves the next wheel one place. Check the column marks too.','Keys sink into the frame|A gap in the carry clicks|The reset sweeps back',`
small press 0|Set up 7 plus 2|One forward turn puts 7 in the total. Clear only the entry, then key in 2.
sum turn 1|Add the 2|Crank forward again. Will any wheel have to pass zero to reach 9?
reset dial 2|Clear the result|Sweep the reset lever until the whole row shows zero.
nines press 1|Load 999 plus 1|Transfer 999, clear the entry and set 1. Watch the wheel left of the three nines.
fault turn 2|Turn through zero|The nines roll over. Does the thousands wheel move?
open lift 3|Lift the register cover|Follow the row of narrow carry levers behind the number wheels.
+clean brush 5|Clear the sticky slot|Lift the dry residue beside the third lever.
+probe slide 4|Compare the levers|Trace the end of the neighbouring lever to its little lifting pin.
fixed fit 7|Seat the lever|As the wheel passes zero, its pin must lift the lever.|Above the pin/Below the pin|0|The pin slides over the lever. The next wheel gets no signal.|The third lever now rises with its neighbours.
verify turn 8|Turn the carry rotor|Follow the lifted lever as the next wheel moves one digit.
aligned slide 6|Align the carriage|The final 1 on the slip belongs in the units column.|Tens mark/Units mark|1|The 1 now adds ten. The slip would read 1009. Move the carriage one place.|The last pinwheel lines up with the units window.
close fit 8|Close the register|Keep the column marks lined up.
clear dial 9|Check the reset|One sweep should bring every window back to zero.
load press 10|Enter the second line|Wind 999 into the total, clear the entry and key in 1 at the units mark.
finish turn 11|Crank to 1000|Watch the carry travel from right to left. Match the four digits on the slip.
`)
job(10,'Pencil sharpener','I need a fine point for the veins on these leaf drawings.','I got six leaves out of that one point.','Shaded leaf','Cutter shield','Watch the pencil mark beside the rotating sleeve. Do they turn together?','The bent end of each cutter arm nudges a finger on the sleeve. The spring grip must carry the pencil with it.','Cedar seats in the sleeve|A skipping cutter arm|Shavings settle in the drawer',`
point look 0|Roll the pencil|One face of the point is still flat.
mark write 1|Add a witness line|Draw a short line along the wood where it enters the sleeve.
crank turn 2|Crank slowly|The cutter turns. The mark on the pencil stays still.
open lift 3|Lift the shield|The bench locks the cutting edge. Follow the small bent end of an arm.
+clean brush 5|Brush the fingers|Clear chips from the little projections around the sleeve.
+probe slide 4|Check the arm|Move the guarded arm through its path. It just misses the next finger.
fixed fit 7|Set the turning arm|The bent tip should nudge one finger between cuts. Where should it travel?|Outside the fingers/Between the fingers|1|The arm passes the sleeve without turning it. The flat face remains.|The sleeve moves forward one step between cuts.
centre fit 8|Centre the holder|Line up the sleeve with the round guide at the far end.
aligned dial 6|Set the grip|Turn the sleeve against the pencil line. Both should move together.|Light contact/Spring contact|1|The sleeve advances but the wood slips inside it. The line stays still.|The line turns with the sleeve and the wood can still feed forward.
close fit 8|Replace the shield|The cutter stays enclosed as the bench unlocks the crank.
seat fit 9|Seat the pencil|Slide it in until the tip just touches the guide.
sharpen turn 10|Sharpen the point|Follow the line through a complete turn. Watch for an even cone.
finish write 11|Shade a leaf|Use the side for soft shade and the point for the fine veins.
`)
job(11,'Fishing reel','Could you sort the hump in the line before Saturday’s canal trip?','The line came off clean on the first cast.','Even winding','Side plate','One part goes round and another goes back and forth. Which one stops short?','A pin on the turning gear runs in a slot on the slide. The slide moves the spool while the bail wraps the line.','The bail snaps over|A rough gear hum|Line whispers over the guide',`
wind turn 0|Wind a few turns|Look at the ridge building against one end of the spool.
bail snap 1|Flip the bail open|Ease off the line so you can watch the spool without adding another layer.
open lift 3|Lift the side plate|The handle drives both the rotating bail and a sliding link.
trace turn 4|Follow the crank pin|The gear turns all the way round. Its pin runs past the edge of the slide.
+clean cloth 5|Wipe the slide|Draw the dark residue out of the slot without polishing the brass.
+shaft slide 2|Move the shaft|Slide the spool from end to end to check for a separate obstruction.
fixed fit 7|Engage the pin|The gear pin must push the slide in both directions.|Inside the slot/Along the edge|0|The pin nudges the slide once and escapes on the way back. The spool stalls.|The pin pushes one wall of the slot going out and the other coming back.
verify turn 8|Compare both motions|Turn the handle until the spool reaches each end of its travel.
close fit 8|Refit the side plate|Check that the shaft can still move freely.
unwind thread 9|Lift the loose line|Unwind the high ridge down to a level layer.
aligned thread 6|Route the line|Which path keeps the line in the polished groove?|Over the bail wire/In the guide|1|A loose loop hangs beside the guide. Lift the line off the wire and try again.|A gentle pull draws the line along the guide without leaving a loop.
snap snap 10|Close the bail|Keep light tension on the line as the wire snaps over.
finish turn 11|Wind a fresh layer|Carry the line to both rims and back. Check the spool from the side.
`)
job(12,'Three-speed hub','On the downhill stretch past the mill, I hear a gap in the ticking.','That’s the sound I remember on the ride home.','Three wheel marks','Hub shell','Let the outer shell run ahead of the sprocket. Can you find the pawl that stays down?','Each small catch has a spring under its heel. Compare the two as they cross a tooth. Set the indicator in second gear.','Bearings roll|A gap in the freewheel ticks|The clutch takes up drive',`
coast turn 0|Coast the wheel|Hold the sprocket still and send the rim forward. Listen for the gap.
drive turn 1|Drive the sprocket|Under pedal load the hub still turns. The missing tick is clearer while coasting.
stand fit 2|Clamp the axle|The bench stand holds the axle still while the shell turns.
open slide 3|Slide off the shell|Leave the gear train on the stand. Find the two little hinged catches.
+clean brush 5|Brush the pockets|Lift dry grit from the recess beneath each pawl.
+probe press 4|Compare the pawls|Press each heel gently. Only one tip rises again.
fixed fit 7|Seat the short spring|Copy the working pawl. Which side of the heel takes the free end?|Under the heel/Across the tip|0|The spring holds the tip down. It misses the next tooth when the shell overruns.|The tip springs up to the same height as its partner.
verify turn 8|Turn the test ring|Both tips should ride the slopes and stop against the steep faces.
close slide 8|Slide the shell home|Guide the pawls under the ring as the shell returns to the stand.
second dial 9|Select second gear|The middle gear is the reference for setting the pull chain.
aligned slide 6|Set the indicator|Compare the rod end with the end of the axle in second gear.|One mark out/Flush with axle|1|The clutch sits between positions and the input turns before the shell catches.|The rod and axle meet at the same line. Drive takes up cleanly.
free turn 10|Coast again|Check the freewheel rhythm over a full turn.
low turn 9|Drive in first|Turn the input once. The shell should travel three quarters of a turn, 270°.
middle turn 9|Drive in second|Give the same input. The shell should return to its mark at 360°.
finish turn 11|Drive in third|One input turn takes the mark a full turn and another third, 480°.
`)
job(13,'Cylinder music box','It catches every time the little brass pin reaches the long tooth.','The last note carries right across the room.','Pin pattern','Wooden case','Follow the same pin for a turn. Does the little fan slow down at the same place?','The cylinder plucks the comb. The fast governor steadies the speed. A loose fibre or a dragging stop can slow both.','The winding key clicks|The governor whirs|Steel plucks ring through wood',`
wind wind 0|Wind the key|Give the spring enough travel for three short runs.
hear pluck 1|Listen to one turn|A note arrives late each time the same pin reaches the comb.
track look 2|Trace the pin|The pin clears its tooth. The small spinning governor slows at the same time.
open lift 3|Lift away the case|The movement stays on its padded stand with the spring secured.
+clean brush 5|Dust the frame|Sweep loose fibres away from the comb without bending the pins.
+probe look 4|Find the snag|A thread from the lining runs into the narrow gap beside the drum.
fixed fit 7|Free the thread|Use the tweezers on the loose end. Which way takes it clear of the pins?|Towards the comb/Out to the frame|1|The loose end catches the next pin. Pick it up from the rim again.|The fibre lifts clear. The pin passes without slowing.
test pluck 8|Play on the stand|The long pause has gone. A soft rub remains beside the spinning governor.
aligned slide 6|Set the stop lever|In the playing position the governor needs room to spin.|Clear of fan/Touching rim|0|The rim brushes the stop once each turn. A faint scrape follows every note.|A narrow gap stays open for the full turn.
bare pluck 9|Listen out of case|Hear the separate steel notes with the frame resting on felt.
close fit 8|Set it back in wood|Seat the frame flat against the sounding board.
rewind wind 10|Wind for one run|Use the same short wind for a fair comparison.
finish pluck 11|Play through the case|Listen for the even spacing and the longer decay after the last pin.
`)
job(14,'Flip clock','I keep looking up from my crossword and seeing half a number.','I watched it turn one o’clock without giving it a tap.','Minute sequence','Clear window','Look along the top of the minute pages. Which corner stays under the retainer?','A lip holds the next flap until the drum turns. The extra tab on 59 also keeps the hour page up until 00.','The bench motor hums|The minute flap catches|Two dry falls at the hour',`
trial turn 0|Advance from 12:58|The bench drive takes the place of mains power. One minute flap stops halfway.
edge look 2|Sight along the edge|Compare both corners. The right one stays under the lip.
open lift 3|Lift the front window|Keep the flap stack together on its spindle.
+clean brush 5|Clear the lip|Brush dust from behind the thin retaining edge.
+probe slide 4|Rock the flap|The corner catches on the wrong side of the guide as the drum turns.
fixed fit 7|Guide the flap|Follow its neighbour. Which path lets the corner fall when the drum moves?|Behind the lip/Under the tip|1|The corner remains trapped behind the lip. Half a digit still shows.|The flap hangs under the tip and falls clear on the next step.
check turn 8|Try the hour change|The minute drops cleanly, but the hour appears a minute early.
reference look 6|Match the old photo|At 12:59 the extra tab still holds the 12 page. The next step releases it.
aligned dial 6|Index the hour drum|Choose when the outgoing hour should fall.|At 00/At 59|0|The photo shows 12:59. The drum is already showing 1:59. Move it back one stop.|The tab on 59 holds the hour until the minute page falls.
close fit 8|Fit the window|Keep the clear panel away from the falling corners.
preset dial 9|Return to 12:58|Use the bench dial to start just before the hour.
minute turn 10|Advance to 12:59|Only the minute flap should fall.
hour turn 10|Roll over to 1:00|Watch 59 release the old hour page. Listen for the two falls.
finish turn 11|Advance to 1:01|The new hour should stay put while the minute advances again.
`)
job(15,'Eyelet press','I need a cord hole in each price tag for the pottery stall.','They’re all hanging up, even the little cups.','Threaded tag','Feed plate','Tilt the hopper. Does the first ring lie the same way up as the next one?','The wide flange rides on the two rails. The narrow barrel hangs in the slot. Both dies must meet in the centre.','Brass rattles in the hopper|One eyelet slides down|The dies close with a crunch',`
press press 0|Try a scrap tag|The lever comes down but the hole has no brass rim.
tilt slide 1|Tilt the hopper|A row of rings shifts together and stops at the mouth of the track.
open lift 3|Lift the feed plate|Leave the row on the rails so you can compare the first two rings.
+clean brush 5|Clear the guide|Brush the little paper circles out from under the track.
+probe look 4|Compare the rims|The leading ring is upside down. Look at the slot below it.
fixed fit 7|Turn the eyelet|The narrow part fits through the slot. What rides on the rails?|Wide flange/Narrow barrel|0|The wide rim wedges in the slot. Lift that one ring and turn it over.|The flange rests on both rails. The barrel hangs freely below.
feed slide 8|Feed one ring|Let it run down the guide until the stop catches its rim.
close fit 8|Refit the plate|The next ring stays in the hopper while the first one is ready.
scrap press 9|Press the scrap|The brass folds into a crescent on one side. Compare the die marks.
aligned slide 6|Centre the guide|The two circular marks should share one centre. Keep the hopper loaded.|One notch left/Circles together|1|The left wall folds first and the right edge stays sharp. Slide the guide across.|A fresh trial gives a ring of even width.
style look 10|Choose a cord|Pick a thread for the album tag.|Gold/Blue
tag paper 10|Position the tag|Slide the pencil dot under the centre of the upper die.
set press 10|Set the eyelet|One full stroke feeds, punches and rolls the brass edge.
finish thread 11|Thread the cord|Draw the cord through and back. It should slide without catching.
`)
job(16,'Spiral screwdriver','The last screw on every drawer sticks up just enough to catch a sleeve.','The sleeves are safe. I’ve done the whole chest.','Brass screw test','Ratchet sleeve','Watch the slot in the screw. Does it turn for the whole push?','Two pawls select opposite spirals. Compare which one drops into its ratchet as the direction switch moves.','A long spiral zip|A short spring return|The selector clicks into place',`
push press 0|Make a slow push|The shaft slides but the slot in the screw stops turning.
return slide 1|Follow the return|Let the spring bring the handle back. The bit should hold its place.
reverse dial 2|Try reverse|Compare how firmly the switch settles at the two ends.
open lift 3|Lift the ratchet sleeve|The stand holds the return spring. Look for the pair of small pawls.
+clean cloth 5|Wipe the helical track|Follow the spiral out towards the chuck. Lift the old dark grease.
+probe slide 4|Rock the selector|The reverse pawl drops cleanly. The forward pawl barely reaches a tooth.
fixed fit 7|Seat the pawl|Copy the opposite side. Where must the spring bear to keep the nose down?|Under the nose/On the back|1|The spring lifts the nose clear. The handle runs ahead of the bit again.|The nose drops into a tooth and holds under a slow push.
verify turn 8|Check both ratchets|Change direction on the stand. One pawl holds as the other lifts.
close fit 8|Replace the sleeve|Line up the slot with the switch before releasing the stand.
aligned dial 6|Select forward|Find the positive end stop for driving a right-hand screw.|Forward stop/Short of stop|0|The switch floats between positions. Take the load off and move it the last fraction.|The switch clicks home. The chuck turns clockwise on a push.
seat fit 9|Fit the slot|Set the bit square in the brass screw on the hardwood block.
drive press 10|Drive until flush|Stop when a fingertip can pass over the head without a step.
draw dial 9|Switch to reverse|Let the shaft extend before changing direction.
back press 10|Back out the screw|Watch the brass head rise along the thread until it clears the wood.
again dial 9|Return to forward|Rest the tip of the screw in its original hole.
finish press 11|Seat it again|Follow the head down until the brass sits level with the grain.
`)
job(17,'Gumball machine','The barbershop opens Saturday. Nobody’s getting a sweet after their haircut.','First customer picked the red chair and got a sweet.','Gumball colour card','Wheel cover','Can you feel the weight of the wheel behind the handle with each token?','The right coin lets the crank drive the wheel. A pocket carries one ball to the chute. Check where the pocket stops.','Token rings against metal|Candy shifts in the globe|One hollow bounce',`
small slide 0|Try the small token|The small token falls straight through. The handle turns freely without driving the wheel.
token fit 1|Insert the right token|Use the sample marked for this slot. Listen for the coin inside.
empty turn 2|Turn the handle|The crank reaches its stop. The cup stays empty.
open lift 3|Lift the wheel cover|The bench holds the sweets above the wheel. Look along the chute.
+clean brush 5|Clear the chute|Sweep the sugar crumbs out of the lower bend.
+probe look 4|Trace one pocket|A little strip of card is caught behind the tongue of the chute.
fixed slide 7|Free the card|The tongue opens towards the cup. Which way will the strip come free?|Towards the cup/Back to the wheel|0|The strip folds against the tongue and blocks the bend again. Take its lower edge.|The strip comes out whole. The tongue falls open.
drop test 8|Try the empty wheel|The chute is clear but the pocket stops before it reaches the opening.
aligned dial 6|Index the pocket|Match the mark on the wheel to the centre of the chute.|Between pockets/On the mark|1|The bridge between pockets covers the chute. Move the wheel to the next stop.|The pocket sits directly over the opening at the end of the turn.
close fit 8|Refit the cover|The brush above the pocket keeps a second ball from following.
style look 9|Load a test ball|Choose a colour to track from the globe to the cup.|Red/Gold/Green
load fit 10|Insert one token|The cup is empty. Use one correct token for the count.
finish turn 11|Vend one gumball|Turn to the stop. Listen for a single bounce and check the cup.
`)
job(18,'Parking meter','We use this for chess at the café. Nobody trusts the little red flag.','It settled a very long argument about whose turn it was.','Expiry rubbing','Dial bezel','Watch the flag when the pointer reaches zero. Which one keeps moving?','At zero a gap in the timing wheel frees the little arm that follows its rim. A spring lifts the flag. Compare the pivot and the pointer.','A coin descends|The winding ratchet clicks|A small flag flicks up',`
coin slide 0|Drop in a test coin|Follow the coin to the lever behind the crank.
wind wind 1|Wind to the stop|Turn fully and let the crank return. Only then does the pointer swing up the scale.
expire turn 2|Advance to expiry|Use the bench drive to run down the time. The pointer stops but the flag stays hidden.
open lift 3|Lift the dial bezel|The spring drive stays enclosed. Find the flag arm just behind the scale.
+clean brush 5|Clean the pivot|Lift the grit from around the brass pin.
+probe slide 4|Follow the cam|The follower reaches the gap in the wheel. The flag still rubs the plate.
fixed fit 7|Seat the pivot washer|The flag needs a small gap from the plate. Where should the spacer go?|Outside the arm/Between arm and plate|1|The arm still rubs the plate as the follower drops. Lift the washer back off.|The spring lifts the flag as the follower drops.
verify snap 8|Release the flag|Compare the flick with the pointer tip. The tip is still above the zero line.
aligned dial 6|Set the pointer|The timer is at its end stop. Match the pointer to the engraved scale.|Zero line/First tick|0|The flag rises with one division left. Move the pointer back a tick.|The tip rests on zero as the flag comes up.
close fit 8|Seat the bezel|Keep the rim clear of the flag and pointer.
load slide 9|Feed a fresh coin|Use the same test coin to start a new round.
start wind 10|Wind and release|Watch the flag drop first. The pointer moves when the handle returns.
finish turn 11|Reach expiry|Bring the pointer to zero at your own pace. The flag should rise on the line.
`)
job(19,'Clockwork shaver','This one goes in our travelling display. We’d like visitors to hear it run.','You can hear it from the next display case.','Test fibres','Cutter head','The gears keep turning. Can you hear the head slow down?','The centre post locates the rotor. The cross-pin pushes a short lug to turn all three arms beneath the slotted guard.','A slow winding click|A broken mechanical buzz|Soft fibres land on felt',`
wind wind 0|Wind the handle|The sealed bench fixture keeps the head out of reach.
run test 1|Start the drive|The gears keep turning while the sound from the head breaks up.
lock slide 2|Set the stop|Lock the shaft in the fixture before moving the head.
open lift 3|Lift the head|Twist the collar clear of its lugs. The fixture keeps the rotor behind a screen.
+clean brush 5|Brush the head|Sweep the clipped fibres out through the open ends of the guard slots.
+probe test 4|Run the bare drive|The enclosed shaft turns steadily without the head. The fixture stops it at the mark.
fixed fit 7|Engage the coupling|Lower the head over the centre post. Where will the lug pick up the cross-pin?|Against the pin/Above the pin|0|The lug sits too high. The pin passes underneath. Lift the head and try again.|The lug now bears against the cross-pin. Both share one turn.
verify turn 8|Check two turns|Follow the marked arm under the safety screen. It should keep pace with the cross-pin.
aligned fit 6|Seat the guard|The slotted plate must sit level above the rotor. Which tabs should hold its rim?|One tab/Both tabs|1|The opposite edge lifts. The fixture holds the drive until the rim sits flat.|Both tabs hold the guard level.
close fit 8|Lock the collar|Give the collar a short twist to secure the head to the body.
swatch slide 9|Fit a fibre strip|Slide the synthetic sample into the covered test channel.
rewind wind 10|Wind for the test|Use the same short wind as before.
finish test 11|Run the swatch|Listen for an even buzz and check for an unbroken row of short fibres.
`)
job(20,'Pigeon clock','Could you check the printer before Sunday’s race? The last two slips were nearly blank.','Both times are clear. I’ll put the clock back by the loft door.','Arrival strip','Printer lid','Compare the moving dial with the faint slip. Is time being lost, or just the impression?','A pad presses paper against a ribbon and the time wheels. The chamber must land at a stop for each strike to register.','A ring drops into the drum|The chamber clicks home|The pad strikes the paper',`
listen turn 0|Follow the clock|Watch the dial and listen to the regular beat. The clock keeps time.
proof press 1|Strike a test slip|The digits are pale and one edge is missing from the paper.
open lift 3|Lift the printer lid|The clock can keep running while you inspect the printer beside it.
+clean cloth 5|Wipe the platen|The platen is the flat pad that presses the paper. Wipe the dried ink from its edge.
+probe paper 2|Blot the ribbon|Press the ribbon against scrap. The exposed patch has almost no colour left.
ink turn 4|Advance the ribbon|Turn the little spool to bring a fresh stretch across the time wheels.
transfer press 8|Test the ink|A dark mark on the blotter proves the ribbon can now transfer ink.
fixed thread 7|Route the paper|The pad must push the strip into the ribbon. Where should the strip run?|Behind the pad/Between pad and ribbon|1|The take-up roll moves, but the pad never touches the paper. Pull just the strip back.|The pad presses the paper squarely against the ribbon.
proof2 paper 8|Check the margins|Draw a short test length through. The new impression fits between both edges.
chamber turn 4|Trace a chamber|The ring drum hesitates with the divider halfway across the opening.
aligned dial 6|Index the drum|Each arrival needs one empty chamber directly below the slot.|At the click/Between clicks|0|The divider blocks the opening and the next strike cannot index. Turn to the nearest stop.|One chamber sits under the opening. The locating catch has dropped.
close fit 8|Close the printer|Keep the paper straight under the lip as the lid settles.
ring1 slide 9|Drop the first ring|The first return is at 14:06. Drop the ring in its small carrier into the chamber.
arrival1 press 10|Record 14:06|One press advances the chamber, strikes the time and feeds the strip.
ring2 slide 9|Drop the second ring|Move the simulated dial to 14:18 and place the second ring.
arrival2 press 10|Record 14:18|Watch the chamber advance one place. The first mark should stay clear.
finish look 11|Compare both times|Check each printed time against the dial at its return. Look for 14:06 and 14:18.
`)
refineChoices(jobs)
