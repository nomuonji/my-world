import assert from 'node:assert/strict';
import {makeWorld} from '../scenes/concepts.mjs';
import {createNavigation} from '../navigation.mjs';
for(const id of ['nature','festival','memory']){
 const w=makeWorld(id),nav=createNavigation(w),spawns=w.views.map(v=>({id:v.id,p:nav.spawn(v.walk)}));
 const quant=p=>[Math.round(p[0]*2),Math.round(p[1]*2)],key=(x,y)=>x+','+y;
 // Flood fill the actual collision space from the study. Every viewpoint must have
 // a reachable safe point close enough to approach from the ground route.
 const first=quant(spawns[0].p),queue=[first],seen=new Set([key(...first)]);
 for(let n=0;n<queue.length;n++){const [x,y]=queue[n];for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const xx=x+dx,yy=y+dy,k=key(xx,yy);if(seen.has(k)||!nav.canStep(x/2,y/2,xx/2,yy/2))continue;seen.add(k);queue.push([xx,yy])}}
 for(const s of spawns){
  assert(nav.clear(...s.p.slice(0,2)),id+' '+s.id+' unsafe spawn');
  const [x,y]=quant(s.p);let connected=false;
  for(let dx=-2;dx<=2;dx++)for(let dy=-2;dy<=2;dy++)if(seen.has(key(x+dx,y+dy))&&nav.canStep((x+dx)/2,(y+dy)/2,s.p[0],s.p[1]))connected=true;
  assert(connected,id+' '+s.id+' disconnected');
 }
 const b=w.objects.find(o=>o.solid&&/house|workshop|masonry/i.test(o.name));assert(b);assert(!nav.clear(b.pos[0],b.pos[1]),id+' solid building must block walking');
 assert(!nav.clear(50,0),id+' out of bounds');
 const desk=w.objects.find(o=>o.name==='Writing table');assert(!nav.clear(desk.pos[0],desk.pos[1]),id+' desk must block walking');
 if(id==='nature')assert(!nav.clear(-12,16),'watercourse must block walking');
 const [sx,sy]=spawns[0].p;const next=nav.move(sx,sy,.1,0);assert(nav.clear(...next));
 console.log(id+': '+spawns.length+' reachable viewpoints; '+seen.size+' reachable cells; '+nav.obstacles.length+' colliders');
}
