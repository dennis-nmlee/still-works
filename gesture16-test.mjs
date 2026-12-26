// Keep the original runner name for existing test commands. Exercise the
// public gesture interface for every operation, fit option and brush pass.
import assert from 'node:assert/strict'
import {jobs} from './jobs.js'
import {layout,grip,follow,sweeping,strokes,cleanTime} from './strokes.js'
const count={machines:0,paths:0,arcs:0,turns:0,overruns:0}
assert.equal(cleanTime,7440)
const fields=[[247,84],[288,94],[346,127],[416,148]]
for(const {id,steps} of jobs.slice(1)){
 count.machines++
 for(const o of steps.filter(o=>!o.options||o.wrong)){
  const slots=o.options?o.options.map((_,i)=>i):[undefined]
  for(const slot of slots)for(const [w,h] of fields){
   let last
   for(let pass=0;pass<(sweeping(o)?strokes:1);pass++){
    const g=layout(id,o,slot,w,h,pass)
    const {cx,cy,task,round,vertical,sign,span}=g
    const label=[id,o.key,slot,task,pass,w,h].join('/')
    if(last){
     assert.equal(last.sign,-sign,label)
     assert.equal(last.vertical,vertical,label)
     count.turns++
    }
    last=g
    for(const phase of [0,1.15,-1.7]){
     const point=(u,noise=0)=>{
      const r=h*.27+noise,angle=phase+sign*span*u,travel=(u-.5)*span*sign
      const [x,y]=round?[cx+r*Math.sin(angle),cy-r*Math.cos(angle)]:
       vertical?[cx+phase*10+noise,cy+travel]:[cx+travel,cy+phase*6+noise]
      assert(x>=0&&x<=w&&y>=0&&y<=h,label+' left the pad')
      return [x,y]
     }
     const at=t=>grip(g,...point(t))
     assert(!follow(at(0),...point(0)),label+' tap')
     assert(follow(at(0),...point(.35))<1,label+' too short')
     const reverse=at(1)
     for(let i=1;i<=8;i++)assert(!follow(reverse,...point(1-i/8)),label+' reverse')
     if(round){
      const chord=grip(g,cx-58,cy-12)
      for(let i=-57;i<=58;i++)assert(follow(chord,cx+i,cy-12)<1,label+' straight shortcut')
      count.arcs++
     }else{
      assert.equal(follow(at(0),...point(1.22)),1,label+' overshoot')
      count.overruns++
     }
     // The animated hand's path, sparse mouse samples and a slow thumb.
     for(const n of [6,27,80]){
      const f=at(0)
      let p=0
      for(let i=1;i<=n;i++){
       const xy=point(i/n,Math.sin(i*.54)*1.5)
       p=follow(f,...xy.map(Math.round))??p
      }
      assert.equal(p,1,label+' missed a full stroke at '+n+' events')
      count.paths++
     }
    }
   }
  }
 }
}
assert.equal(count.machines,20)
console.log('PASS pad travel, directions, turns and gentle strokes',count)
