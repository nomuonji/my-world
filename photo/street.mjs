import {walkPath} from './catalog.mjs';
import {roads} from './atlas.mjs';
// Continuous street rendering from the same vector footprints and walk graph; no photograph is fabricated.
export function edgePoint(g,a,b,t){const p=g.nodes.find(n=>n.id===a),q=g.nodes.find(n=>n.id===b);if(!p||!q||!g.edges.some(e=>e.includes(a)&&e.includes(b)))throw Error('Not a walk edge');t=Math.max(0,Math.min(1,t));return {x:p.x+(q.x-p.x)*t,y:p.y+(q.y-p.y)*t};}
export function nearestEdge(g,x,y){let best=null;for(const [a,b] of g.edges){const p=g.nodes.find(n=>n.id===a),q=g.nodes.find(n=>n.id===b),dx=q.x-p.x,dy=q.y-p.y,t=Math.max(0,Math.min(1,((x-p.x)*dx+(y-p.y)*dy)/(dx*dx+dy*dy||1))),d=Math.hypot(x-p.x-t*dx,y-p.y-t*dy);if(!best||d<best.distance)best={a,b,t,distance:d};}return best;}
export function bearing(a,b){return Math.atan2(b.x-a.x,-(b.y-a.y));}
export function neighbors(g,id){return g.edges.flatMap(([a,b])=>a===id?[b]:b===id?[a]:[]);}
export function readFootprints(svg){return [...svg.querySelectorAll('[data-building]')].map((e,i)=>{const v=k=>Number(e.getAttribute(k));return {x:v('x'),y:v('y'),w:v('width'),d:v('height'),h:Number(e.getAttribute('data-height'))||4+(i*7%12),kind:({housing:0,commercial:2,industrial:1,civic:3,station:1,market:2}[e.getAttribute('data-kind')]??i%4)};});}
export function attachStreet(canvas,g){
 const ctx=canvas.getContext('2d'),streetEdges=roads(g);let boxes=[],pos={x:501,y:375},yaw=0,pitch=0,active=false,drag=null;
 const palette=[['#c5c4b7','#a6aaa2','#d7d7cc'],['#b4c1c2','#879c9d','#d0dbd9'],['#c3b3a1','#a99887','#d8cbbc'],['#a6b1ac','#80938c','#c4cec4']];
 const near=.6;
 function render(){if(!active)return;const W=canvas.clientWidth,H=canvas.clientHeight;if(!W||!H)return;const dpr=Math.min(2,window.devicePixelRatio||1);canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);const horizon=H*(.45+pitch*.25),f=W*.8,c=Math.cos(yaw),s=Math.sin(yaw);
 const sky=ctx.createLinearGradient(0,0,0,horizon);sky.addColorStop(0,'#a4c3d1');sky.addColorStop(1,'#e4e5d9');ctx.fillStyle=sky;ctx.fillRect(0,0,W,horizon);const ground=ctx.createLinearGradient(0,horizon,0,H);ground.addColorStop(0,'#acb6a3');ground.addColorStop(1,'#92988b');ctx.fillStyle=ground;ctx.fillRect(0,horizon,W,H-horizon);
 const faces=[];function camera(p){const dx=p[0]-pos.x,dz=p[1]-pos.y;return [dx*c+dz*s, p[2]-1.7, dx*s-dz*c];}
 function face(points,fill,stroke=null){let p=points.map(camera),clipped=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],ai=a[2]>=near,bi=b[2]>=near;if(ai)clipped.push(a);if(ai!==bi){const t=(near-a[2])/(b[2]-a[2]);clipped.push(a.map((v,j)=>v+t*(b[j]-v)));}}if(clipped.length<3)return;const d=clipped.reduce((a,b)=>a+b[2],0)/clipped.length;faces.push({points:clipped.map(p=>[W/2+f*p[0]/p[2],horizon-f*p[1]/p[2]]),d,fill,stroke});}
 function road(e){const a={x:e.x,y:e.y},b={x:e.x2,y:e.y2},dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);if(!len||Math.min(Math.hypot(a.x-pos.x,a.y-pos.y),Math.hypot(b.x-pos.x,b.y-pos.y))>245)return;const nx=-dy/len,ny=dx/len;
 const strip=(lo,hi,z,color,start=0,end=1)=>face([[a.x+dx*start+nx*lo,a.y+dy*start+ny*lo,z],[a.x+dx*end+nx*lo,a.y+dy*end+ny*lo,z],[a.x+dx*end+nx*hi,a.y+dy*end+ny*hi,z],[a.x+dx*start+nx*hi,a.y+dy*start+ny*hi,z]],color);
 const w=e.width/2;strip(-w,w,0,e.kind==='access'?'#acaaa0':'#787f7d');
 if(e.kind!=='access'){strip(-w,-w+1.6,.07,'#c0c3b8');strip(w-1.6,w,.07,'#c0c3b8');strip(-w+1.6,-w+1.78,.09,'#d4d2bf');strip(w-1.78,w-1.6,.09,'#d4d2bf');}
 if(e.kind==='main')for(let i=4;i<len-3;i+=9)strip(-.11,.11,.025,'#ddd8bd',i/len,Math.min(1,(i+3.3)/len));
 }
 for(const e of streetEdges)road(e);
 // The rail and canal use the same north/south positions as the atlas.
 const groundRect=(x,y,w,d,color,z=0)=>face([[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]],color);
 if(pos.y<390){groundRect(0,246,1000,8,'#777f79',.05);groundRect(0,247,1000,.45,'#a9b2b1',.08);groundRect(0,252,1000,.45,'#a9b2b1',.08);}
 if(pos.y>385){groundRect(0,569,1000,52,'#7ca1ad',-.2);}
 // Low green park ground, fields and paved plazas are distinct from the generic terrain.
 if(pos.x<310)for(let y=85;y<425;y+=49)for(let x=10;x<165;x+=42)groundRect(x,y,35,42,(x+y)%3?'#a4b38c':'#bbc09a',.02);
 if(pos.y<230)groundRect(346,62,57,32,'#a0b593',.02);
 if(pos.y>220&&pos.y<420)groundRect(528,286,49,40,'#bfc0b6',.02);
 for(const b of boxes){if(Math.hypot(b.x-pos.x,b.y-pos.y)>230)continue;const {x,y,w,d,h}=b,co=palette[b.kind];const p=[[x,y],[x+w,y],[x+w,y+d],[x,y+d]];for(let i=0;i<4;i++){const a=p[i],q=p[(i+1)%4];face([[...a,0],[...q,0],[...q,h],[...a,h]],co[i%2],'#77857c');if(Math.hypot(x-pos.x,y-pos.y)<85){const count=Math.max(1,Math.floor(Math.hypot(q[0]-a[0],q[1]-a[1])/4));for(let j=0;j<count;j++){const t=(j+.2)/count,u=(j+.72)/count,ax=a[0]+(q[0]-a[0])*t,ay=a[1]+(q[1]-a[1])*t,bx=a[0]+(q[0]-a[0])*u,by=a[1]+(q[1]-a[1])*u;for(let z=2.5;z+1.2<h;z+=3.1){const outward=[[0,-.025],[.025,0],[0,.025],[-.025,0]][i];face([[ax+outward[0],ay+outward[1],z],[bx+outward[0],by+outward[1],z],[bx+outward[0],by+outward[1],z+1.25],[ax+outward[0],ay+outward[1],z+1.25]],'#526e76');}}}}face(p.map(q=>[...q,h]),co[2]);}
 faces.sort((a,b)=>b.d-a.d);for(const p of faces){ctx.beginPath();p.points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=p.fill;ctx.fill();if(p.stroke){ctx.strokeStyle=p.stroke;ctx.lineWidth=.65;ctx.stroke();}}
 canvas.dataset.yaw=String(yaw);canvas.dataset.x=String(pos.x);canvas.dataset.y=String(pos.y);canvas.dispatchEvent(new Event('viewchange'));
 }
 function turn(delta){yaw=((yaw+delta+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;render();}
 function setPosition(p,look){pos={x:p.x,y:p.y};if(look&&(p.x!==look.x||p.y!==look.y))yaw=bearing(p,look);render();}
 canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,id:e.pointerId};canvas.setPointerCapture(e.pointerId);});canvas.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;yaw-=(e.clientX-drag.x)*.006;pitch=Math.max(-.75,Math.min(.75,pitch+(e.clientY-drag.y)*.005));drag.x=e.clientX;drag.y=e.clientY;turn(0);});for(const ev of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,()=>drag=null);
 canvas.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();e.stopPropagation();if(e.key==='ArrowLeft')turn(-.2);else if(e.key==='ArrowRight')turn(.2);else{pitch=Math.max(-.75,Math.min(.75,pitch+(e.key==='ArrowUp'?.1:-.1)));render();}}});
 new ResizeObserver(render).observe(canvas);
 return {open(footprints,p,look){active=true;boxes=footprints;pitch=0;setPosition(p,look);},close(){active=false;},setPosition,turn,render,get yaw(){return yaw}};
}

// Resolve a route from an interpolated street position without jumping to the last photo.
export function routeFrom(g,at,dest){if(!at)return [];if(at.id)return walkPath(g,at.id,dest);const p=edgePoint(g,at.a,at.b,at.t),get=id=>g.nodes.find(n=>n.id===id),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);const candidates=[at.a,at.b].map(id=>{const path=walkPath(g,id,dest);return {path,cost:path.length?dist(p,get(id))+path.slice(1).reduce((s,x,i)=>s+dist(get(path[i]),get(x)),0):Infinity};});return candidates.sort((a,b)=>a.cost-b.cost)[0].path;}
