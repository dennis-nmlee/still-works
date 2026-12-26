import {dial,create,step,act} from './engine.js?v=14'

// Several final tasks use the sample the machine has already produced.
// Offer those separately so Run always operates the drive and its output.
const runs={2:'sew',4:'fill',7:'emboss',8:'fasten',10:'sharpen',15:'set',20:'arrival2'}
export const runKey=id=>runs[id]||'finish'
export function listeningParts(id){
 const run=runKey(id)
 return [['clean','Clean'],['fixed','Fit'],[run,'Run'],...(run==='finish'?[]:[['finish','Sample']])]
}
export function listeningLayers(id,key,bad=false){
 const {kind}=dial({id},key)
 const modes=['all','contact']
 if(['brush','cloth','look','oil','write','paper'].includes(kind))return modes
 modes.push('drive')
 // A jammed dispenser has no candy impact. Its crank still has a stop.
 if(['fit','thread','slide','lift','dial'].includes(kind)||id===17&&bad)return modes
 modes.push('result')
 return modes
}

// Replay from just before this gesture, including the correct tray, loaded
// material and prior strokes. Never operate on the campaign or its album.
export function listeningState(id,key,bad,keepsake){
 const state=create(id)
 while(step(state)&&step(state).key!==key){
  const op=step(state)
  // Feed the saved label through the same selection as the repair. This
  // sets both the number of squeezes and the width before the cut.
  const text=id===7&&op.key==='style'?keepsake?.choice:null
  const preset=text?op.options.indexOf(text):op.right
  const choice=preset===-1?op.options.indexOf('Custom'):preset
  if(act(state,op.key,choice,text)!==true)throw Error('Unreachable listening position')
 }
 if(bad)delete state.settings.fixed
 state.choice=keepsake?.choice||state.choice
 if(id===4&&key==='finish'&&keepsake?.trace)state.trace=keepsake.trace.map(pt=>pt.slice())
 if(id===1){state.value='0099';state.n=99}
 return state
}
