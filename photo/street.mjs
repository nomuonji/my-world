import {walkPath} from './catalog.mjs';
// Continuous street rendering from the same vector footprints and walk graph; no photograph is fabricated.
export function edgePoint(g,a,b,t){const p=g.nodes.find(n=>n.id===a),q=g.nodes.find(n=>n.id===b);if(!p||!q||!g.edges.some(e=>e.includes(a)&&e.includes(b)))throw Error('Not a walk edge');t=Math.max(0,Math.min(1,t));return {x:p.x+(q.x-p.x)*t,y:p.y+(q.y-p.y)*t};}
export function nearestEdge(g,x,y){let best=null;for(const [a,b] of g.edges){const p=g.nodes.find(n=>n.id===a),q=g.nodes.find(n=>n.id===b),dx=q.x-p.x,dy=q.y-p.y,t=Math.max(0,Math.min(1,((x-p.x)*dx+(y-p.y)*dy)/(dx*dx+dy*dy||1))),d=Math.hypot(x-p.x-t*dx,y-p.y-t*dy);if(!best||d<best.distance)best={a,b,t,distance:d};}return best;}
export function bearing(a,b){return Math.atan2(b.x-a.x,-(b.y-a.y));}
export function neighbors(g,id){return g.edges.flatMap(([a,b])=>a===id?[b]:b===id?[a]:[]);}
export function readFootprints(svg){return [...svg.querySelectorAll('[data-building]')].map((e,i)=>{const v=k=>Number(e.getAttribute(k));return {x:v('x'),y:v('y'),w:v('width'),d:v('height'),h:Number(e.getAttribute('data-height'))||4+(i*7%12),kind:({housing:0,commercial:2,industrial:1,civic:3,station:1,market:2}[e.getAttribute('data-kind')]??i%4)};});}
export function attachStreet(canvas,g){
 const ctx=canvas.getContext('2d');let boxes=[],pos={x:501,y:375},yaw=0,pitch=0,active=false,drag=null;
 const palette=[['#c5c4b7','#a6aaa2','#d7d7cc'],['#b4c1c2','#879c9d','#d0dbd9'],['#c3b3a1','#a99887','#d8cbbc'],['#a6b1ac','#80938c','#c4cec4']];
 const near=.6;
 function render(){if(!active)return;const W=canvas.clientWidth,H=canvas.clientHeight;if(!W||!H)return;const dpr=Math.min(2,window.devicePixelRatio||1);canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);const horizon=H*(.45+pitch*.25),f=W*.8,c=Math.cos(yaw),s=Math.sin(yaw);
 const sky=ctx.createLinearGradient(0,0,0,horizon);sky.addColorStop(0,'#a4c3d1');sky.addColorStop(1,'#e4e5d9');ctx.fillStyle=sky;ctx.fillRect(0,0,W,horizon);const ground=ctx.createLinearGradient(0,horizon,0,H);ground.addColorStop(0,'#acb6a3');ground.addColorStop(1,'#92988b');ctx.fillStyle=ground;ctx.fillRect(0,horizon,W,H-horizon);
 const faces=[];function camera(p){const dx=p[0]-pos.x,dz=p[1]-pos.y;return [dx*c+dz*s, p[2]-1.7, dx*s-dz*c];}
 function face(points,fill,stroke=null){let p=points.map(camera),clipped=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],ai=a[2]>=near,bi=b[2]>=near;if(ai)clipped.push(a);if(ai!==bi){const t=(near-a[2])/(b[2]-a[2]);clipped.push(a.map((v,j)=>v+t*(b[j]-v)));}}if(clipped.length<3)return;const d=clipped.reduce((a,b)=>a+b[2],0)/clipped.length;faces.push({points:clipped.map(p=>[W/2+f*p[0]/p[2],horizon-f*p[1]/p[2]]),d,fill,stroke});}
 function road(a,b){const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy);if(!len)return;const u=-dy/len*4,v=dx/len*4;face([[a.x+u,a.y+v,0],[b.x+u,b.y+v,0],[b.x-u,b.y-v,0],[a.x-u,a.y-v,0]],'#777f7e');}
 for(const [a,b] of g.edges){road(g.nodes.find(n=>n.id===a),g.nodes.find(n=>n.id===b));}
 for(const b of boxes){if(Math.hypot(b.x-pos.x,b.y-pos.y)>230)continue;const {x,y,w,d,h}=b,co=palette[b.kind];const p=[[x,y],[x+w,y],[x+w,y+d],[x,y+d]];for(let i=0;i<4;i++){const a=p[i],q=p[(i+1)%4];face([[...a,0],[...q,0],[...q,h],[...a,h]],co[i%2],'#77857c');if(Math.hypot(x-pos.x,y-pos.y)<85){const count=Math.max(1,Math.floor(Math.hypot(q[0]-a[0],q[1]-a[1])/4));for(let j=0;j<count;j++){const t=(j+.2)/count,u=(j+.72)/count,ax=a[0]+(q[0]-a[0])*t,ay=a[1]+(q[1]-a[1])*t,bx=a[0]+(q[0]-a[0])*u,by=a[1]+(q[1]-a[1])*u;for(let z=2.5;z+1.2<h;z+=3.1){const outward=[[0,-.025],[.025,0],[0,.025],[-.025,0]][i];face([[ax+outward[0],ay+outward[1],z],[bx+outward[0],by+outward[1],z],[bx+outward[0],by+outward[1],z+1.25],[ax+outward[0],ay+outward[1],z+1.25]],'#526e76');}}}}face(p.map(q=>[...q,h]),co[2]);}
 faces.sort((a,b)=>b.d-a.d);for(const p of faces){ctx.beginPath();p.points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=p.fill;ctx.fill();if(p.stroke){ctx.strokeStyle=p.stroke;ctx.lineWidth=.65;ctx.stroke();}}
 canvas.dataset.yaw=String(yaw);canvas.dataset.x=String(pos.x);canvas.dataset.y=String(pos.y);canvas.dispatchEvent(new Event('viewchange'));
 }
 function turn(delta){yaw=((yaw+delta+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;render();}
 function setPosition(p,look){pos={x:p.x,y:p.y};if(look)yaw=bearing(p,look);render();}
 canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,id:e.pointerId};canvas.setPointerCapture(e.pointerId);});canvas.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;yaw-=(e.clientX-drag.x)*.006;pitch=Math.max(-.75,Math.min(.75,pitch+(e.clientY-drag.y)*.005));drag.x=e.clientX;drag.y=e.clientY;turn(0);});for(const ev of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,()=>drag=null);
 canvas.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();e.stopPropagation();if(e.key==='ArrowLeft')turn(-.2);else if(e.key==='ArrowRight')turn(.2);else{pitch=Math.max(-.75,Math.min(.75,pitch+(e.key==='ArrowUp'?.1:-.1)));render();}}});
 new ResizeObserver(render).observe(canvas);
 return {open(footprints,p,look){active=true;boxes=footprints;pitch=0;setPosition(p,look);},close(){active=false;},setPosition,turn,render,get yaw(){return yaw}};
}

// Resolve a route from an interpolated street position without jumping to the last photo.
export function routeFrom(g,at,dest){if(!at)return [];if(at.id)return walkPath(g,at.id,dest);const p=edgePoint(g,at.a,at.b,at.t),get=id=>g.nodes.find(n=>n.id===id),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);const candidates=[at.a,at.b].map(id=>{const path=walkPath(g,id,dest);return {path,cost:path.length?dist(p,get(id))+path.slice(1).reduce((s,x,i)=>s+dist(get(path[i]),get(x)),0):Infinity};});return candidates.sort((a,b)=>a.cost-b.cost)[0].path;}
