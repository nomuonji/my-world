export function clampView(v,w,h,bw=1000,bh=680){
 const fit=Math.min(w/bw,h/bh),k=Math.min(6,Math.max(fit,v.k));
 // Small maps stay centered. Larger maps cannot be dragged completely offscreen.
 const constrain=(n,span,size)=>span<=size?(size-span)/2:Math.max(size-span,Math.min(0,n));
 return {k,x:constrain(v.x,bw*k,w),y:constrain(v.y,bh*k,h)};
}
export function fitView(w,h,bw=1000,bh=680){return clampView({k:Math.min(w/bw,h/bh),x:0,y:0},w,h,bw,bh);}
export function zoomAt(v,k,px,py,w,h,bw=1000,bh=680){
 k=Math.min(6,Math.max(Math.min(w/bw,h/bh),k));const ratio=k/v.k;
 return clampView({k,x:px-(px-v.x)*ratio,y:py-(py-v.y)*ratio},w,h,bw,bh);
}
export function centerAt(v,x,y,w,h,k=v.k){return clampView({k,x:w/2-x*k,y:h/2-y*k},w,h);}
export function attachMapCamera(viewport,stage,changed=()=>{}){
 let v=null,fit=true,oldW=0,oldH=0,points=new Map(),last=null,moved=false,suppress=false;
 const size=()=>[viewport.clientWidth,viewport.clientHeight];
 function paint(){stage.style.transform='translate('+v.x+'px,'+v.y+'px) scale('+v.k+')';stage.style.setProperty('--inverse',1/v.k);stage.dataset.zoom=v.k.toFixed(4);viewport.classList.toggle('compact-labels',v.k<.85);changed({...v});}
 function set(next){const [w,h]=size();if(!w||!h)return;v=clampView(next,w,h);fit=false;paint();}
 function reset(){const [w,h]=size();if(!w||!h)return;v=fitView(w,h);fit=true;oldW=w;oldH=h;paint();}
 function resize(){const [w,h]=size();if(!w||!h)return;if(!v||fit){reset();return;}const x=(oldW/2-v.x)/v.k,y=(oldH/2-v.y)/v.k;oldW=w;oldH=h;set(centerAt(v,x,y,w,h));}
 function zoom(f,x,y){const [w,h]=size();if(!v||!w||!h)return;set(zoomAt(v,v.k*f,x??w/2,y??h/2,w,h));}
 function focus(x,y,k){const [w,h]=size();if(!v)reset();if(v)set(centerAt(v,x,y,w,h,Math.max(v.k,k??1.4)));}
 const local=e=>{const r=viewport.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top};};
 const snapshot=()=>{const p=[...points.values()];return p.length===1?{x:p[0].x,y:p[0].y,d:0}:p.length>=2?{x:(p[0].x+p[1].x)/2,y:(p[0].y+p[1].y)/2,d:Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y)}:null;};
 viewport.addEventListener('wheel',e=>{e.preventDefault();const p=local(e);zoom(Math.exp(-Math.max(-300,Math.min(300,e.deltaY*(e.deltaMode===1?16:1)))*.002),p.x,p.y);},{passive:false});
 viewport.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;if(!v)reset();if(!v)return;points.set(e.pointerId,local(e));last=snapshot();if(points.size===1){moved=false;suppress=false;}else{moved=true;for(const id of points.keys())try{viewport.setPointerCapture(id);}catch{}}});
 viewport.addEventListener('pointermove',e=>{if(!points.has(e.pointerId)||!v)return;points.set(e.pointerId,local(e));const p=snapshot();if(!last||!p)return;const dx=p.x-last.x,dy=p.y-last.y;if(!moved&&Math.hypot(dx,dy)<4)return;moved=true;try{viewport.setPointerCapture(e.pointerId);}catch{}const [w,h]=size();let next={...v,x:v.x+dx,y:v.y+dy};if(last.d>0&&p.d>0)next=zoomAt(next,v.k*p.d/last.d,p.x,p.y,w,h);set(next);last=p;});
 function end(e){if(!points.has(e.pointerId))return;points.delete(e.pointerId);if(moved)suppress=true;last=snapshot();if(!points.size)moved=false;}
 for(const event of ['pointerup','pointercancel','lostpointercapture'])viewport.addEventListener(event,end);
 viewport.addEventListener('click',e=>{if(suppress&&e.detail!==0){e.stopImmediatePropagation();e.preventDefault();suppress=false;}},true);
 viewport.addEventListener('keydown',e=>{if(e.target!==viewport||!v)return;const d={ArrowLeft:[60,0],ArrowRight:[-60,0],ArrowUp:[0,60],ArrowDown:[0,-60]}[e.key];if(d){e.preventDefault();set({...v,x:v.x+d[0],y:v.y+d[1]});}else if(['+','=','-','0'].includes(e.key)){e.preventDefault();e.key==='0'?reset():zoom(e.key==='-'?1/1.35:1.35);}});
 new ResizeObserver(resize).observe(viewport);
 return {reset,resize,zoom,focus,get view(){return v&&{...v}}};
}
