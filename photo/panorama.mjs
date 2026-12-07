// Rectilinear virtual camera sampling a complete equirectangular image (2:1).
const TAU=Math.PI*2;
export function projectRay(x,y,yaw,pitch){const c=Math.cos(pitch),s=Math.sin(pitch),ry=y*c+s,rz=c-y*s,lon=Math.atan2(x,rz)+yaw,lat=Math.atan2(ry,Math.hypot(x,rz));return {u:((.5+lon/TAU)%1+1)%1,v:Math.max(0,Math.min(1,.5-lat/Math.PI))};}
export const validPanorama=(w,h)=>Number.isInteger(w)&&Number.isInteger(h)&&w>=1024&&w===2*h;
export function attachPanorama(canvas){
 const ctx=canvas.getContext('2d',{alpha:false});let source=null,active=false,seq=0,yaw=0,pitch=0,fov=85,drag=null,raf=0;
 let cache=new Map();
 function paint(){raf=0;if(!active||!source)return;const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;const scale=Math.min(1,800/w,520/h),W=Math.max(1,Math.round(w*scale)),H=Math.max(1,Math.round(h*scale));if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;}
 const out=ctx.createImageData(W,H),data=out.data,src=source.data,sw=source.width,sh=source.height,f=Math.tan(fov*Math.PI/360),aspect=W/H,c=Math.cos(pitch),s=Math.sin(pitch);
 for(let j=0,k=0;j<H;j++){const y=(1-2*(j+.5)/H)*f/aspect,ry=y*c+s,rz=c-y*s;for(let i=0;i<W;i++,k+=4){const x=(2*(i+.5)/W-1)*f;const lon=Math.atan2(x,rz)+yaw,lat=Math.atan2(ry,Math.hypot(x,rz));const u=((.5+lon/TAU)%1+1)%1,v=Math.max(0,Math.min(1,.5-lat/Math.PI));const ix=Math.min(sw-1,Math.floor(u*sw)),iy=Math.min(sh-1,Math.floor(v*sh)),p=(iy*sw+ix)*4;data[k]=src[p];data[k+1]=src[p+1];data[k+2]=src[p+2];data[k+3]=255;}}
 ctx.putImageData(out,0,0);canvas.dataset.yaw=String(yaw);canvas.dataset.pitch=String(pitch);canvas.dataset.projection='equirectangular';canvas.dispatchEvent(new Event('panoramachange'));
 }
 function render(){if(active&&!raf)raf=requestAnimationFrame(paint);}
 function turn(d){yaw=((yaw+d+Math.PI)%TAU+TAU)%TAU-Math.PI;render();}
 function tilt(d){pitch=Math.max(-Math.PI/2,Math.min(Math.PI/2,pitch+d));render();}
 async function open(url){const ticket=++seq;let decoded=cache.get(url);if(!decoded){const img=new Image();img.src=url;await img.decode();if(!validPanorama(img.naturalWidth,img.naturalHeight))throw Error('パノラマ画像は2:1の正距円筒形式が必要です');const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;const cx=c.getContext('2d',{willReadFrequently:true});cx.drawImage(img,0,0);decoded=cx.getImageData(0,0,c.width,c.height);cache.set(url,decoded);if(cache.size>2)cache.delete(cache.keys().next().value);}
 if(ticket!==seq)return false;source=decoded;active=true;yaw=0;pitch=0;fov=85;render();return true;}
 function close(){seq++;active=false;if(raf)cancelAnimationFrame(raf);raf=0;drag=null;}
 canvas.addEventListener('pointerdown',e=>{drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);});canvas.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;turn(-(e.clientX-drag.x)*.005);tilt((e.clientY-drag.y)*.005);drag.x=e.clientX;drag.y=e.clientY;});for(const e of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(e,()=>drag=null);
 canvas.addEventListener('wheel',e=>{if(!active)return;e.preventDefault();fov=Math.max(40,Math.min(110,fov+e.deltaY*.04));render();},{passive:false});
 canvas.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-'].includes(e.key))return;e.preventDefault();e.stopPropagation();if(e.key==='ArrowLeft')turn(-.2);else if(e.key==='ArrowRight')turn(.2);else if(e.key==='ArrowUp')tilt(.15);else if(e.key==='ArrowDown')tilt(-.15);else{fov=Math.max(40,Math.min(110,fov+(e.key==='+'?-5:5)));render();}});
 new ResizeObserver(render).observe(canvas);return {open,close,turn,tilt,get yaw(){return yaw}};
}
