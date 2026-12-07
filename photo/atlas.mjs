// Shared fictional city geometry; not surveyed geography.
export const districts=[
{id:'north-housing',name:'北台地',subtitle:'団地・学校・生活施設',x:615,y:80,anchor:'north-court'},
{id:'west-lowland',name:'西低地',subtitle:'農地・堤防・集荷',x:108,y:320,anchor:'field-road'},
{id:'station',name:'汐継駅',subtitle:'東西鉄道・南北連絡',x:510,y:250,anchor:'station'},
{id:'station-south',name:'旧貨物線商業地',subtitle:'工房・小商い・公演',x:500,y:430,anchor:'junction'},
{id:'canal-market',name:'運河北岸市場',subtitle:'食堂・物流・水辺',x:270,y:518,anchor:'market-turn'},
{id:'east-recycling',name:'東工業地区',subtitle:'回収・加工・荷役',x:878,y:500,anchor:'industrial-turn'}
];
const colors={housing:'#dedbd0',commercial:'#d8c8b7',industrial:'#c8d0d1',civic:'#cad8d2',station:'#bdcdd5',market:'#d3cfbc'};
export function roads(g){const ns=new Map(g.nodes.map(n=>[n.id,n]));return g.edges.map(([a,b])=>{const p=ns.get(a),q=ns.get(b);const kind=(a==='station'||b==='station'||p.y===375&&q.y===375||p.x===501&&q.x===501)?'main':p.scene||q.scene?'access':'local';return {a,b,x:p.x,y:p.y,x2:q.x,y2:q.y,kind,width:{main:15,local:9,access:5}[kind]};});}
export function intersects(r,e){const p=e.width/2+3;return r.x<Math.max(e.x,e.x2)+p&&r.x+r.w>Math.min(e.x,e.x2)-p&&r.y<Math.max(e.y,e.y2)+p&&r.y+r.d>Math.min(e.y,e.y2)-p;}
export function footprints(g){const es=roads(g),out=[];const add=(id,x,y,w,d,h,kind,scene=null)=>{const r={id,x,y,w,d,h,kind,scene};if(x<0||y<0||x+w>1000||y+d>680||es.some(e=>intersects(r,e))||out.some(p=>x<p.x+p.w+2&&x+w>p.x-2&&y<p.y+p.d+2&&y+d>p.y-2))return false;out.push(r);return true;};
const sites=[['station',519,219,61,61,13,'station'],['club',312,312,50,29,8,'commercial'],['gallery',628,311,54,30,8,'commercial'],['meat',364,414,61,34,7,'commercial'],['salon',616,414,60,31,7,'commercial'],['dining',170,482,83,42,7,'market'],['discard-funeral',875,433,48,53,12,'industrial'],['relay-gym',348,106,64,36,8,'civic']];
for(const [id,x,y,w,d,h,k] of sites)if(!add(id,x,y,w,d,h,k,id))throw Error('Site intersects: '+id);
const group=(pre,x,y,cols,rows,dx,dy,w,d,h,kind)=>{for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const v=(i*17+j*31+x)%7;add(pre+'-'+i+'-'+j,x+i*dx,y+j*dy,w+(kind==='housing'?v:0),d,h+v%3,kind);}};
group('estate-west',267,49,3,2,42,20,33,12,15,'housing');
group('estate-center',523,43,4,2,34,22,26,13,19,'housing');
group('estate-east',718,48,5,3,42,30,32,15,13,'housing');
group('school',712,110,2,1,56,30,45,21,8,'civic');
group('north-lower',257,165,9,3,32,22,20,12,7,'housing');
group('east-north',705,174,8,3,31,23,20,13,9,'housing');
group('station-row',247,275,7,2,30,18,22,12,7,'commercial');
group('station-east-row',712,266,7,3,30,22,22,13,9,'commercial');
group('south-row',245,392,15,3,31,24,22,16,7,'commercial');
group('warehouse',735,397,4,3,43,40,32,26,13,'industrial');
group('canal-sheds',317,486,8,1,55,42,42,34,9,'market');
group('market-west',100,451,3,2,25,27,17,18,6,'market');
group('south-bank',100,641,20,1,42,20,28,20,7,'housing');
group('farm-sheds',70,250,3,1,27,20,20,14,5,'market');return out;}
export function drawAtlas(svg,base,g,aerial=false){const add=(t,a,l)=>base.append(svg(t,a,l));const path=(d,fill,stroke='none',sw=0,extra={})=>add('path',{d,fill,stroke,'stroke-width':sw,'stroke-linecap':'round','stroke-linejoin':'round',...extra});const rect=(x,y,w,h,fill,extra={})=>add('rect',{x,y,width:w,height:h,fill,...extra});const text=(x,y,t,extra={})=>add('text',{x,y,fill:aerial?'#f5f4e9':'#53665b','font-size':11,'font-weight':600,'paint-order':'stroke',stroke:aerial?'#37483f':'#f6f5ee','stroke-width':2.5,'stroke-linejoin':'round',...extra},t);
rect(0,0,1000,680,aerial?'#a8a99a':'#f3f2ec');
path('M0 0H1000V33L850 40 730 28 510 41 352 26 200 44 0 32Z',aerial?'#73886b':'#d6e5d0');
path('M0 62L220 69 240 154 224 250 241 329 178 435 0 446Z',aerial?'#a6b389':'#e5ebd2');
path('M0 446L178 435 216 453 190 540H0Z',aerial?'#778e68':'#d8e6d1');
rect(249,41,698,196,aerial?'#a9b2a3':'#e7ede4',{rx:5});rect(242,267,706,216,aerial?'#b9ac99':'#efe7dd',{rx:4});rect(713,389,264,150,aerial?'#9ca6a8':'#e4e9e9',{rx:4});rect(91,477,610,65,aerial?'#b2ac93':'#e9e9d9',{rx:4});
path('M0 568Q260 548 520 567T1000 548V622Q734 635 510 619T0 633Z',aerial?'#527b89':'#a8d2e7',aerial?'#466d78':'#92c4de',1);
path('M0 555Q260 536 520 553T1000 535','none',aerial?'#7b8f68':'#b8d0a9',8);
for(let j=0;j<7;j++)for(let i=0;i<4;i++){const x=10+i*41+(j%2)*4,y=81+j*49;if(x>145&&y>240)continue;rect(x,y,35,42,(aerial?['#9ba77b','#7c946e','#b3aa83','#91a17c']:['#dce6ca','#d1e1c2','#e9e4c9','#d7e4ce'])[(i+j*3)%4],{stroke:aerial?'#687d6a':'#c2d1b4','stroke-width':.6});if(aerial)for(let k=5;k<33;k+=5)path('M'+(x+k)+' '+(y+2)+'v38','none','#687b60',.35,{opacity:.6});}
rect(708,137,64,32,aerial?'#ab9b7a':'#e8dcbf',{rx:2,stroke:'#b8b29b','stroke-width':.5});rect(346,62,57,32,aerial?'#7c936f':'#c9dfc0',{rx:3});rect(528,286,49,40,aerial?'#a7a89d':'#e5e1d4',{rx:4});path('M533 294H572 M533 302H572 M533 310H572','none',aerial?'#888e83':'#c3c4b6',.7);
for(const e of roads(g)){const d='M'+e.x+' '+e.y+'L'+e.x2+' '+e.y2;path(d,'none',aerial?'#6f7770':'#c8cec5',e.width+2);path(d,'none',aerial?'#969d94':'#fff',e.width);if(e.kind==='main')path(d,'none',aerial?'#d0cbb3':'#d4d8cf',.75,{'stroke-dasharray':'5 5'});}
path('M0 250H1000','none',aerial?'#5e686a':'#c7cdcb',12);path('M0 247H1000 M0 253H1000','none',aerial?'#c1c6c0':'#778084',1.4);for(let x=4;x<1000;x+=10)path('M'+x+' 245v10','none',aerial?'#8e9389':'#9fa7a6',.5);
for(const b of footprints(g)){const {x,y,w,d,h,kind,id,scene}=b;if(aerial)rect(x+2,y+3,w,d,'#3d4c40',{opacity:.3,rx:1});const fill=aerial?{housing:'#b4b6ab',commercial:'#a99986',industrial:'#a2b2b4',civic:'#a6b3a5',station:'#a8b8bd',market:'#b5ae98'}[kind]:colors[kind];rect(x,y,w,d,fill,{rx:1,stroke:aerial?'#66766c':'#b6bdb5','stroke-width':scene?.9:.45,'data-building':'true','data-kind':kind,'data-height':h,'data-id':id});if(aerial){path('M'+(x+1)+' '+(y+d/2)+'h'+(w-2),'none','#e0ded1',.65);if(kind==='industrial')for(let k=6;k<w;k+=8)path('M'+(x+k)+' '+(y+2)+'v'+(d-4),'none','#758688',.45);}}
for(let x=30;x<970;x+=23){const y=550-8*Math.sin(x/160);add('circle',{cx:x,cy:y,r:2.4+(x%4)/4,fill:aerial?'#566f54':'#b4cda8',opacity:.85});}
for(const d of districts)text(d.x,d.y,d.name,{'font-size':d.id==='station'?13:15,'text-anchor':'middle','data-district-label':'true'});text(42,241,'東西鉄道',{'font-size':10});text(45,603,'汐継運河',{'font-size':16,fill:aerial?'#e4eef0':'#4885a0',stroke:aerial?'#527b89':'#a8d2e7'});text(503,364,'駅南通り',{'font-size':9,'font-weight':400});text(907,365,'工業地通り',{'font-size':9,'font-weight':400});text(951,28,'↑ N',{'font-size':13});}
