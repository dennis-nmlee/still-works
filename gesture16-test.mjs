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
// A large pad must accept a small arc anywhere, including across the
// centre and far from the hand cue. Verify regrips on the opposite side.
let circles=0
for(const [id,key,slot] of [[1,'probe'],[1,'aligned',0],[2,'sample'],[3,'slow'],[3,'probe'],[4,'retract']]){
 const op=jobs[id].steps.find(o=>o.key===key)
 const g=layout(id,op,slot,380,300,0)
 assert(g.round)
 const test=(point,n,base=0)=>{
   const f=grip(g,...point(0),base)
   let p=base
   for(let i=1;i<=n;i++)p=follow(f,...point(i/n))??p
   return p
 }
 for(const [cx,cy] of [[45,50],[335,237],[190,150],[208,150]]){
   for(const radius of [18,24,36])for(const n of [6,22,60]){
     const path=factor=>u=>{
       const angle=.6+g.sign*g.span*u*factor,r=radius+Math.sin(u*16)
       return [Math.round(cx+r*Math.sin(angle)),Math.round(cy-r*Math.cos(angle))]
     }
     assert.equal(test(path(1),n),1,key+' off-centre turn')
     assert.equal(test(path(-1),n),0,key+' opposite turn')
     assert.equal(test(path(-1),n,.25),.25,key+' reverse regrip')
     circles++
   }
   const partial=test(u=>[cx+32*Math.sin(g.sign*g.span*u*.6),cy-32*Math.cos(g.sign*g.span*u*.6)],16)
   assert(partial>0&&partial<1,key+' partial')
   assert.equal(test(u=>[380-cx+32*Math.sin(g.sign*g.span*u*.6),cy-32*Math.cos(g.sign*g.span*u*.6)],16,partial),1,key+' regrip')
   assert.equal(test(u=>[cx+30*Math.min(1,u*2),cy+30*g.sign*Math.max(0,u*2-1)],16),0,key+' corner')
   assert.equal(test(u=>[cx+34*Math.sin(9*u),cy+2*Math.sin(17*u)],64),0,key+' backtrack')
   assert.equal(test(u=>[cx+3*Math.sin(48*u),cy+3*Math.cos(48*u)],64),0,key+' jitter')
 }
}
console.log('PASS local circles, opposite turns, regrips and jitter',circles)

// A missed latch used to return a finished brush to 98.2%. Model the
// real 3.6 second sweep across different clocks and check exact landings.
import {advanceTravel} from './guide.js'
for(const ms of [1000/120,1000/90,1000/60,1000/30,16,20,40,50,60,72]){
 const positions=[]
 let p=0
 for(let frame=0;frame<500&&p!==1;frame++){
  p=advanceTravel(p,1,ms/3600,true)
  positions.push(p)
 }
 assert.equal(p,1,'failed to latch at '+ms+' ms')
 for(const end of [1/3,2/3,1])assert.equal(positions.filter(x=>x===end).length,1)
}
assert.equal(advanceTravel(.98,1,.02-1e-14,true),1)
assert.equal(advanceTravel(.98,.99,.02,true),.99)
assert.equal(advanceTravel(.01,0,.01-1e-14,false),0)
console.log('PASS exact brush reversals and completion on 10 frame intervals')
