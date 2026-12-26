// Run with node gesture16-test.mjs. Exercise the same guide geometry and
// projection as the workbench, including both hands and every offered fit.
import assert from 'node:assert/strict'
import {jobs} from './jobs.js'
import {layout,follow,atStop,sweeping,strokes,cleanTime} from './strokes.js'

const fields=[[320,230],[390,414],[455,294],[680,610]]
const count={machines:0,paths:0,arcs:0,turns:0,overruns:0}
const dist=([x,y],[a,b])=>Math.hypot(x-a,y-b)
assert.equal(cleanTime,7440)
for(const {id,steps} of jobs.slice(1)){
 count.machines++
 for(const o of steps.filter(o=>!o.options||o.wrong)){
  const slots=o.options?o.options.map((_,i)=>i):[undefined]
  for(const slot of slots)for(const [w,h] of fields)for(const left of [false,true]){
   for(const target of [[.12,.09],[.5,.54],[.93,.97]]){
    let previous
    for(let pass=0;pass<(sweeping(o)?strokes:1);pass++){
     const bottom=id===1?114:64
     const g=layout(id,o,slot,w,h,target,pass,left,bottom)
     const label=[id,o.key,slot,g.task,pass,w,h,left,target].join('/')
     const start=g.pts[0],end=g.pts.at(-1)
     const length=g.pts.slice(1).reduce((a,b,i)=>a+dist(g.pts[i],b),0)
     assert(length>=38,label+' too short')
     for(const [x,y] of g.pts){
      assert(x>=39&&x<=w-39&&y>=31&&y<=h-Math.min(bottom,h*.44)+1,label+' outside safe area')
      if(y<183)assert(left?x>=79:x<=w-79,label+' under tools')
     }
     if(previous){
      assert(dist(previous,start)<.01,label+' shifted at turn')
      count.turns++
     }
     previous=end
     // A tap, a half stroke or a full swipe away from the first dots
     // must leave the part unseated.
     for(const p of [0,.5])assert(!atStop(g,p),label+' short trace')
     const [u,v]=g.point(.08),d=dist(start,[u,v])
     const opposite=start.map((x,i)=>x+(x-[u,v][i])*90/d)
     const wrong=follow(g,0,...start,...opposite)
     assert(wrong.lost||!atStop(g,wrong.p),label+' wrong direction')
     if(['round','loop','back','swing','arc','flip','hook'].includes(g.task)){
      const skip=follow(g,0,...start,...end)
      assert(skip.lost||!atStop(g,skip.p),label+' cut across a bend')
      count.arcs++
     }
     if(['press','slide','pull','lower','sweep'].includes(g.task)){
      const [a,b]=g.point(.93),d=dist(end,[a,b])
      const beyond=end.map((x,i)=>x+(x-[a,b][i])*42/d)
      const over=follow(g,.55,...g.point(.55),...beyond)
      assert(!over.lost&&atStop(g,over.p),label+' ran beyond the tip')
      count.overruns++
     }
     // Add small sideways errors at ordinary event spacing. Stop short of
     // the arrow, without a last-pixel correction or time requirement.
     let p=0,from=start
     const stop=g.task==='write'?.96:g.task==='hook'?.92:Math.min(.93,Math.max(.88,1-26/length))
     for(let i=1;i<=11;i++){
      const sample=g.point(i*stop/11)
      const next=i===11?sample:[sample[0]+5*Math.sin(i),sample[1]+4*Math.cos(i)]
      const r=follow(g,p,...from,...next)
      assert(!r.lost,label+' dropped the drag')
      p=r.p;from=next
     }
     assert(atStop(g,p),label+' missed stop '+p)
     count.paths++
    }
   }
  }
 }
}
assert.equal(count.machines,20)
console.log('PASS both hands, short screens, every repair, gentle and rejected strokes',count)
