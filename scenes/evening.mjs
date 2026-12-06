// District 01: an integrated evening, not a theme park. Z up, metres.
export const evening={id:'evening',name:'夕食通り · 統合試作',summary:'食べる、働く、直す、遊ぶ、考える。ひとつの生活圏。',sky:[0x718895,0xd4c8b3],fog:0x9ba5a4,sun:0xffe0b2,water:0x819a95};
export function makeEvening(){
 const objects=[],views=[];let seed=752;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const P={steel:'#424947',lime:'#c9c2ad',brick:'#90644f',wood:'#a47c4c',darkwood:'#69503c',cream:'#e7d5ae',red:'#a73632',green:'#3e6658',blue:'#4e7585',stone:'#aaa69a',metal:'#919b99',dark:'#303c3b'};
 const add=(id,kind,name,pos,size,color,e={})=>objects.push({catalog:id,kind,name,pos,size,color,...e});
 const B=(i,n,x,y,z,a,b,c,col,e={})=>add(i,'box',n,[x,y,z],[a,b,c],col,e);
 const C=(i,n,x,y,z,r,h,col,e={})=>add(i,'cylinder',n,[x,y,z],[r,r,h],col,e);
 const S=(i,n,x,y,z,a,b,c,col,e={})=>add(i,'sphere',n,[x,y,z],[a,b,c],col,e);
 const T=(i,n,x,y,z,r,t,col,e={})=>add(i,'torus',n,[x,y,z],[r,t,0],col,e);
 const beam=(i,n,a,b,r,col,e={})=>{const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=Math.hypot(dx,dy,dz);C(i,n,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,l,col,{rot:[0,Math.acos(dz/l),Math.atan2(dy,dx)],...e})};
 const solid={solid:true};
 // A graphic is a real textured surface; local plane XY, normal +Z.
 const graphic=(i,n,x,y,z,w,h,key,rotation)=>add(i,'graphic',n,[x,y,z],[w,h,.002],P.cream,{graphic:key,rot:rotation});
 const frontE=[Math.PI/2,0,Math.PI/2],frontW=[Math.PI/2,0,-Math.PI/2],frontS=[Math.PI/2,0,0],frontN=[Math.PI/2,0,Math.PI],flat=[0,0,0];
 const camera=(id,title,eye,target,walk)=>views.push({id,title,description:'',eye,target,walk});
 // Continuous ground with material zones and a northern canal, not a decorative island.
 B('P00','Ground',0,-2,-.27,48,38,.54,P.stone);
 B('P00','Southern neighbourhood ground',0,-43,-.32,110,44,.60,'#969a8b');B('P00','West bank ground',-38,-2,-.32,28,38,.60,'#969a8b');B('P00','East bank ground',38,-2,-.32,28,38,.60,'#969a8b');B('P09','Quay retaining wall',0,16.93,-.26,104,.14,.62,'#777e72');
 B('P09','Canal water',0,18.5,-.5,96,5,.08,'#587c80',{surface:'water'});
 B('P09','Opposite shore',0,26,-.3,96,10,.6,'#777f72');
 for(let j=0;j<18;j++)for(let i=0;i<16;i++){const x=-4.5+i*.6,y=-12+j*1.55;B('L05','Paving slab',x,y,.015,.58,1.52,.03,['#b3afa1','#aaa99e','#bdb8a9'][(i+j)%3])}
 for(let j=0;j<25;j++){let x=-23+j*1.9;B('L05','Quay paving',x,15.6,.025,1.87,2.1,.05,['#a6a89a','#b6b1a4'][j%2]);}
 // Distant hills shaped as continuous terrain rather than giant geometric rocks.
 const vertices=[],faces=[],colors=[],N=51;
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=-100+i*4,y=28+j*3,z=(Math.sin(x*.052+y*.025)*.5+.5)*Math.exp(-((y-80)**2)/1400)*23+Math.max(0,Math.cos(x*.09))*7*Math.sin(j*Math.PI/50);vertices.push([x,y,z]);colors.push(z>15?[.49,.55,.53]:[.38,.46,.40]);}
 for(let j=0;j<N-1;j++)for(let i=0;i<N-1;i++){const a=j*N+i;faces.push([a,a+1,a+N+1],[a,a+N+1,a+N])}
 add('P09','mesh','Watershed',[0,0,0],[1,1,1],P.green,{vertices,faces,colors});
 function column(x,y,h=3.3){B('M01','Old column',x,y,h/2,.28,.28,h,P.steel,solid);B('M01','Repainted base',x,y,.13,.32,.32,.26,'#626c65');B('M02','Splice plate',x,y-.151,h-.34,.22,.025,.35,P.metal);for(let s of [-1,1])for(let t of [-1,1])C('M02','Splice bolt',x+s*.065,y-.17,h-.34+t*.1,.026,.035,P.dark,{rot:[Math.PI/2,0,0]})}
 function shell(id,x,y,w,d,opening,roof){const x0=x-w/2,x1=x+w/2,y0=y-d/2,y1=y+d/2;const h=3.3;
  B(id,'Interior floor',x,y,.035,w,d,.07,'#b6b1a3');for(const xx of [x0+.15,x1-.15])for(const yy of [y0+.15,y1-.15])column(xx,yy,h);
  const wall=(n,xx,yy,a,b)=>B(id,n,xx,yy,h/2,a,b,h,P.brick,solid);
  if(opening!=='east')wall('West-facing side',x1-.15,y,.3,d);if(opening!=='west')wall('East-facing side',x0+.15,y,.3,d);if(opening!=='south')wall('South rear',x,y0+.15,w,.3);if(opening!=='north')wall('North rear',x,y1-.15,w,.3);
  B(id,'Roof membrane',x,y,h+.16,w+.45,d+.45,.32,roof);
  for(let j=0;j<Math.ceil(d/1.5);j++)B('M02','Exposed timber joist',x,y0+.5+j*1.5,h-.12,w,.13,.24,P.darkwood);
  // Lintel at the open front, but no invisible collision across the entrance.
  if(opening==='east'||opening==='west'){const xx=opening==='east'?x1:x0;B(id,'Open facade header',xx,y,2.96,.28,d,.6,P.lime)}
  if(opening==='north'||opening==='south'){const yy=opening==='north'?y1:y0;B(id,'Open facade header',x,yy,2.96,w,.28,.6,P.lime)}
  // Non-walkable upper silhouette with visibly newer cladding.
  const bx=x+(opening==='west'?1:-1)*w*.22;
  B(id,'Reused upper volume',bx,y,4.38,w*.5,d*.85,1.9,P.lime);
  B(id,'Upper roof',bx,y,5.4,w*.5+.3,d*.85+.3,.18,roof);
  for(let j=0;j<Math.floor(d/1.5);j++){const yy=y-d*.36+j*1.5;B(id,'Upper window',opening==='east'?bx+w*.25+.012:bx-w*.25-.012,yy,4.4,.035,.8,.75,P.blue,{emission:.12});}
 }
 function table(id,x,y,w,d,h=.74){for(let i=0;i<4;i++)B(id,'Joined tabletop',x-w/2+(i+.5)*w/4,y,h-.04,w/4-.009,d,.08,i===2?'#b28d62':P.wood,solid);for(let a of [-1,1])for(let b of [-1,1])B(id,'Table leg',x+a*(w/2-.18),y+b*(d/2-.15),(h-.08)/2,.10,.10,h-.08,P.steel)}
 function chair(x,y,a=0,id='T02'){const f=(u,v)=>[x+u*Math.cos(a)-v*Math.sin(a),y+u*Math.sin(a)+v*Math.cos(a)];B(id,'Seat',x,y,.44,.43,.45,.075,P.wood,{solid:true,rot:[0,0,a]});for(let u of [-.16,.16])for(let v of [-.16,.16]){const p=f(u,v);B(id,'Chair leg',...p,.2,.05,.05,.4,u<0?P.steel:P.darkwood)}const p=f(0,-.19);B(id,'Chair back',...p,.69,.43,.07,.26,P.wood,{rot:[0,0,a]})}
 // Revolved ceramic profiles include actual interior and foot; not a solid cylinder.
 function vessel(id,name,x,y,z,profile,col,rim){const vertices=[],faces=[],colors=[],N=40;
 const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
 for(let j=0;j<profile.length;j++)for(let k=0;k<N;k++){const a=k*2*Math.PI/N;vertices.push([profile[j][0]*Math.cos(a),profile[j][0]*Math.sin(a),profile[j][1]]);colors.push(rgb(rim&&j===profile.length-2?rim:col))}
 for(let j=0;j<profile.length-1;j++)for(let k=0;k<N;k++){const a=j*N+k,b=j*N+(k+1)%N,c=(j+1)*N+k,d=(j+1)*N+(k+1)%N;faces.push([a,b,d],[a,d,c]);}
 add(id,'mesh',name,[x,y,z],[1,1,1],col,{vertices,faces,colors,finish:'ceramic'});
 }
 function plate(x,y,z){vessel('T03','Thrown ceramic plate',x,y,z,[[.001,.006],[.045,.006],[.05,0],[.075,0],[.075,.006],[.10,.012],[.12,.024],[.12,.031],[.105,.024],[.075,.015],[.001,.015]],P.cream,P.green);T('T03','Glazed rim',x,y,z+.028,.115,.003,P.green);}
 function burger(x,y,z){S('F09','Bottom bun',x,y,z+.019,.06,.06,.021,'#c58b42');C('F09','Cooked filling',x,y,z+.039,.058,.022,'#67432e');C('F09','Greens',x,y,z+.053,.065,.009,'#66824b');S('F09','Upper bun',x,y,z+.075,.062,.062,.032,'#e4ab58');for(let k=0;k<7;k++){const a=k*2.4;S('F09','Sesame',x+Math.cos(a)*.034,y+Math.sin(a)*.034,z+.101,.004,.002,.0015,P.cream)}}
 function cup(x,y,z,id='T04'){vessel(id,'Hollow glazed cup',x,y,z,[[.001,.004],[.030,.004],[.032,0],[.034,.006],[.039,.09],[.041,.104],[.036,.104],[.034,.09],[.029,.012],[.001,.012]],'#779b91',P.cream);C(id,'Visible drink surface',x,y,z+.077,.033,.002,'#a8936b',{finish:'liquid'});T(id,'Ceramic handle',x+.049,y,z+.058,.024,.005,'#779b91',{rot:[Math.PI/2,0,0]});}
 function crate(x,y,z=.0){for(let s of [-1,1]){B('F11','Crate side',x+s*.26,y,z+.14,.025,.35,.28,P.wood);B('F11','Crate end',x,y+s*.16,z+.14,.55,.025,.28,P.wood)}B('F11','Crate floor',x,y,z+.018,.55,.35,.036,P.darkwood);for(let j=0;j<5;j++)S('F11','Produce',x-.18+j*.09,y,z+.15,.04,.05,.05,['#d2a350','#708451'][j%2]);}
 function lamp(x,y,h=2.9,id='L08'){C(id,'Lamp pole',x,y,h/2,.055,h,P.steel,solid);S(id,'Milk glass',x,y,h-.12,.115,.115,.15,'#ffe1ad',{emission:1.4,glow:true});C(id,'Shade',x,y,h+.04,.20,.05,P.steel)}
 // Articulated stylized figures: actual seated/standing pose and hand targets.
 function person(id,x,y,{angle=0,seat=false,coat=P.blue,skin='#bf9577',reach,apron=false,scale=1,baseZ=0}={}){const tr=(u,v,z)=>[x+(u*Math.cos(angle)-v*Math.sin(angle))*scale,y+(u*Math.sin(angle)+v*Math.cos(angle))*scale,z*scale+baseZ];const hip=seat?.53:.86,shoulder=hip+.43;
  const e=(n,u,v,z,a,b,c,col)=>{const p=tr(u,v,z);S(id,n,...p,a*scale,b*scale,c*scale,col,{rot:[0,0,angle]})};
  e('Pelvis',0,0,hip,.16,.11,.12,coat);e('Torso',0,0,hip+.24,.19,.115,.27,coat);e('Neck',0,0,shoulder+.09,.065,.065,.075,skin);e('Head',0,0,shoulder+.23,.108,.095,.135,skin);e('Hair',0,-.018,shoulder+.30,.111,.094,.075,'#393430');e('Nose',0,.094,shoulder+.22,.024,.028,.029,skin);for(const side of [-1,1]){e('Eye',side*.043,.084,shoulder+.258,.018,.010,.008,'#3b3430');e('Ear',side*.104,0,shoulder+.235,.019,.026,.039,skin)}e('Mouth',0,.085,shoulder+.178,.029,.009,.006,'#8e6053');
  for(const s of [-1,1]){const knee=tr(s*.105,seat?.33:.04,seat?.43:.46),foot=tr(s*.105,seat?.38:.10,.055);beam(id,'Thigh',tr(s*.09,0,hip),knee,.08*scale,P.dark);beam(id,'Shin',knee,foot,.062*scale,P.dark);e('Shoe',s*.105,seat?.43:.16,.055,.075,.13,.055,'#453c35');const hand=reach?reach(s,tr):tr(s*.24,seat?.39:.12,seat?.78:hip-.03);beam(id,'Upper sleeve',tr(s*.18,0,shoulder),tr(s*.25,.10,shoulder-.23),.068*scale,coat);beam(id,'Forearm',tr(s*.25,.10,shoulder-.23),hand,.048*scale,skin);S(id,'Hand',...hand,.048*scale,.066*scale,.038*scale,skin)}
  if(apron){const p=tr(0,.119,hip+.03);B('F12','Apron cloth',...p,.28*scale,.018,.48*scale,P.cream,{rot:[0,0,angle]});const q=tr(.07,.135,hip-.02);B('F12','Apron pocket',...q,.11*scale,.025,.13*scale,P.red,{rot:[0,0,angle]})}
 }
 // P01: open shop on the eastern side. Ordinary commercial appeal and production in one view.
 shell('P01',-8,-3,10,10,'east',P.red);
 B('F01','Enamel sign support',-2.72,-5.2,3.56,.055,2.2,.85,P.cream);graphic('F01','House Burger sign',-2.685,-5.2,3.56,2.2,.85,'burger',frontE);
 for(let s of [-1,1])for(let t of [-1,1])C('F01','Sign bolt',-2.67,-5.2+s*1.01,3.56+t*.34,.023,.025,P.steel,{rot:[0,Math.PI/2,0]});
 for(const y of [-6.15,-4.25])B('M02','Roof sign support',-2.89,y,3.53,.32,.08,1.0,P.steel);
 beam('F02','Hanging bracket',[-3,-7.5,3.1],[-2.3,-7.5,3.1],.035,P.steel);B('F02','Hanging sign body',-2.55,-7.5,2.7,.48,.055,.58,P.cream);graphic('F02','Hanging sign',-2.55,-7.534,2.7,.48,.58,'burger',frontS);
 B('F06','Counter tiled body',-7.2,-3.9,.49,.7,3.8,.98,'#d0c6ab',solid);B('F06','Counter wood top',-7.2,-3.9,1.02,.78,3.9,.09,P.wood);
 for(let j=0;j<15;j++)B('F06','Tile grout',-6.844,-5.75+j*.25,.49,.004,.008,.87,'#a69c88');
 graphic('F05','Menu board',-6.8,-5.5,1.75,.9,.65,'menu',frontE);B('F05','Menu frame',-6.84,-5.5,1.75,.05,.98,.73,P.darkwood);B('F05','Menu support',-6.84,-5.5,1.23,.04,.04,1.05,P.darkwood);
 for(let j=0;j<3;j++){const y=-4.9+j*.65;graphic('F03','Printed wrap',-7.15,y,1.068,.32,.32,'wrap',flat);burger(-7.15,y,1.07);B('F04','Takeaway box',-7.15,y+.29,1.105,.15,.15,.075,P.cream,{finish:'paper'});B('F04','Box fold seam',-7.15,y+.367,1.106,.145,.003,.005,P.darkwood);graphic('F04','Printed lid',-7.15,y+.29,1.144,.14,.14,'burger',flat)}
 // Low partition and open kitchen pass, physically accessible behind the counter.
 B('F07','Kitchen partition sill',-9.1,-4,.48,.15,2.8,.96,P.lime,solid);for(let j=0;j<3;j++)B('F07','Kitchen window frame',-9.1,-5.4+j*1.4,1.6,.08,.055,1.3,P.steel);B('F07','Window header',-9.1,-4,2.26,.12,2.8,.09,P.steel);for(const yy of [-4.7,-3.3])B('F07','Kitchen safety glazing',-9.1,yy,1.60,.018,1.34,1.26,'#b6ceca',{finish:'glass',solid:true});
 table('F08',-10.7,-4,.75,2.1,.9);B('F08','Cutting board',-10.7,-4,.925,.3,.45,.05,P.darkwood);for(let j=0;j<7;j++)B('F08','Board use mark',-10.8+j*.032,-4,.951,.003,.21,.001,'#80654a',{rot:[0,0,.13]});C('F08','Pot',-10.7,-3.4,1.01,.16,.22,P.metal);vessel('F08','Stainless wash basin',-10.7,-4.7,.9,[[.001,.005],[.15,.005],[.21,.07],[.22,.09],[.205,.09],[.145,.018],[.001,.018]],P.metal);beam('F08','Tap riser',[-10.97,-4.7,.91],[-10.97,-4.7,1.23],.018,P.metal);beam('F08','Tap spout',[-10.97,-4.7,1.23],[-10.72,-4.7,1.23],.018,P.metal);
 for(let j=0;j<3;j++)crate(-11.6,-6.5+j*.5,.07);
 person('H02',-8.15,-4,{angle:-Math.PI/2,coat:'#d5c8aa',apron:true,reach:s=>[-7.59,-4+s*.14,1.08]});
 person('H02',-10.1,-4,{angle:Math.PI/2,coat:'#7d8a7a',apron:true,reach:s=>[-10.48,-4+s*.14,.95]});
 person('H01',-5.9,-3.8,{angle:Math.PI/2,coat:P.blue,reach:s=>[-6.25,-3.8+s*.12,1.03]});
 for(let j=0;j<2;j++){B('F10','Return shelf',-4.1,-.6, .55+j*.49,1.6,.45,.07,P.wood,solid);for(let k=0;k<3;k++)plate(-4.65+k*.36,-.6,.60+j*.49)}
 for(const y of [-6,-2,1]){C('L08','Shop pendant',-6.1,y,2.67,.22,.10,P.red);S('L08','Pendant diffuser',-6.1,y,2.59,.13,.13,.07,'#ffda97',{emission:1.7,glow:true})}
 // P03: shared tables, one meal in progress and room to walk away.
 for(const x of [-3.4,3.5]){table('T01',x,6,.95,4.2);for(let j=0;j<3;j++)for(const s of [-1,1]){const y=4.65+j*1.35;chair(x+s*.82,y,s>0?Math.PI/2:-Math.PI/2);plate(x+s*.23,y,.74);if(j!==2)burger(x+s*.23,y,.765);cup(x+s*.25,y+.28,.74);if(j===0)person('H01',x+s*.82,y,{seat:true,angle:s>0?Math.PI/2:-Math.PI/2,coat:s>0?P.red:P.green,reach:t=>[x+s*.32,y+t*.12,.85]})}
 B('T05','Condiment tray',x,6,.76,.18,.24,.04,P.darkwood);for(let s of [-1,1])C('T05','Condiment bottle',x,6+s*.06,.84,.027,.13,s>0?P.red:P.green);
 B('T08','Folded cloth',x,7.95,.75,.24,.18,.018,P.cream);C('T07','Lamp base',x,6.9,.77,.07,.06,P.steel);S('T07','Table light',x,6.9,.91,.075,.075,.11,'#ffe6b8',{emission:1.2});
 for(let s of [-1,1])for(let t of [-1,1])column(x+s*1.25,6+t*2.5,2.85);
 for(let j=0;j<8;j++)B('T06','Sewn awning strip',x-1.35+j*.38,6,2.91+Math.cos(j*Math.PI/7)*.13,.39,5.2,.035,j%2?P.cream:'#b7b295',{rot:[0,.06,0]});
 }
 // P02: real open repair shop, the product is a repair rather than a new purchase.
 shell('P02',8.5,-3.5,9,9,'west',P.green);
 B('R01','Repair sign body',3.71,-5.1,3.55,.055,1.4,.48,P.lime);graphic('R01','Repair sign',3.675,-5.1,3.55,1.4,.48,'repair',frontW);
 for(const y of [-5.65,-4.55])B('M02','Repair roof sign support',3.89,y,3.48,.32,.075,.85,P.steel);
 table('R02',7.7,-4,.7,1.8,.88);B('R02','Vise base',7.7,-4.72,.94,.19,.17,.12,P.steel);
 for(let j=0;j<2;j++){const y=-3.8+j*.38;S('R03','Leather upper',7.7,y,.95,.14,.055,.07,'#654d3e');B('R03','Replaced sole',7.7,y,.895,.28,.11,.025,j?P.dark:'#a47c4c');}
 for(let j=0;j<6;j++){C('R05','Thread spool',7.85,-4.65+j*.12,.92,.023,.07,[P.red,P.blue,P.green,P.cream][j%4])}
 B('R06','Tool board',10.5,-4.9,1.65,1.2,.07,.8,P.wood);for(let j=0;j<5;j++){beam('R06','Tool handle',[10.05+j*.21,-4.85,1.4],[10.05+j*.21,-4.85,1.75],.024,P.steel)}
 graphic('R07','Repair quote',7.62,-3.45,.932,.18,.12,'quote',flat);
 // Garment with sleeves, patch, hem and actual support.
 beam('R04','Garment rail',[10,-5.7,1.75],[10,-4.3,1.75],.035,P.steel);for(let s of [-1,1])beam('R04','Rail leg',[10,-5+s*.7,0],[10,-5+s*.7,1.75],.035,P.steel);
 B('R04','Stage coat body',10,-5,1.13,.08,.52,.94,'#365b83');for(let s of [-1,1])beam('R04','Coat sleeve',[10,-5+s*.25,1.5],[10,-5+s*.47,1.0],.105,'#365b83');
 B('R04','Vermilion repair patch',9.948,-4.86,1.04,.018,.18,.23,'#bb6145');for(let j=0;j<5;j++)B('R04','Patch stitches',9.934,-4.94+j*.04,1.15,.009,.012,.025,P.cream);
 B('R08','Mirror frame',11.7,-5.8, .9,.07,.65,1.7,P.darkwood,solid);B('R08','Mirror proxy',11.655,-5.8,.9,.015,.55,1.6,'#a5bbb8');
 person('H04',8.35,-4,{angle:Math.PI/2,coat:P.green,reach:s=>[8.0,-4+s*.19,.99]});person('H04',6.9,-4,{angle:-Math.PI/2,coat:'#bd9c66',reach:s=>[7.28,-4+s*.2,.99]});
 // P04: real rehearsal, not a monumental theatre.
 B('C01','Stage deck',14,8,.125,5,3.5,.25,P.wood);for(let j=0;j<10;j++)B('C01','Floor seam',11.75+j*.5,8,.251,.012,3.45,.005,P.darkwood);
 B('C01','Rehearsal back screen',16.55,8,1.5,.12,3.8,3,P.blue,solid);
 for(let s of [-1,1])column(16.4,8+s*1.8,3.4);
 B('C01','Rehearsal roof',14.3,8,3.55,5.5,4,.14,P.steel);
 B('C01','Ramp',10.0,8,.12,3.05,1.5,.08,P.wood,{rot:[0,-Math.atan(.25/3),0]});
 for(let y of [7.3,8.7]){C('C03','Music stand pole',13.4,y,.8,.035,1.1,P.steel);B('C03','Music rest',13.4,y,1.38,.08,.5,.35,P.steel,{rot:[0,.4,0]});graphic('C03','Original practice sheet',13.34,y,1.38,.42,.28,'music',frontW)}
 C('C04','Drum',14,8.7,.72,.16,.42,P.wood);C('C04','Drum skin',14,8.7,.94,.165,.025,P.cream);for(let j=0;j<8;j++){const a=j*Math.PI/4;beam('C04','Tension cord',[14+.158*Math.cos(a),8.7+.158*Math.sin(a),.52],[14+.158*Math.cos(a+.3),8.7+.158*Math.sin(a+.3),.93],.009,P.cream)}
 person('H05',14.1,7.3,{baseZ:.25,angle:Math.PI/2,coat:'#a74c60',reach:s=>s===-1?[13.87,7.17,1.72]:[13.77,7.45,1.20]});
 // A locally made performance costume, worn seriously rather than as a caricature.
 B('H05','Cream sailor-style collar',13.972,7.3,1.61,.025,.29,.11,P.cream);
 B('H05','Collar ribbon',13.948,7.3,1.53,.025,.14,.09,P.red);
 for(let k=0;k<4;k++)B('H05','Costume seam stitching',13.943,7.19+k*.067,1.43,.007,.02,.008,P.cream);
 beam('H05','Handheld microphone',[13.87,7.17,1.72],[13.80,7.17,1.84],.022,P.steel);
 S('H05','Microphone grille',13.8,7.17,1.84,.031,.031,.035,P.metal);
 graphic('C02','Local rehearsal poster',16.474,7.0,2.14,.72,.95,'rehearsal',frontW);
 person('H05',14.45,8.7,{baseZ:.25,angle:Math.PI/2,coat:P.blue,reach:s=>[14,8.7+s*.12,.98]});
 for(let y of [6.7,9.4]){B('C07','Observer bench',9.3,y,.43,.42,1.6,.10,P.wood,solid);for(let s of [-1,1])B('C07','Bench leg',9.3,y+s*.55,.2,.27,.1,.4,P.steel)}
 person('H05',9.3,6.7,{seat:true,angle:-Math.PI/2,coat:'#b7a17b'});
 beam('C02','Costume rack',[15,10.2,1.6],[16.4,10.2,1.6],.035,P.steel);for(let x of [15,16.4])beam('C02','Rack leg',[x,10.2,.25],[x,10.2,1.6],.035,P.steel);for(let j=0;j<3;j++)B('C02','Hanging fabric',15.2+j*.45,10.2,1.1,.28,.08,.75,[P.red,P.green,P.cream][j]);
 // P06: hand-cranked game, balls and rail; interaction is added by viewer.
 table('C05',6.5,12,1.25,.7,.76);B('C05','Game base',6.5,12,.8,1.16,.62,.08,P.green);
 for(let j=0;j<13;j++){const a=j*Math.PI/12,b=(j+1)*Math.PI/12;beam('C05','Curved rail',[6.5+.48*Math.cos(a),11.87+.22*Math.sin(a),.9],[6.5+.48*Math.cos(b),11.87+.22*Math.sin(b),.9],.018,P.metal)}
 S('C05','Game ball',6.98,11.87,.925,.045,.045,.045,P.red,{interactive:'gameBall'});beam('C05','Crank shaft',[6.5,11.68,.87],[6.5,11.48,.87],.025,P.steel);beam('C05','Crank handle',[6.5,11.48,.87],[6.61,11.48,.98],.025,P.steel,{interactive:'gameCrank'});S('C05','Wood grip',6.61,11.43,.98,.045,.055,.045,P.wood,{interactive:'gameCrank'});
 B('C06','Score housing',6.5,12.23,1.04,.14,.08,.12,P.cream);graphic('C06','Score face',6.5,12.185,1.04,.12,.09,'score',frontS);
 person('H06',6.5,11.05,{scale:.78,coat:'#c5a34f',reach:s=>[6.5+s*.10,11.43,.98]});
 person('H06',6.5,12.72,{angle:Math.PI,coat:P.blue,reach:s=>[6.5+s*.2,12.3,.9]});
 B('C08','Prop repair box',7.4,12.7,.22,.55,.38,.44,P.wood);S('C08','Cloth bird body',7.4,12.7,.53,.18,.11,.12,P.cream);S('C08','Bird head',7.52,12.7,.66,.08,.07,.08,P.cream);S('C08','Bird patch',7.38,12.6,.54,.065,.018,.05,P.red);
 // P05: supply arriving by water, with actual tools.
 for(const x of [-17.8,-10.2])for(const y of [10.2,15.8])column(x,y,3.1);B('P05','Loading shelter',-14,13,3.25,8,6,.18,P.steel);
 for(let j=0;j<6;j++)crate(-16.8+j*.85,14.7,0);for(let j=0;j<3;j++)graphic('F11','Receiving lot card',-16.8+j*.85,14.515,.15,.16,.10,'lot',frontS);
 B('L01','Cart bed',-12,12,.42,1.25,.65,.12,P.wood,solid);for(let s of [-1,1])C('L01','Cart wheel',-12,12+s*.35,.18,.16,.08,P.steel,{rot:[Math.PI/2,0,0]});for(let s of [-1,1])beam('L01','Cart handle',[-12.6,12+s*.22,.44],[-13,12+s*.22,1],.035,P.steel);beam('L01','Handle grip',[-13,11.78,1],[-13,12.22,1],.04,P.darkwood);crate(-11.8,12,.48);graphic('F11','Cart lot card',-11.8,11.815,.63,.16,.10,'lot',frontS);person('H03',-13.45,12,{angle:-Math.PI/2,coat:P.green,reach:s=>[-13,12+s*.19,1]});
 table('L02',-15,13,.8,.7,.9);B('L02','Scale platform',-15,13,.95,.45,.35,.09,P.metal);B('L02','Scale dial',-15,13.14,1.1,.25,.08,.18,P.cream);graphic('L02','Scale dial face',-15,13.094,1.1,.2,.14,'scale',frontS);
 // Rainwater pipe ends in the surface drain, not an isolated ornament.
 for(const x of [-3.18,4.18]){beam('L04','Gutter downpipe',[x,-7.9,.12],[x,-7.9,3.2],.055,'#6c8a7c');beam('L04','Roof gutter',[x,-7.9,3.2],[x,-.4,3.2],.075,'#6c8a7c');for(let j=0;j<3;j++)T('L04','Pipe collar',x,-7.9,.65+j*.95,.06,.01,P.steel)}
 for(let j=0;j<4;j++)B('L06','Rain puddle',-1.7+j*.32,-9.3+(j%2)*.13,.033,.43,.32,.006,'#879fa1',{finish:'liquid'});
 for(let x=-22;x<23;x+=2){B('L07','Quay rail post',x,16.65,.55,.1,.1,1.1,P.steel,solid);B('L07','Handrail',x+1,16.65,1.08,2.02,.13,.10,P.wood);B('L07','Lower rail',x+1,16.65,.5,2.02,.06,.055,P.steel)}
 B('L03','Water-level plate',-12,16.97,-.05,.22,.035,1.2,P.dark);graphic('L03','Water-level marks',-12,16.946,-.05,.22,1.2,'watermark',frontS);
 for(const x of [-8,8])for(const y of [-10,2,15])lamp(x,y);
 B('C07','Quay bench',3,14.6,.43,1.6,.42,.1,P.wood,solid);person('H07',3,14.6,{seat:true,angle:0,coat:'#9b765e',reach:s=>[3+s*.13,14.84,.78]});cup(3.4,14.6,.49);
 // P08: reused lending window.
 shell('P08',17,-4,6,8,'north',P.blue);B('M03','Lending sign backing',17,.18,2.85,1.68,.045,.5,P.lime);graphic('M03','Lending window sign',17,.208,2.85,1.6,.45,'lend',frontN);
 for(let j=0;j<4;j++){B('M03','Lending shelf',18,-4,.45+j*.40,.45,1.8,.07,P.wood);for(let k=0;k<8;k++)B('M03','Lent book or tool box',18,-4.75+k*.21,.62+j*.40,.3,.17,.28,[P.red,P.green,P.cream,P.blue][k%4])}
 table('M04',16,-4,.7,1.2,.8);graphic('M04','Letter',16,-4,.845,.15,.22,'letter',flat);
 // P07: quiet, open room at the south, looking back toward the lived scene.
 B('P07','Study floor',0,-16,.06,10,6,.12,P.lime);B('P07','Study rear',0,-18.85,1.6,10,.3,3.2,P.brick,solid);
 for(const s of [-1,1]){B('P07','Study side',s*4.85,-16,1.6,.3,6,3.2,P.brick,solid);column(s*4.75,-13.2,3.2)}
 B('P07','Study roof',0,-16.5,3.28,10.3,5.1,.16,P.steel);for(let j=0;j<5;j++)B('M02','Study rafter',-4+j*2,-16.5,3.12,.14,5.1,.17,P.darkwood);
 for(let s of [-1,1]){B('M08','Window side frame',s*2.9,-13.15,1.5,.12,.13,3,P.wood);B('M08','Window low sill',s*3.85,-13.15,.5,1.75,.18,.13,P.wood)}
 table('M05',0,-15.6,1.4,.7,.72);chair(0,-16.36,0,'M05');graphic('M06','Open notebook',-.23,-15.65,.731,.24,.32,'notebook',flat);beam('M06','Pencil',[-.41,-15.82,.735],[-.22,-15.79,.735],.006,P.red);
 C('M07','Reading lamp base',.49,-15.42,.7475,.085,.055,P.steel);beam('M07','Lamp joint',[.49,-15.42,.775],[.49,-15.42,1.25],.022,P.steel);beam('M07','Lamp arm',[.49,-15.42,1.25],[.26,-15.42,1.32],.021,P.steel);C('M07','Lamp shade',.26,-15.42,1.33,.115,.07,P.cream);S('M07','Lamp diffuser',.26,-15.42,1.28,.07,.07,.035,'#ffdda4',{emission:1.6});
 for(const s of [-1,1])for(let j=0;j<4;j++){B('M03','Study bookshelf',s*3,-18.5,.45+j*.5,2.6,.42,.075,P.wood);for(let k=0;k<12;k++){const h=.22+rand()*.16;B('M03','Study book',s*3-1.1+k*.19,-18.47,.49+j*.5+h/2,.16,.28,h,[P.cream,P.green,P.red,P.blue][k%4])}}
 // A figure writing at a side table, not occupying the user's initial chair.
 table('M05',-3,-16.2,1,.55,.8);chair(-3,-16.8,0,'M05');person('H08',-3,-16.8,{seat:true,coat:'#827966',reach:s=>[-3+s*.15,-16.25,.86]});
 // Detailed architectural fit-out: material joints and occupied edges, not an empty shell.
 function rack(id,x,y,w,d,h,rows,col=P.wood){for(let sx of [-1,1])for(let sy of [-1,1])B(id,'Rack upright',x+sx*(w/2-.035),y+sy*(d/2-.035),h/2,.07,.07,h,P.steel,solid);for(let j=0;j<rows;j++)B(id,'Shelf plank',x,y,.25+j*(h-.4)/(rows-1),w,d,.065,col,solid);}
 // Street-side facade rails and display alcoves make the shops readable from the study.
 for(const [x,side,id,roof] of [[-3,1,'P01',P.red],[4,-1,'P02',P.green]]){
   for(let j=0;j<4;j++){const y=-7.65+j*2.45;B(id,'Facade brick pier',x-side*.15,y,1.47,.30,.33,2.94,P.brick,solid);B('M02','Pier cap',x-side*.15,y,2.68,.36,.41,.10,P.steel);}
   for(let j=0;j<3;j++){const y=-6.46+j*2.45;B(id,'Awning canvas',x+side*.48,y,2.63,1.1,2.34,.075,roof,{rot:[0,side*.14,0]});for(let a of [-1,1])beam('M02','Awning brace',[x,y+a*1.04,2.3],[x+side*.93,y+a*1.04,2.62],.025,P.steel);}
 }
 // Repair and food side walls: actual mortar joints near the viewer, not dirt noise.
 for(const [id,x,y,w] of [['P01',-8,-7.835,9.3],['P02',8.5,-7.835,8.3]]){
  for(let row=0;row<13;row++){const z=.13+row*.225;B(id,'Mortar bed',x,y+.154,z,w,.005,.014,'#b2a18b');for(let j=0;j<Math.floor(w/.43);j++){const xx=x-w/2+.21+j*.43+(row%2)*.205;if(xx<x+w/2-.08)B(id,'Mortar joint',xx,y+.155,z+.108,.012,.005,.211,'#b2a18b');}}
 }
 // P01: dishes, service, food inventory and a small eating counter.
 rack('F10',-12.45,-.8,.65,3.0,2.1,4,'#97744e');
 for(let j=0;j<3;j++)for(let k=0;k<5;k++){const y=-2.0+k*.56;plate(-12.45,y,.29+j*.567);if(j===2)cup(-12.45,y,.31+j*.567);}
 table('T01',-5.1,.95,3.2,.65,.74);
 for(let j=0;j<3;j++){const x=-6.05+j*.95;chair(x,.15,0);plate(x,.93,.74);cup(x+.22,.93,.74);}
 B('F06','Side service board',-12.6,-4.4,1.9,.075,2.3,.6,P.lime);
 graphic('F05','Kitchen menu copy',-12.55,-4.4,1.9,.9,.65,'menu',frontE);
 for(let j=0;j<6;j++)crate(-11.9,1.25-j*.40,.07);
 // P02: display repair work near the door, not just a table in a room.
 rack('R06',12.1,-4.5,.65,3.4,2.15,4);
 for(let j=0;j<3;j++)for(let k=0;k<4;k++){let y=-5.7+k*.72,z=.29+j*.58;S('R03','Repaired shoe upper',12.1,y,z+.055,.13,.055,.07,'#705744');B('R03','Replacement sole',12.1,y,z+.012,.28,.11,.025,j%2?'#424947':'#b08b63');}
 rack('R06',9.6,-7.25,3.1,.46,2.1,3);
 for(let j=0;j<5;j++){let x=8.36+j*.58;B('R05','Folded textile',x,-7.25,.29,.42,.31,.12,[P.blue,P.red,P.cream,P.green][j%4]);B('R05','Folded textile',x,-7.25,1.12,.41,.32,.1,[P.green,P.cream,P.red][j%3]);}
 table('R02',5.1,-.55,1.4,.65,.88);for(let j=0;j<3;j++)graphic('R07','Repair estimate',4.7+j*.34,-.55,.887,.18,.12,'quote',flat);
 // Edges of the street contain seating, planters and a return-cart stop, but preserve the central route.
 for(const x of [-5.5,5.5])for(const y of [-10.3,1.6]){B('T02','Street bench seat',x,y,.45,1.7,.48,.08,P.wood,solid);for(let a of [-1,1])B('T02','Bench leg',x+a*.59,y,.20,.10,.36,.4,P.steel);}
 for(const [x,y] of [[-5.7,-11.6],[5.7,-11.6],[-7.1,10.5],[18.8,2.6]]){C('P09','Planter outer',x,y,.26,.43,.52,'#a69a82',solid);C('P09','Planter soil',x,y,.523,.38,.018,'#5d5c49');for(let j=0;j<7;j++){let a=j*2.4,r=.16+(j%3)*.06;beam('P09','Plant stem',[x,y,.53],[x+Math.cos(a)*r,y+Math.sin(a)*r,.9+(j%3)*.1],.013,P.green);S('P09','Plant leaf',x+Math.cos(a)*r,y+Math.sin(a)*r,.85+(j%3)*.1,.11,.06,.045,j%2?'#667e58':'#728a60',{rot:[0,.3,a]});}}
 // Lend: real visible counter and objects, now entered from its north side.
 B('M03','Loan counter',16.3,-.8,.47,2.0,.65,.94,P.wood,solid);graphic('M04','Return receipt',16,-.8,.943,.15,.22,'letter',flat);
 person('H08',16.3,-1.48,{angle:0,coat:P.green,reach:s=>[16.3+s*.20,-1.08,.98]});
 // Quay ties supply to water: a moored low freight boat and unloading platform.
 B('P05','Freight hull',-13.8,18.35,-.24,5.1,1.7,.52,'#4c5d5a');B('P05','Freight deck',-13.8,18.35,.05,4.8,1.43,.1,P.darkwood);
 for(let j=0;j<4;j++)crate(-15.5+j*.91,18.35,.1);
 B('P05','Boat canopy',-12.2,18.35,1.08,1.5,1.65,.09,P.cream);for(let x of [-12.9,-11.5])for(let y of [17.73,18.97])beam('P05','Canopy support',[x,y,.1],[x,y,1.03],.035,P.steel);
 B('P05','Unloading gangway',-14,17.2,.03,1.1,1.4,.12,P.wood,{rot:[.06,0,0]});beam('L01','Mooring line',[-15.9,18,.16],[-16,16.7,.55],.025,P.darkwood);
 // Extend the nearby built fabric without claiming the background houses are explorable.
 for(const side of [-1,1])for(let j=0;j<4;j++){const x=side*(28+j%2*4),y=-15+j*8,h=3.8+(j%3)*.7;B('P00','Neighbouring workshop volume',x,y,h/2,7,6,h,j%2?'#9e8878':'#b4b0a0');B('P00','Neighbouring roof',x,y,h+.12,7.4,6.4,.24,side===1?P.green:P.steel);for(let k=0;k<3;k++)B('P00','Neighbouring recessed window',x-side*3.51,y-2+k*2,h*.6,.035,1.15,1.3,P.blue);}

 // V8: lived street thresholds, reused fittings, and a shared material circulation.
 // No new district or moral display: these are objects that people actually use.
 for(const [x,y,id,col] of [[-3.25,-6.3,'P01',P.red],[4.25,-6.3,'P02',P.green]]){
  const side=x<0?1:-1;
  B(id,'Shop threshold',x+side*.22,y,.038,.60,2.0,.076,P.stone);
  B(id,'Folded shop shutter',x,y,2.36,.15,1.72,.18,P.steel);
  for(let j=0;j<5;j++)B(id,'Shutter slat',x+side*.085,y,2.29+j*.035,.018,1.71,.019,col);
  B('M02','Reused bracket',x,y-1.01,2.34,.24,.08,.28,P.metal);
 }
 // Food and repair are visible together at street eye level.
 for(const [x,y,w,id] of [[-3.75,-.7,1.7,'P01'],[4.75,-.7,1.7,'P02']]){
  B(id,'Display stand',x,y,.43,.55,w,.86,P.darkwood,solid);
  B(id,'Display surface',x,y,.89,.62,w,.06,P.wood);
 }
 for(let j=0;j<3;j++){const y=-1.25+j*.55;graphic('F03','Wrapped lunch',-3.75,y,.924,.28,.28,'wrap',flat);burger(-3.75,y,.926);plate(-3.75,y,.924);}
 for(let j=0;j<3;j++){const y=-1.25+j*.55;S('R03','Display repaired upper',4.75,y,.98,.13,.055,.068,'#73533f');B('R03','Display repaired sole',4.75,y,.937,.28,.11,.026,j%2?P.dark:P.wood);}
 // Working rear dispatch shelf joins kitchen and unloading route; no fictitious supply simulation.
 B('P01','Dispatch hatch counter',-11.6,1.55,.48,2.3,.62,.96,P.darkwood,solid);
 for(let j=0;j<3;j++){crate(-12.35+j*.70,1.55,.96);graphic('F11','Dispatch lot card',-12.35+j*.70,1.365,1.11,.16,.10,'lot',frontS);}
 // Low, continuous awning on the two sides of the street, not an axial monument.
 for(const side of [-1,1]){
   const x=side*6.1;
   for(let j=0;j<4;j++){const y=-11.5+j*3;column(x,y,2.85);B('M02','Reuse canopy shoe',x,y,2.7,.34,.32,.18,P.metal);}
   B('M02','Continuous reused rail',x,-7,2.83,.16,9.3,.24,P.steel);
   for(let j=0;j<3;j++){const y=-10+j*3;B('T06','Repair seam',x+side*.78,y+.6,2.79,1.45,.025,.025,'#897755',{rot:[0,side*.13,0]});}
 }
 // Functional signs share an understated local visual vocabulary.
 graphic('F10','Return and wash sign',-3.31,-.6,1.43,.42,.23,'return',frontE);
 graphic('M03','Borrow and return card',16.3,-.45,.97,.25,.16,'return',flat);
 // A non-participating resident and one street conversation give the public space choice.
 person('H07',-5.5,-10.3,{seat:true,angle:0,coat:'#817f69',skin:'#c6a78e',reach:s=>[-5.5+s*.16,-10.06,.8]});
 person('H04',2.4,1.1,{angle:-.4,coat:'#9e7858',skin:'#a97856',reach:s=>[2.4+s*.22,1.28,.91]});
 person('H04',2.75,1.85,{angle:Math.PI+.3,coat:'#536c69',skin:'#d2ac93',reach:s=>[2.75+s*.22,1.62,.91]});
 // Food close-up: one sliced bread, tomato, melted cheese and toasted irregularities.
 for(let j=0;j<3;j++){const y=-4.9+j*.65;C('F09','Tomato slice',-7.15,y,1.119,.052,.008,'#a94335');B('F09','Cheese edge',-7.15,y,1.125,.098,.098,.007,'#d7ad54',{rot:[0,0,.42]});for(let k=0;k<5;k++){let a=k*1.256;S('F09','Toasted crumb',-7.15+.052*Math.cos(a),y+.052*Math.sin(a),1.144,.005,.004,.003,'#a97138');}}
 // Books, paper, water and furniture in the study foreground make a usable room.
 B('M06','Notebook page block',-.23,-15.65,.724,.24,.32,.008,'#e5d8b7');cup(-.48,-15.48,.72);B('M04','Folded letter',.1,-15.82,.725,.15,.22,.009,'#d6c6a3',{rot:[0,0,.14]});
 // Actual lighting positions are shared by both renderers rather than unrelated light setups.
 const lights=[
  {pos:[-6.1,-6,2.45],target:[-7,-5,1],power:130},{pos:[-6.1,-2,2.45],target:[-7,-3,1],power:130},
  {pos:[-10.6,-4,2.72],target:[-10.7,-4,.9],power:150},{pos:[7.8,-4,2.65],target:[7.7,-4,.9],power:155},
  {pos:[11,-5,2.7],target:[10,-5,1.2],power:110},{pos:[17,-2,2.6],target:[16.3,-.8,.94],power:125},
  {pos:[.26,-15.42,1.23],target:[-.23,-15.65,.72],power:26},{pos:[-3.4,6.9,1.03],target:[-3.4,6,.74],power:20},{pos:[3.5,6.9,1.03],target:[3.5,6,.74],power:20}
 ];

 // V10 visual language: a pre-existing freight frame is re-used by the street.
 // The structure is neither a civic monument nor a decorative arch: it carries the
 // awning, lamps and roof-edge services. The route beneath it remains open.
 for(const x of [-5.6,5.6]){
  B('M01','Inherited freight gantry upright',x,-10.8,2.44,.32,.38,4.88,P.steel,solid);
  B('M01','Gantry foot plate',x,-10.8,.11,.61,.56,.22,'#747973');
  for(const sy of [-1,1])for(const sx of [-1,1])C('M02','Base anchor bolt',x+sx*.19,-10.8+sy*.17,.245,.031,.065,P.dark);
  B('M02','Retrofit collar',x,-10.8,3.8,.43,.48,.28,P.metal);
 }
 for(const z of [4.3,4.84])B('M01','Inherited overhead rail',0,-10.8,z,11.6,.22,.22,P.steel);
 for(let j=0;j<8;j++){const a=-5.6+j*1.4,b=a+1.4;beam('M02','Load-bearing truss diagonal',[a,-10.8,4.3],[b,-10.8,4.84],.045,P.steel);B('M02','Rivet connection plate',a,-10.94,4.3,.19,.045,.20,P.metal);}
 for(const x of [-3.65,3.65]){beam('L08','Reused pendant wire',[x,-10.8,4.26],[x,-10.8,3.55],.014,P.dark);C('L08','Pendant shade',x,-10.8,3.54,.22,.10,P.green);S('L08','Pendant glass',x,-10.8,3.45,.13,.13,.08,'#ffe5b5',{emission:1.1});}
 // Replace rectangular fabric strips with stitched catenary panels. Mesh colors encode
 // alternating pieces of old canvas, not random noise or a uniform political palette.
 function canvas(id,name,x,y,w,d,z,sag,tilt,base,patch){
  const vertices=[],faces=[],colors=[],nx=12,ny=8;
  const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const u=i/nx,v=j/ny;
    vertices.push([(u-.5)*w,(v-.5)*d,z-sag*4*u*(1-u)+tilt*(u-.5)-.015*Math.sin(v*Math.PI*2)]);
    const c=rgb((i>5&&i<9&&j>3&&j<7)?patch:base);
    colors.push(c.map(a=>Math.max(0,Math.min(1,a*(.94+.06*Math.cos(i*Math.PI/3))))));
  }
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;faces.push([a,a+1,a+nx+2],[a,a+nx+2,a+nx+1]);}
  add(id,'mesh',name,[x,y,0],[1,1,1],base,{vertices,faces,colors,finish:'cloth'});
  for(const u of [-.5,.5])beam(id,'Canvas hem cable',[x+u*w,y-d/2,z+tilt*u],[x+u*w,y+d/2,z+tilt*u],.012,P.darkwood);
 }
 // Existing roof lines remain legible; each new canopy is physically attached.
 for(const side of [-1,1])for(let j=0;j<3;j++){const x=side*6.88,y=-10+j*3;canvas('T06','Sewn curved street canopy',x,y,1.55,2.91,2.91,.12,side*.13,'#d5c6a6','#b7a17d');}
 // Warmer, inhabitable frontages: small timber sash depth, recesses, and ledges,
 // rather than flat colored window decals.
 for(const o of objects.filter(o=>o.name==='Upper window')){
  const [x,y,z]=o.pos,side=x<0?1:-1;const xx=x+side*.035;
  B(o.catalog,'Window timber head',xx,y,z+.40,.08,.94,.09,P.darkwood);
  B(o.catalog,'Window timber sill',xx,y,z-.40,.12,.98,.09,P.wood);
  for(const t of [-1,1])B(o.catalog,'Window jamb',xx,y+t*.45,z,.08,.075,.83,P.darkwood);
  B(o.catalog,'Window mullion',xx,y,z,.075,.045,.76,P.darkwood);
  B(o.catalog,'Window lower crossbar',xx,y,z-.18,.075,.81,.045,P.darkwood);
  if(y<-3.8){B(o.catalog,'Warm inhabited window',x+side*.025,y,z,.025,.72,.65,'#caa877',{emission:.3});}
 }
 // Workshop shutters, repaired timber jambs, and relief tiles with a shared
 // circular motif based on physical re-use (no compulsory symbols).
 for(const [id,x,side,y0] of [['P01',-3,1,-7.4],['P02',4,-1,-7.4]]){
  for(let j=0;j<3;j++){const y=y0+j*2.45;for(let k=0;k<5;k++)B(id,'Reused shutter board',x-side*.16,y+.18+k*.10,1.32,.055,.09,1.76,k===2?'#9a775b':P.darkwood);
   B('M02','Shutter hinge plate',x-side*.12,y+.24,1.9,.05,.13,.055,P.metal);B('M02','Shutter hinge plate',x-side*.12,y+.24,.72,.05,.13,.055,P.metal);}
 }
 // Two relief panels made of real tile geometry, used as edge markers for reused fittings.
 for(const [x,y,side] of [[-3.33,-7.65,1],[4.33,-7.65,-1]]){
  for(let i=0;i<10;i++){const a=i*Math.PI*2/10;B('M02','Circular repair tile',x+side*.032,y+Math.cos(a)*.13,1.08+Math.sin(a)*.13,.028,.065,.055,i===3?P.red:P.cream,{rot:[a,0,0]});}
 }
 // A rain chain makes the water cycle visible at the study porch.
 for(let k=0;k<19;k++)T('L04','Rain chain link',-4.5,-13.1,2.9-k*.13,.035,.007,P.metal,{rot:k%2?[Math.PI/2,0,0]:[0,Math.PI/2,0]});
 C('L04','Rain catch basin',-4.5,-13.1,.15,.21,.3,P.stone,solid);

 camera('study','書斎',[0,-17.03,1.47],[0,-.5,.85],[0,-17.25,1.65]);
 camera('market','食堂',[2.3,-6.8,1.85],[-5.2,-4.3,2.65],[-.7,-6.1,1.65]);
 camera('forum','共同食卓',[.1,2.6,1.65],[-3.4,6,1.1],[.1,2.6,1.65]);
 camera('repair','修理店',[-.2,-5.7,1.75],[6.8,-4.1,2.55],[1.2,-5,1.65]);
 camera('stage','稽古場',[8,3.9,1.65],[14,8,1.6],[8,3.9,1.65]);
 camera('quay','荷場と水辺',[-7,14.5,1.75],[-13.5,12.9,1.5],[.1,15,1.65]);
 camera('game','路地の遊具',[5,10.6,1.5],[6.5,12,.85],[5,10.6,1.65]);
 camera('overlook','街の全景',[30,-34,24],[0,0,2.5],[0,-11,1.65]);
 camera('label','看板近景',[-.35,-5.2,3.56],[-2.685,-5.2,3.56],[-1.3,-5.2,1.65]);
 camera('food','商品近景',[-6.1,-5.1,1.5],[-7.15,-4.9,1.09],[-5.8,-5.1,1.65]);
 camera('archive','貸出窓',[17,2.8,1.7],[17,-3,1.45],[17,2.8,1.65]);
 return {schema:1,version:10,concept:'evening',title:evening.name,palette:{sky:'#718895',fog:'#9ba5a4'},atmosphere:evening,walkBounds:{x:23.5,minY:-20.5,maxY:16.5},views,objects,lights};
}
