import {colors} from './engine.js?v=14'
import {esc,tile} from './ui.js?v=21'
import {pinLanes,flourish} from './hands.js?v=14'

// Only the selected material and the observations saved at the bench go in the book.
function sample(i){
 return '<span class="tile" style="background-image:url(keepsakes.webp);background-position:'+(i%3*49.5+.5)+'% '+(Math.floor(i/3)*33+.5)+'%"></span>'
}
function mount(body,cls=''){
 return '<span class="mount '+cls+'">'+body+'</span>'
}
function ink(r){
 const points=r.trace?.length?r.trace:Array.from({length:73},(_,i)=>[i/72,flourish(i/72)])
 const stroke=points.map(([x,y])=>[8+204*x,23+54*y].map(v=>v.toFixed(2)).join(',')).join(' ')
 return mount('<svg viewBox="0 0 220 100" style="color:'+(colors[r.choice]||'#213959')+'"><polyline stroke-linecap="round" stroke-linejoin="round" stroke-width="2.7" points="'+stroke+'"/></svg>','inkPage')
}
export function piece(r){
 const id=r.id,c=colors[r.choice]||'#405842'
 switch(id){
 case 1:return mount('<span class="stub">'+r.strip.map(n=>'<b>'+esc(n)+'</b>').join('')+'</span>','raffle')
 case 2:return sample(9)
 case 3:return ['Spools','Tools'].includes(r.choice)?'<span class="tile" style="background-image:var(--paper);background-size:201% 201%;background-position:'+(r.choice==='Spools'?0:100)+'% 0"></span>':tile(id,11)
 case 4:return ink(r)
 case 5:return sample(({Rust:0,Fir:1,Denim:2})[r.choice]??0)
 case 6:return sample(r.choice==='Green'?4:3)
 case 7:return mount('<span class="tape">'+esc(r.choice)+'</span>','walnut')
 case 8:return sample(10)
 case 9:return mount('<span class="sum">999<br>+ &nbsp;1<br><b>'+esc(r.value)+'</b></span>','figures')
 case 10:return sample(8)
 case 11:return tile(11,8)
 case 12:return mount((r.degrees||[270,360,480]).map(d=>'<span class="gearMark"><i style="--sweep:'+Number(d%360||360)+'deg"></i>'+Number(d)+'°</span>').join(''),'wheels')
 case 13:return mount('<span class="pinPaper">'+pinLanes.map((n,i)=>'<i style="left:'+(9+i*16)+'%;bottom:'+(7+5*n)+'%"></i>').join('')+'</span>','walnut')
 case 14:return mount((r.faces||['12:58','12:59','1:00','1:01']).map(f=>'<span class="flap">'+esc(f)+'</span>').join(''),'minutes')
 case 15:return sample(r.choice==='Blue'?7:6)
 case 16:return sample(5)
 case 17:return mount('<span class="sweet" style="--glaze:'+c+'"></span>','colourCard')
 case 18:return mount('<span class="rubbing">EXPIRED</span>','inkPage')
 case 20:return mount('<span class="returnSlip">'+r.strip.map(esc).join('<br>')+(r.stamp?'<b>№ '+esc(r.stamp)+'</b>':'')+'</span>','walnut')
 default:return tile(id,11)
 }
}
