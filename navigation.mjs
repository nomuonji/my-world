// Spatial collision and route checks shared by runtime and tests for concept scenes.
// X/Y are world metres, Z is up. Navigation is intentionally on the ground level.
const R=.24, CELL=4, HEIGHT=1.65;
const furniture=/^(Writing table|Chair seat|Chair back|Study rear|Study side|Veranda support|Veranda planter|Stall counter|Stall post|Rough seating|Audience bench|Puppet cart|Shared bench seat|Small outdoor table|Low masonry remnant|Reused timber seat|Shared work table|Fragmented wall|Planter rim|Lamp pole|Channel edge)$/;
export function createNavigation(w){
 if(!w.walkBounds)throw Error('concept navigation requires walkBounds');
 const bounds=w.walkBounds, grid=new Map(), obstacles=[];
 const floor=(x,y)=>{
  if(w.concept==='evening'){if(Math.abs(x)<5&&y>-19&&y<-13)return .12;if(x>=11.5&&x<=16.5&&y>=6.25&&y<=9.75)return .25;if(x>=8.5&&x<11.5&&Math.abs(y-8)<.75)return (x-8.5)/12;return 0;}
  if(Math.abs(x)<5&&y>-33.5&&y<-26.5)return .24;
  if(w.concept==='festival'&&Math.hypot(x,y-4)<6)return .56;
  if(w.concept==='memory'&&Math.hypot(x,y-4)<7.5)return .24;
  if(w.concept==='nature'&&Math.hypot(x-3,y-4)<8)return .2;
  if(w.concept==='nature'&&Math.hypot(x-4,y-29)<6)return .46;
  return 0;
 };
 for(const o of w.objects){
  if(!o.solid&&!furniture.test(o.name)&&o.name!=='Working watercourse')continue;
  if(o.kind!=='box'&&o.kind!=='cylinder')continue;
  const [x,y,z]=o.pos,[a,b,h]=o.size,angle=o.rot?.[2]||0,water=o.name==='Working watercourse';
  const box=o.kind==='box',rx=box?a/2:a,ry=box?b/2:b;
  const span=box?Math.hypot(rx,ry)+R:Math.max(rx,ry)+R;
  const record={x,y,z,rx,ry,h,angle,box,water,name:o.name};obstacles.push(record);
  for(let i=Math.floor((x-span)/CELL);i<=Math.floor((x+span)/CELL);i++)for(let j=Math.floor((y-span)/CELL);j<=Math.floor((y+span)/CELL);j++){const k=i+','+j;if(!grid.has(k))grid.set(k,[]);grid.get(k).push(record)}
 }
 function clear(x,y){
  if(Math.abs(x)>bounds.x-R||y<bounds.minY+R||y>bounds.maxY-R)return false;
  const z=floor(x,y);
  for(const o of grid.get(Math.floor(x/CELL)+','+Math.floor(y/CELL))||[]){
   if(!o.water&&(o.z+o.h/2<z+.08||o.z-o.h/2>z+HEIGHT+.15))continue;
   const dx=x-o.x,dy=y-o.y;
   if(!o.box){if(Math.hypot(dx,dy)<Math.max(o.rx,o.ry)+R)return false;continue}
   const c=Math.cos(o.angle),s=Math.sin(o.angle),px=Math.abs(dx*c+dy*s),py=Math.abs(-dx*s+dy*c);
   if(Math.hypot(Math.max(0,px-o.rx),Math.max(0,py-o.ry))<R)return false;
  }
  return true;
 }
 function canStep(x,y,nx,ny){
  const dist=Math.hypot(nx-x,ny-y),n=Math.max(1,Math.ceil(dist/.12));let prev=floor(x,y);
  for(let i=1;i<=n;i++){const xx=x+(nx-x)*i/n,yy=y+(ny-y)*i/n,z=floor(xx,yy);if(!clear(xx,yy)||Math.abs(z-prev)>.6)return false;prev=z}
  return true;
 }
 function move(x,y,dx,dy){
  if(canStep(x,y,x+dx,y+dy))return [x+dx,y+dy];
  let nx=x,ny=y;if(dx&&canStep(nx,ny,nx+dx,ny))nx+=dx;if(dy&&canStep(nx,ny,nx,ny+dy))ny+=dy;return [nx,ny];
 }
 function spawn(p){
  if(clear(p[0],p[1]))return [p[0],p[1],floor(p[0],p[1])+HEIGHT];
  for(let r=.25;r<=3;r+=.25)for(let i=0;i<32;i++){const a=i*Math.PI/16,x=p[0]+Math.cos(a)*r,y=p[1]+Math.sin(a)*r;if(clear(x,y))return [x,y,floor(x,y)+HEIGHT]}
  throw Error('No safe spawn near viewpoint');
 }
 return {floor,clear,canStep,move,spawn,obstacles};
}
