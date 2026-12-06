// Ray checks for the actual scene, not just walkable positions.
export function boxHit(origin,target,o){
 if(o.kind!=='box')return false;
 const inv=p=>{let [x,y,z]=p.map((v,i)=>v-o.pos[i]);const [a,b,c]=o.rot||[0,0,0];
 [x,y]=[Math.cos(c)*x+Math.sin(c)*y,-Math.sin(c)*x+Math.cos(c)*y];
 [x,z]=[Math.cos(b)*x-Math.sin(b)*z,Math.sin(b)*x+Math.cos(b)*z];
 [y,z]=[Math.cos(a)*y+Math.sin(a)*z,-Math.sin(a)*y+Math.cos(a)*z];return [x,y,z]};
 const p=inv(origin),q=inv(target),d=q.map((v,i)=>v-p[i]);let lo=0,hi=.995;
 for(let i=0;i<3;i++){const r=o.size[i]/2;if(Math.abs(d[i])<1e-9){if(Math.abs(p[i])>r)return false;continue;}const a=(-r-p[i])/d[i],b=(r-p[i])/d[i];lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));if(lo>hi)return false;}return hi>=0&&lo<=.995;
}
export function blockers(w,origin,target,ignore=()=>false){return w.objects.filter(o=>!ignore(o)&&boxHit(origin,target,o)).map(o=>o.name);}
