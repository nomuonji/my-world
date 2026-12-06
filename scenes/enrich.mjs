export function enrich(base){
 const w=JSON.parse(JSON.stringify(base)),O=w.objects;
 const P={ivory:"#e3d3b4",stone:"#b7a991",bronze:"#96734d",roof:"#345c62",wood:"#70513b",leaf:"#526e50",pink:"#c5858b",water:"#35616d",light:"#ffd29a"};
 let seed=726;const rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
 const q=n=>Math.round(n*1000)/1000;
 const add=(kind,name,x,y,z,a,b,c,color,extra={})=>O.push({kind,name,pos:[x,y,z].map(q),size:[a,b,c].map(q),color,...extra});
 const B=(n,x,y,z,a,b,c,color,extra={})=>add("box",n,x,y,z,a,b,c,color,extra);
 const C=(n,x,y,z,r,h,color,extra={})=>add("cylinder",n,x,y,z,r,r,h,color,extra);
 const S=(n,x,y,z,a,b,c,color,extra={})=>add("sphere",n,x,y,z,a,b,c,color,extra);
 const T=(n,x,y,z,r,t,color,extra={})=>add("torus",n,x,y,z,r,t,0,color,extra);
 const K=(n,x,y,z,r,h,color,extra={})=>add("cone",n,x,y,z,r,r,h,color,extra);
 function column(n,x,y,z,h,r=.22){C(n+" shaft",x,y,z+h/2,r,h,P.ivory);C(n+" plinth",x,y,z+.12,r*1.5,.24,P.stone);C(n+" capital",x,y,z+h-.12,r*1.5,.24,P.stone)}
 function arch(n,x,y,z,r,d,heading=0,t=.23,color=P.ivory){for(let i=0;i<13;i++){const a=(i+.5)*Math.PI/13;B(n,x+Math.cos(heading)*Math.cos(a)*r,y+Math.sin(heading)*Math.cos(a)*r,z+Math.sin(a)*r,2*r*Math.sin(Math.PI/26)+.04,d,t,color,{rot:[0,-(a+Math.PI/2),heading]})}}
 function tree(x,y,z=0,pink=false,s=1){C("Tree trunk",x,y,z+1.1*s,.15*s,2.2*s,P.wood);for(let i=0;i<7;i++){const a=i*2.4,r=i?(.4+rand()*.55)*s:0,k=(.6+rand()*.5)*s;S("Foliage",x+Math.cos(a)*r,y+Math.sin(a)*r,z+(2.25+rand()*.8)*s,k,k,k*.8,pink?[P.pink,"#d6a2a0","#ae7585"][i%3]:[P.leaf,"#688257","#3d6250"][i%3])}}
 function planter(x,y,z=0,pink=false){C("Garden planter",x,y,z+.22,.86,.44,P.stone);C("Planter soil",x,y,z+.46,.78,.05,"#4c493a");tree(x,y,z+.5,pink,.77)}
 function lamp(x,y,z=0,h=2.7){C("Bronze lamp post",x,y,z+h/2,.07,h,P.bronze);S("Warm lantern",x,y,z+h,.16,.16,.23,P.light,{emission:1.8,glow:true});K("Lantern cap",x,y,z+h+.25,.2,.17,P.roof)}
 for(const o of O){if(/North bank|South bank/.test(o.name))o.color="#858b7e";if(o.name==="Canal"||o.name==="Forum basin"){o.surface="water";o.color=P.water}if(o.solid)o.color=/Market/.test(o.name)?"#aa9b81":/Residential/.test(o.name)?"#878376":"#b4aa95";if(o.name.includes(" roof"))o.color=P.roof;if(o.name==="Observatory drum")o.color=P.stone;if(o.name==="Observatory copper dome")o.color="#41767a";if(o.name==="Forum paving"||o.name==="Avenue")o.color="#c4b89f";if(o.name==="Amber lantern")o.glow=true}
 B("Outer sea",0,0,-1.4,500,500,.12,P.water,{surface:"water"});
 for(let i=0;i<27;i++){const a=.03*Math.PI+i*.94*Math.PI/26,r=108+rand()*42,h=10+rand()*25;K("Distant ridge",Math.cos(a)*r,Math.sin(a)*r,h/2-1,13+rand()*18,h,["#637b7d","#536b73","#82928a"][i%3])}
 for(const o of O.filter(o=>o.solid&&o.kind==="box").slice()){
  const [x,y,z]=o.pos,[a,d,h]=o.size,top=z+h/2,low=z-h/2;
  B(o.name+" cornice",x,y,top-.2,a+.65,d+.65,.4,P.ivory);B(o.name+" plinth",x,y,low+.14,a+.3,d+.3,.28,P.stone);
  for(let k=1;k<Math.floor(h/2.7);k++)B("Stone belt",x,y,low+k*2.65,a+.16,d+.16,.13,P.ivory);
  for(const s of [-1,1])for(const dx of [-a/2+.18,a/2-.18])B("Pilaster",x+dx,y+s*(d/2+.1),low+h/2,.33,.25,h,P.ivory);
  if(!/Market/.test(o.name)){B("Roof terrace",x,y,top+.42,a-.6,d-.6,.22,P.stone);for(const s of [-1,1]){B("Roof rail",x+s*(a/2-.18),y,top+.82,.18,d,.7,P.stone);B("Roof rail",x,y+s*(d/2-.18),top+.82,a,.18,.7,P.stone)}if(h>7)for(let j=0;j<3;j++){const xx=x-a/3+j*a/3;C("Roof planter",xx,y,top+.72,.5,.45,P.stone);S("Roof foliage",xx,y,top+1.35,.65,.65,.8,P.leaf)}}
 }
 for(let i=0;i<16;i++){const a=i*Math.PI/8,b=(i+1)*Math.PI/8;if(Math.abs(Math.sin(a))>.98||Math.abs(Math.sin(b))>.98)continue;const x=13*Math.cos(a),y=1+13*Math.sin(a),u=13*Math.cos(b),v=1+13*Math.sin(b);arch("Forum arcade",(x+u)/2,(y+v)/2,3.0,Math.hypot(u-x,v-y)/2,.55,Math.atan2(v-y,u-x),.3)}
 for(let i=0;i<28;i++){const a=i*2*Math.PI/28;if(Math.abs(Math.sin(a))>.94)continue;for(let k=0;k<2;k++){const r=7.4+k*1.1;B("Forum tiered bench",Math.cos(a)*r,1+Math.sin(a)*r,.75+k*.2,1.4,.62,.48,P.stone,{rot:[0,0,a+Math.PI/2]})}}
 for(let i=0;i<6;i++){const a=i*Math.PI/3;T("Forum brass inlay",0,1,.57,5.3+i*.17,.014,P.bronze);lamp(Math.cos(a)*11.5,1+Math.sin(a)*11.5,.48,1.6)}
 for(const x of [-5.2,5.2]){column("Gateway",x,15.4,0,5.1,.42);B("Gateway base",x,15.4,.36,1.7,1.7,.72,P.stone)}arch("Gateway vault",0,15.4,4.8,5.2,.9,0,.65);
 for(const y of [-28.3,-15.35])for(let i=0;i<21;i++){const x=-48+i*4.8;if(Math.abs(x)<5)continue;B("Canal stone pier",x,y,.6,.75,.8,1.2,P.stone);if(i%3===0)lamp(x,y+(y<-20?-1:1))}
 for(let i=0;i<9;i++)for(const s of [-1,1]){const y=-28+i*1.5;B("Bridge coping",s*3.3,y,.55,.45,1.45,.22,P.ivory);C("Bridge baluster",s*3.3,y,1,.09,.9,P.ivory)}
 for(let i=0;i<5;i++){const y=-9+i*5.4;for(const dy of [-1.75,1.75])column("Market arcade", -18.9,y+dy,0,3.55,.15);arch("Market arch",-18.9,y,1.95,1.75,.28,Math.PI/2,.15);for(let j=0;j<6;j++){const h=.16+rand()*.26;C("Ceramic vessel",-19.9,y-1.2+j*.42,1.45+h/2,.12+rand()*.08,h,["#ab6575","#4b7670",P.ivory,P.bronze][j%4])}}
 for(let i=0;i<20;i++){const a=i*Math.PI/10,b=(i+1)*Math.PI/10,x=7.6*Math.cos(a),y=43+7.6*Math.sin(a),u=7.6*Math.cos(b),v=43+7.6*Math.sin(b);arch("Observatory arcade",(x+u)/2,(y+v)/2,6.95,Math.hypot(u-x,v-y)/2,.38,Math.atan2(v-y,u-x),.2)}
 for(let i=0;i<7;i++){const x=-27+i*9;planter(x,30,3.7,i%2===0);if(i%2===0)planter(x,51,3.7,false)}
 for(const s of [-1,1]){const x=s*19;for(let j=-2;j<=2;j++){column("Hall portico",x+j*2.4,33.4,3.7,4.2,.25);if(j<2)arch("Hall arch",x+j*2.4+1.2,33.4,6.25,1.2,.35,0,.18)}B("Hall entablature",x,33.4,8,12.5,1.05,.35,P.ivory);B("Hall canopy",x,34.4,8.3,13,3.2,.35,P.roof)}
 // Open-front study: a usable, furnished interior overlooking the city.
 const y=-42;B("Study floor",0,y,.19,16,11,.38,P.stone);B("Study rug",0,y,.395,6.8,5.2,.035,"#66776f");B("Study rear wall",0,y-5.4,2.7,16,.5,5.4,P.stone,{solid:true});
 for(const s of [-1,1]){B("Study side wall",s*7.75,y,2.7,.5,11,5.4,P.stone,{solid:true});for(let j=0;j<4;j++)B("Study pilaster",s*7.4,y-3.8+j*2.5,2.8,.35,.35,5.2,P.ivory)}
 B("Study roof",0,y,5.65,16.6,11.6,.4,P.roof);
 for(let j=-3;j<=2;j++){const x=(j+.5)*2.5;column("Study loggia",x,y+5.1,.38,4.8,.15);if(j<2)arch("Study loggia arch",x+1.25,y+5.1,3.8,1.25,.32,0,.22)}
 for(const s of [-1,1]){const x=s*4.5;B("Bookcase back",x,y-5.05,2.2,4.3,.18,3.8,P.wood);for(let k=0;k<5;k++){const z=.55+k*.76;B("Shelf",x,y-4.8,z,4.3,.6,.13,P.wood);for(let j=0;j<18;j++){const h=.36+rand()*.24;B("Book",x-2+j*.23,y-4.67,z+.08+h/2,.16+rand()*.045,.34,h,["#a08769","#b19c73","#416361","#7c4a4c","#c6b58a","#414c59"][j%6])}}}
 B("Writing desk",0,y+1.7,1.12,4.5,1.15,.18,P.wood);for(const x of [-1.9,1.9])for(const yy of [y+1.3,y+2.1])B("Desk leg",x,yy,.7,.17,.17,.88,P.wood);
 B("Open notebook",-.6,y+1.8,1.23,.5,.35,.04,P.ivory,{rot:[0,0,.18]});C("Reading lamp stand",1.2,y+1.6,1.58,.045,.7,P.bronze);K("Reading lamp shade",1.2,y+1.6,1.98,.32,.32,P.roof);S("Reading lamp light",1.2,y+1.6,1.88,.13,.13,.08,P.light,{emission:2,glow:true});
 B("Chair seat",0,y+.45,.88,.76,.72,.16,P.wood);B("Chair back",0,y+.08,1.35,.76,.13,.85,P.wood);for(const x of [-.3,.3])for(const yy of [y+.2,y+.7])B("Chair leg",x,yy,.59,.095,.095,.55,P.wood);for(const x of [-5.5,5.5]){planter(x,y+3,.38,true);B("Reading bench",x,y-1,.84,2.1,.8,.2,P.wood)}
 for(let i=0;i<24;i++){const a=rand()*Math.PI*2,r=11+rand()*5,x=Math.cos(a)*r,y=1+Math.sin(a)*r,z=r<13?.36:.12,h=1.48+rand()*.32;S("Citizen head",x,y,z+h-.12,.115,.11,.14,"#b99b83");C("Citizen coat",x,y,z+h*.55,.19,h*.52,["#5d626a","#897663","#5c7a76","#9c7d7b","#b3a58c"][i%5]);for(const s of [-1,1])C("Citizen leg",x+s*.1,y,z+h*.18,.065,h*.36,"#39434b")}
 for(let i=0;i<21;i++){const y=-12+i*1.4;for(const s of [-1,1])B("Avenue brass edge",s*3.48,y,.135,.055,1.35,.025,P.bronze)}
 w.views.unshift({id:"study",title:"水辺の書斎",description:"書机から広場と天文台を眺める。考えるための場所。",eye:[0,-42.25,2],target:[0,12,5.4],walk:[0,-42.1,2.03]});
 const view=(id,eye,target,description)=>Object.assign(w.views.find(v=>v.id===id),{eye,target,description});
 view("overlook",[34,-47,23],[0,16,4],"市場、広場、丘の施設へ続く都市の全景。");view("forum",[7,-8,2.7],[0,1,2.5],"誰でも立てる舞台と開いた円形広場。");view("market",[-16.2,-10,2.5],[-22,7,2.3],"工房と商いの軒先。仕事が街の表情になる。");view("ascent",[8,15,3.2],[0,39,8],"学びの施設へ歩いて上る道。");view("observatory",[7,29,6.3],[0,43,8],"都市の外側、夜空へ視線を開く場所。");view("archive",[-12,-39,3.2],[0,12,5],"運河の向こうに暮らしが広がる。");w.views.find(v=>v.id==="archive").title="運河の遊歩道";w.palette={sky:"#263c56",fog:"#a3a9a5"};w.version=2;return w;
}
