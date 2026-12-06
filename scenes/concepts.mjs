import {evening,makeEvening} from './evening.mjs';
import {polish} from './polish.mjs';
// Three provisional spatial studies. Units: metres, Z-up. No private model data.
export const concepts=[
 evening,
 {id:'nature',name:'A · 水と岩の街',summary:'岩壁と水路の間に、人間の小さな営みが続く。',sky:[0x466d8d,0xc1d6cf],fog:0x91a9ad,sun:0xffe1bd,water:0x7fbbc0,ground:'#84938a'},
 {id:'festival',name:'B · 祝祭の街',summary:'真剣な舞台と奇妙な遊びが、同じ街路に並ぶ。',sky:[0x3b4169,0xe6a78a],fog:0x9c8f99,sun:0xffbf84,water:0xc7a294,ground:'#9e8e7f'},
 {id:'memory',name:'C · 時間の街',summary:'古い構造を使い直し、今の生活を重ねる。',sky:[0x505d76,0xcbb8a0],fog:0xa29f9c,sun:0xf4d0a2,water:0xa09c8e,ground:'#8b8176'},
 {id:'baseline',name:'旧版 · District 01',summary:'従来の比較用模型。'}
];
export function makeWorld(id){
 if(id==='evening')return makeEvening();
 const p=concepts.find(c=>c.id===id);if(!p||id==='baseline')throw Error('unknown concept');
 const O=[],V=[];let seed=131+concepts.indexOf(p)*111;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const q=n=>Math.round(n*1000)/1000;
 const add=(kind,name,pos,size,color,extra={})=>O.push({kind,name,pos:pos.map(q),size:size.map(q),color,...extra});
 const B=(n,x,y,z,a,b,c,col,e={})=>add('box',n,[x,y,z],[a,b,c],col,e);
 const C=(n,x,y,z,r,h,col,e={})=>add('cylinder',n,[x,y,z],[r,r,h],col,e);
 const S=(n,x,y,z,a,b,c,col,e={})=>add('sphere',n,[x,y,z],[a,b,c],col,e);
 const R=(n,x,y,z,a,b,c,col,e={})=>add('rock',n,[x,y,z],[a,b,c],col,e);
 const T=(n,x,y,z,r,t,col,e={})=>add('torus',n,[x,y,z],[r,t,0],col,e);
 const K=(n,x,y,z,r,h,col,e={})=>add('cone',n,[x,y,z],[r,r,h],col,e);
 const beam=(n,a,b,r,col)=>{const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],len=Math.hypot(dx,dy,dz);C(n,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,len,col,{rot:[0,Math.acos(dz/len),Math.atan2(dy,dx)]})};
 const arch=(n,x,y,z,r,d,heading,col)=>{for(let i=0;i<15;i++){const a=(i+.5)*Math.PI/15;B(n,x+Math.cos(a)*r*Math.cos(heading),y+Math.cos(a)*r*Math.sin(heading),z+Math.sin(a)*r,2*r*Math.sin(Math.PI/30)+.06,d,.5,col,{rot:[0,-(a+Math.PI/2),heading]})}};
 const view=(id,title,description,eye,target,walk)=>V.push({id,title,description,eye,target,walk});
 const wood='#61483b',metal='#424c50',light='#ffd19b';
 function lamp(x,y,z=0,col=metal){C('Lamp pole',x,y,z+1.2,.065,2.4,col);S('Lamp',x,y,z+2.4,.13,.13,.2,light,{emission:1.4,glow:true})}
 function person(x,y,z=0,kind=0,angle=0){const h=1.45+rand()*.32,coat=['#455c67','#af784c','#9a5265','#65734d','#ddd0ac'][kind%5];S('Head',x,y,z+h-.11,.11,.105,.13,['#a67856','#d3ad8b','#805844'][kind%3]);S('Coat',x,y,z+h*.59,.20,.13,h*.24,coat);for(let s of [-1,1]){beam('Leg',[x+s*.095,y,z+.06],[x+s*.07,y,z+h*.43],.064,'#3f4548');beam('Arm',[x+s*.17,y,z+h*.73],[x+s*.24,y+.10*Math.sin(angle),z+h*.43],.06,coat)}}
 function tree(x,y,z=0,s=1,dry=false){beam('Trunk',[x,y,z],[x+.2*s,y,z+2.3*s],.14*s,wood);for(let j=0;j<7;j++){const a=j*2.4,r=(.4+rand()*.9)*s,zz=z+(1.9+rand()*1.2)*s;beam('Branch',[x,y,z+1.4*s],[x+Math.cos(a)*r,y+Math.sin(a)*r,zz],.055*s,wood);R('Crown',x+Math.cos(a)*r,y+Math.sin(a)*r,zz,.8*s,.7*s,.65*s,dry?['#a8885e','#b7a079','#9c7754'][j%3]:['#52694e','#718361','#415e50'][j%3],{rot:[rand()*.5,rand()*.5,a]})}}
 function stall(x,y,color,orientation=0){const z=0;for(let a of [-1,1])for(let b of [-1,1])C('Stall post',x+a*1.25,y+b*.85,1.35,.065,2.7,wood);B('Stall counter',x,y,.92,2.5,1.35,.16,wood);for(let j=0;j<5;j++)B('Canvas strip',x-1.2+j*.6,y,2.65+(j%2)*.04,.61,2.3,.1,j%2?color:'#d4c4a4',{rot:[.08,0,0]});for(let j=0;j<5;j++)S('Ceramic or produce',x-1+j*.47,y,.99,.15,.15,.2,['#d49a52','#7e9963','#b75b48'][j%3]);person(x,y+.65,0,Math.floor(rand()*5))}
 function study(x,y,style){const pale=style==='nature'?'#a4a59b':style==='festival'?'#c2a389':'#988a75';B('Study platform',x,y,.12,10,7,.24,pale);B('Study rear',x,y-3.3,1.8,10,.35,3.6,pale,{solid:true});for(let s of [-1,1]){B('Study side',x+s*4.8,y-1,1.8,.4,4.5,3.6,pale,{solid:true});C('Veranda support',x+s*4.6,y+3.1,1.9,.15,3.8,style==='nature'?wood:metal)}B('Study roof',x,y,3.85,10.5,7.4,.3,style==='festival'?'#a75146':style==='memory'?'#525b5d':'#526258');B('Woven rug',x,y,.26,4.4,3.6,.035,'#74756b');B('Writing table',x,y+1.0,1.06,3.2,.9,.16,wood);for(let s of [-1,1])for(let t of [-1,1])B('Table leg',x+s*1.35,y+1+t*.3,.61,.11,.11,.9,wood);B('Notebook',x-.5,y+1,1.16,.5,.35,.035,'#e4d9bc',{rot:[0,0,.2]});C('Desk cup',x+.9,y+1,1.26,.13,.2,'#a7704b');B('Chair seat',x,y-.35,.68,.7,.65,.15,wood);B('Chair back',x,y-.62,1.03,.7,.1,.75,wood);for(let s of [-1,1])for(let t of [-1,1])B('Chair leg',x+s*.26,y-.35+t*.24,.38,.08,.08,.6,wood);for(let side of [-1,1])for(let row=0;row<4;row++){const z=.45+row*.68;B('Bookshelf',x+side*2.65,y-2.95,z,3.6,.45,.1,wood);for(let j=0;j<15;j++){const h=.27+rand()*.28;B('Book',x+side*2.65-1.6+j*.22,y-2.89,z+.07+h/2,.17,.25,h,['#8c6253','#c2aa78','#4e7379','#716d58'][j%4])}}}
 function facade(n,x,y,w,d,h,col,roof){B(n,x,y,h/2,w,d,h,col,{solid:true});B(n+' roof',x,y,h+.15,w+.5,d+.5,.3,roof);for(let z=1.7;z<h-.6;z+=2.6)for(let i=0;i<Math.floor(w/2.1);i++){const xx=x-w/2+1.1+i*2.1;for(let s of [-1,1]){B('Recessed window surround',xx,y+s*(d/2+.03),z,1.2,.12,1.45,wood);B('Window',xx,y+s*(d/2+.1),z,1,.09,1.24,rand()<.4?'#e3bd86':'#52747c',{emission:.25})}}}
 // Accessible flat prototype routes. Scenes differ in geometry, not just palette.
 B('Settlement ground',0,2,-.35,76,82,.7,p.ground);
 B('Water beyond',0,0,-.75,260,260,.1,'#4b7e86',{surface:'water'});
 study(0,-30,id);
 view('study','水辺の書斎','机と外の世界を眺める。',[0,-30.5,1.85],[0,14,5],[0,-30.4,1.9]);
 view('overlook','全景','街全体の構造を比較する。',[42,-49,31],[0,5,5],[10,-30,1.65]);
 if(id==='nature'){
   // Asymmetric, overpowering landscape; modest timber structures, working water.
   for(let i=0;i<19;i++){const a=.12+i*.15,rr=49+rand()*15,h=22+rand()*34;R('Basalt massif',Math.cos(a)*rr,Math.sin(a)*rr,h*.33,12+rand()*12,12+rand()*10,h,['#5c6d6c','#77837c','#465d61'][i%3],{rot:[rand()*.2,rand()*.3,a]});R('High exposed stone',Math.cos(a)*rr,Math.sin(a)*rr,h*.95,7+rand()*5,8,8,'#b7c4bb')}
   for(let i=0;i<12;i++){let x=-32+i*5.6;R('Shore boulder',x,39,2,3+rand()*2,4,3+rand()*5,'#65716b',{rot:[0,.3,rand()]})}
   for(let s of [-1,1]){const x=s*24;for(let j=0;j<5;j++){const y=-12+j*9;facade('Timber and stone house',x+(j%2)*s*2,y,7,6,3.8+(j%3)*1.5,'#9b9b89','#425951');for(let k=0;k<3;k++)B('Timber cladding',x-2+k*2,y-3.15,2,.14,.18,3.4,wood);tree(x-s*5,y+2,0,1.1)}}
   // Water channel and mill, visible production.
   B('Working watercourse',-12,16,.025,2.1,38,.05,'#4e8892',{surface:'water'});for(let s of [-1,1])B('Channel edge',-12+s*1.25,16,.22,.28,38,.44,'#777e73');
   for(let i=0;i<3;i++){const y=22+i*4;B('Waterfall face',-12,y,2+i*.85,2,.2,4+i*1.7,'#93c5c4',{emission:.12});B('Upper catchment',-12,y+1,3.9+i*1.7,3,3,.3,'#667975')}
   for(let i=0;i<12;i++){const a=i*Math.PI/6;beam('Mill spoke',[-15,8,2.9],[-15,8+Math.cos(a)*2.4,2.9+Math.sin(a)*2.4],.09,wood)}T('Water wheel',-15,8,2.9,2.4,.13,wood,{rot:[0,Math.PI/2,0]});
   for(let i=0;i<5;i++)stall(-19,-10+i*5,['#a68c56','#6e8b79'][i%2]);
   C('Shore meeting circle',3,4,.1,8,.2,'#b4b6a4');for(let i=0;i<12;i++){const a=i*Math.PI/6;B('Rough seating',3+6*Math.cos(a),4+6*Math.sin(a),.38,1.8,.65,.5,'#8e9587',{rot:[0,0,a+Math.PI/2]})}
   for(let i=0;i<12;i++){const x=10+rand()*9,y=15+rand()*13;tree(x,y,0,.75+rand()*.6)}
   // Observatory without imperial silhouette: exposed slender frame.
   C('Open viewing deck',4,29,.23,6,.46,'#a6ada2');for(let i=0;i<6;i++){const a=i*Math.PI/3,x=4+4.5*Math.cos(a),y=29+4.5*Math.sin(a);beam('Viewing frame',[x,y,.5],[4,29,7],.12,metal)}
   T('Sky instrument',4,29,4.8,2.6,.08,metal,{rot:[.7,.4,0]});
   view('forum','水辺の広場','岩壁の下にある小さな集まり。',[4,-6,2.2],[3,4,2],[4,-6,1.65]);
   view('market','水車と市場','水と生産が同じ風景にある。',[-7,-8,2.5],[-17,10,2],[-7,-8,1.65]);
   view('ascent','水の来る道','水路の先を辿る。',[-7,12,2.5],[-12,31,5],[-7,12,1.65]);
   view('observatory','岩壁の観測所','自然の大きさに向き合う。',[11,21,2.5],[4,29,5],[11,21,1.65]);
 }else if(id==='festival'){
   // Lightweight inhabited frames, sharp fabric silhouettes, public craft.
   for(let i=0;i<10;i++){const s=i<5?-1:1,j=i%5,x=s*(22+(j%2)*3),y=-10+j*8;facade('Mixed-use workshop',x,y,7,6,5+rand()*5,['#bc9071','#baae91','#8b9c98'][j%3],['#994c48','#416c73','#c39350'][j%3]);for(let k=0;k<3;k++)B('Painted facade panel',x-2+k*2,y-3.18,2.3,1.4,.12,2.1,['#cc7d46','#507b88','#b55968'][(j+k)%3]);}
   for(let s of [-1,1])for(let j=0;j<5;j++)stall(s*15,-10+j*5,['#a74952','#d3a14d','#497884','#9c6b92'][j%4]);
   // Open stage and off-centre canopy supported by steel frames; no civic palace.
   C('Round performance deck',0,4,.28,6,.56,'#55546b');for(let j=0;j<10;j++){const a=j*Math.PI/5,x=7*Math.cos(a),y=4+7*Math.sin(a);beam('Stage mast',[x,y,0],[x*.72,4+(y-4)*.72,8+(j%2)*2],.13,metal);beam('Canopy cable',[x*.72,4+(y-4)*.72,8+(j%2)*2],[0,4,10],.04,metal)}
   for(let j=0;j<12;j++){const a=j*Math.PI/6;B('Painted radial banner',Math.cos(a)*4.2,4+Math.sin(a)*4.2,7.8,.55,5,.09,['#b34f67','#d5ac5f','#5b8d99'][j%3],{rot:[0,.3,a+Math.PI/2]});}
   for(let row=0;row<2;row++)for(let i=0;i<13;i++){const a=Math.PI*.95+i*Math.PI*.10,r=8+row*1.25;B('Audience bench',Math.cos(a)*r,4+Math.sin(a)*r,.25+row*.14,1.55,.6,.45,wood,{rot:[0,0,a+Math.PI/2]})}
   // Handmade absurd puppet: a large patchwork bird on a wheeled cart.
   B('Puppet cart',10,13,.55,4.5,2.3,.45,wood);for(let s of [-1,1])for(let t of [-1,1])C('Cart wheel',10+s*1.5,13+t*1.2,.4,.43,.18,metal,{rot:[Math.PI/2,0,0]});S('Bird puppet body',10,13,2.3,2.1,1.3,1.3,'#cfb477');S('Bird neck',11.4,13,3.8,.55,.55,1.6,'#d5c698',{rot:[0,.28,0]});S('Bird head',11.8,13,5.0,.75,.6,.6,'#d4c291');S('Orange beak',12.55,13,4.92,.65,.45,.23,'#d17c37');for(let s of [-1,1]){S('Puppet eye',11.95,13+s*.51,5.13,.17,.12,.17,'#26333f');S('Patchwork wing',9.8,13+s*1.0,2.4,1.3,.27,.75,s>0?'#a75c70':'#4f8190')}
   for(let i=0;i<11;i++){const x=-27+i*5.4;lamp(x,20);if(i%2===0)tree(x,25,0,.8)}
   for(let j=0;j<16;j++){const x=-12+j*1.5;beam('Festival string',[x,-3,5.2],[x+1.5,-3,5.2],.025,metal);B('Cloth pennant',x,-3,4.8,.68,.07,.66,['#d3a84e','#b74f62','#55858b'][j%3],{rot:[0,0,(j%3)*.08]})}
   for(let i=0;i<12;i++){const x=-10+i*1.8;person(x,8+rand()*4,0,i)}
   view('forum','開いた舞台','正面も裏側も街の延長にある。',[1,-7,2.2],[0,4,4],[1,-7,1.65]);
   view('market','雑貨と工房','布、木、手作りの色が混ざる通り。',[-8,-10,2.2],[-15,5,2],[-8,-10,1.65]);
   view('ascent','祝祭の道','奇妙な人形や遊びが街の景観になる。',[4,7,2.4],[10,13,3],[4,7,1.65]);
   view('observatory','夜の集会場','劇場の向こうに人々が集まる。',[0,22,2.2],[0,4,4],[0,22,1.65]);
 }else{
   // Old foundations with visibly distinct repairs and lightweight additions.
   for(let s of [-1,1])for(let j=0;j<5;j++){const x=s*(22+(j%2)*3),y=-11+j*8,h=5+j*.9;facade('Inherited masonry',x,y,8,7,h,['#8c8171','#a49780','#aa9a83'][j%3],'#66655b');B('New roof room',x+s*.8,y,h+1.2,5,4.8,2.3,'#6e8b8a');for(let k=0;k<4;k++){const xx=x-3+k*2;B('Old stone joint',xx,y-3.58,1.9,.08,.11,3.4,'#c0ae93');B('Contemporary window',xx,y-2.46,h+1.2,1.2,.09,1.6,'#a9c2b9',{emission:.18})}for(let z=1.2;z<h;z+=1.4)B('Weathered masonry course',x,y-3.56,z,8,.08,.035,'#655f56');}
   for(let s of [-1,1])for(let j=0;j<4;j++){const x=s*12,y=2+j*7;B('Surviving pillar',x,y,3,.9,1,6,'#aa9a80',{solid:true});if(j<3)arch('Inherited stone arch',x,y+3.5,3.2,3.5,.85,Math.PI/2,'#b3a58b');B('Modern splice plate',x,y,3.7,1.1,1.1,.16,metal);}
   B('Archive pedestrian bridge',0,22,7.15,25,2.6,.42,'#66787a');for(let s of [-1,1]){B('Bridge railing',0,22+s*1.2,7.85,25,.08,1,metal);for(let x=-12;x<=12;x+=2)beam('Bridge hanger',[x,22+s*1.1,7.4],[x,22+s*1.1,8.5],.035,metal)}
   // Public table and fragmented old circular foundation.
   C('Old foundation',0,4,.12,7.5,.24,'#a79b86');
   for(let i=0;i<19;i++){const a=i*Math.PI*2/24,x=7*Math.cos(a),y=4+7*Math.sin(a);B('Fragmented wall',x,y,.55+(i%3)*.14,1.7,.6,1.1+(i%3)*.28,'#938571',{rot:[0,0,a+Math.PI/2]})}
   for(let i=0;i<3;i++){const x=-3+i*3;B('Shared work table',x,4,.95,2.2,1.2,.16,wood);for(let j=0;j<4;j++)B('Archive folio',x-.8+j*.5,4,1.06,.38,.28,.06,['#b59b6d','#647d7b'][j%2]);person(x,3,0,i);person(x,5,0,i+2)}
   for(let i=0;i<4;i++)stall(-17,-9+i*6,['#8d6b51','#687e75'][i%2]);
   // Open stacks with old stones repurposed as shelves, new roof modules.
   for(let s of [-1,1])for(let j=0;j<4;j++){let x=s*5,y=30+j*2.0;B('Archive wall segment',x,y,1.9,.4,1.8,3.8,'#a69a85',{solid:true});for(let k=0;k<3;k++){B('Open shelf',x-s*.45,y,.65+k*.9,.65,1.75,.1,wood);for(let b=0;b<7;b++)B('Public book',x-s*.52,y-.7+b*.22,.86+k*.9,.3,.17,.35,['#946b57','#647c79','#c1a97d'][b%3])}}
   for(let j=0;j<5;j++){let y=29+j*2.5;beam('Archive canopy frame',[-5.5,y,4.2],[5.5,y,4.2],.12,metal);B('Translucent-looking roof panel',0,y,4.35,11,1.5,.15,'#8ea8a0')}
   for(let i=0;i<8;i++)tree(-30+i*8,37,0,.9,true);
   view('forum','記憶の広場','古い基礎を囲み、今の人々が作業する。',[2,-6,2.2],[0,4,1.5],[2,-6,1.65]);
   view('market','修繕の街路','古い石と新しい材料が接する。',[-8,-10,2.2],[-16,5,3],[-8,-10,1.65]);
   view('ascent','時代の継ぎ目','古いアーチと新しい橋。',[0,12,2.5],[0,24,6],[0,12,1.65]);
   view('observatory','開架の回廊','日常の記録が人の手で引き継がれる。',[0,25,2.2],[0,36,2],[0,25,1.65]);
 }
 for(let i=0;i<12;i++){const x=(rand()-.5)*15,y=-20+rand()*45;if(Math.abs(x)<2&&y<-26)continue;person(x,y,0,i)}
 for(let s of [-1,1])for(let i=0;i<5;i++)lamp(s*8,-20+i*10);
 view('archive','街の入口','街へ歩いて戻る。',[8,-23,2.2],[0,8,3],[8,-23,1.65]);
 return polish({schema:1,version:3,concept:id,title:p.name,palette:{sky:'#536f82',fog:'#a3a9a5'},atmosphere:p,walkBounds:{x:36,minY:-38,maxY:40},views:V,objects:O});
}
