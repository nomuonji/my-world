// Visual refinement from the V3 screenshot review. No private source records.
export function polish(w){
 const id=w.concept,O=w.objects;let seed=813+id.length*27;
 const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const q=n=>Math.round(n*1000)/1000;
 const add=(kind,name,pos,size,color,e={})=>O.push({kind,name,pos:pos.map(q),size:size.map(q),color,...e});
 const B=(n,x,y,z,a,b,c,col,e={})=>add('box',n,[x,y,z],[a,b,c],col,e);
 const S=(n,x,y,z,a,b,c,col,e={})=>add('sphere',n,[x,y,z],[a,b,c],col,e);
 const C=(n,x,y,z,r,h,col,e={})=>add('cylinder',n,[x,y,z],[r,r,h],col,e);
 const R=(n,x,y,z,a,b,c,col,e={})=>add('rock',n,[x,y,z],[a,b,c],col,e);
 const K=(n,x,y,z,r,h,col,e={})=>add('cone',n,[x,y,z],[r,r,h],col,e);
 const beam=(n,a,b,r,col,e={})=>{const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=Math.hypot(dx,dy,dz);C(n,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,l,col,{rot:[0,Math.acos(dz/l),Math.atan2(dy,dx)],...e})};
 const palette=id==='nature'?{stone:'#a1a397',roof:'#526c62',wood:'#66503e',accent:'#c28e56',path:['#a1a698','#92998b','#b0b1a1'],leaf:'#576f53'}:id==='festival'?{stone:'#b8a58e',roof:'#9d514c',wood:'#725448',accent:'#c3884e',path:['#b6a58e','#ad9987','#c0af97'],leaf:'#677e5c'}:{stone:'#a89a83',roof:'#64787a',wood:'#635143',accent:'#a47d53',path:['#a69a83','#b0a28b','#968b78'],leaf:'#777d57'};
 // Replace the rectangular island and oversized primitive rock wall with a connected
 // coastal heightfield: flat navigable core, irregular edges, landscape beyond.
 w.objects=O.filter(o=>!['Settlement ground','Basalt massif','High exposed stone','Shore boulder','Water beyond'].includes(o.name));
 const o=w.objects;
 const push=(...args)=>{const prev=O.length;add(...args);o.push(O.pop());if(O.length!==prev)throw Error('append')};
 // existing helpers write to O, so use O as staging and append their new entries below.
 const start=O.length;
 const vertices=[],faces=[],colors=[],n=97,step=2.7;
 const rgb=h=>[parseInt(h.slice(1,3),16)/255,parseInt(h.slice(3,5),16)/255,parseInt(h.slice(5,7),16)/255];
 function height(x,y){
   const core=Math.max(Math.abs(x)/39,Math.abs(y-2)/43);
   const edge=1.12+.08*Math.sin(x*.18)+.055*Math.cos(y*.28);
   let z=core<=1?-.07:Math.max(-4,-(core-1)*7/(edge-.87));
   if(id==='nature'){
     const wall=Math.max(0,y-39)*.68+Math.max(0,Math.abs(x)-40)*.26;
     const ridges=0.66+0.22*Math.sin(x*.11)+0.14*Math.sin(x*.29+y*.14);
     const envelope=Math.exp(-((y-85)**2)/2900);
     if(y>39||Math.abs(x)>42)z+=Math.max(0,wall)*ridges*envelope*(1.05+.22*Math.sin(y*.3));
     if(y>45)z+=Math.max(0,Math.sin((x+10)*.105))*15*Math.min(1,(y-45)/15)*envelope;
   }else if(y>44){const a=id==='memory'?11:7;z+=Math.max(0,Math.sin(x*.047+1.2))*a*Math.exp(-((y-83)**2)/1100)*Math.min(1,(y-44)/15)}
   return z;
 }
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){const x=(i-(n-1)/2)*step,y=(j-(n-1)/2)*step,z=height(x,y);vertices.push([q(x),q(y),q(z)]);const col=z>24?'#a8b6b2':z>12?'#697c75':z>2?'#647765':z<-.3?'#647b77':palette.path[0];colors.push(rgb(col).map(c=>q(c*(.93+.14*rnd()))))}
 for(let j=0;j<n-1;j++)for(let i=0;i<n-1;i++){const a=j*n+i,b=a+1,c=a+n,d=c+1;faces.push([a,b,d],[a,d,c])}
 push('mesh','Irregular coastal landscape',[0,0,0],[1,1,1],palette.stone,{vertices,faces,colors});
 B('Water beyond',0,0,-1.05,260,260,.1,'#4b7e86',{surface:'water'});
 // Streets: curved promenade edges, stone-paved central avenue, quieter side courts.
 for(let j=0;j<31;j++){const y=-24+j*2;for(let i=0;i<4;i++){const x=-3.6+i*2.4;B('Avenue stone slab',x+(j%2)*.08,y,.015,2.34,1.94,.065,palette.path[(i+j)%3]);}}
 for(let s of [-1,1])for(let i=0;i<23;i++){const y=-21+i*2.65;B('Promenade kerb',s*7.4,y,.09,.28,2.55,.18,palette.stone);if(i%3===0){C('Planter rim',s*8.8,y,.2,.68,.4,palette.stone);C('Planter soil',s*8.8,y,.41,.6,.04,'#494a3a');for(let j=0;j<5;j++){const a=j*2.4;S('Low foliage',s*8.8+Math.cos(a)*.37,y+Math.sin(a)*.37,.68,.32,.29,.28,palette.leaf)}}}
 for(let i=0;i<34;i++){const x=-33+i*2;for(let s of [-1,1])B('Coastal paving',x,s*34+2,.035,1.95,2.4,.07,palette.path[i%3])}
 // Existing buildings acquire shaded door openings, material joints, balconies and distinct roof profiles.
 for(const b of o.filter(x=>x.solid&&/house|workshop|masonry/i.test(x.name))){
   const [x,y,z]=b.pos,[a,d,h]=b.size,top=z+h/2;
   B('Shadowed entrance',x,y-d/2-.045,1.08,1.22,.1,2.16,'#343e3b');
   B('Entrance lintel',x,y-d/2-.15,2.23,1.65,.34,.18,palette.wood);
   for(let s of [-1,1]){B('Door jamb',x+s*.7,y-d/2-.13,1.08,.18,.28,2.16,palette.wood);B('Porch post',x+s*1.6,y-d/2-1.3,1.25,.15,.15,2.5,palette.wood)}
   B('Porch deck',x,y-d/2-.8,.12,3.8,1.7,.24,palette.stone);
   B('Porch awning',x,y-d/2-.8,2.58,4.1,1.8,.16,palette.roof,{rot:[.09,0,0]});
   if(id==='nature'){B('Roof slope',x-a*.25,y,top+.72,a*.61,d+.7,.18,palette.roof,{rot:[0,-.35,0]});B('Roof slope',x+a*.25,y,top+.72,a*.61,d+.7,.18,palette.roof,{rot:[0,.35,0]});for(let k=0;k<6;k++)B('Timber roof rib',x-a/2+k*a/5,y,top+.12,.12,d+.7,.2,palette.wood)}
   else if(id==='festival'){for(let j=0;j<3;j++)B('Stepped rooftop studio',x+(j-1)*a*.23,y,top+.6+j*.24,a*.24,d*.72,1+j*.48,['#a65d54','#557e83','#cfb37a'][j]);for(let k=0;k<5;k++)B('Balcony coloured slat',x-a*.32+k*.55,y-d/2-.42,3.6,.15,.12,1.02,['#b96a5a','#bf9f56','#587d80'][k%3]);B('Balcony floor',x-a*.1,y-d/2-.4,3.05,3.2,.95,.17,palette.wood)}
   else{for(let k=0;k<4;k++)B('Repair patch',x-a*.34+k*a*.21,y-d/2-.065,.7+(k%2)*.3,.65,.12,.35+(k%3)*.2,['#786f60','#b9ad98','#b0a08c'][k%3]);B('Added steel balcony',x,y-d/2-.6,4.0,3.9,1.2,.18,'#606c6e');for(let s of [-1,1])beam('Balcony brace',[x+s*1.5,y-d/2,3.15],[x+s*1.5,y-d/2-.9,4],.06,'#586267')}
 }
 // Small everyday objects and shared seating, not gratuitous visual noise.
 for(let i=0;i<9;i++){const y=-13+i*4.6,s=i%2?1:-1,x=s*9.8;B('Shared bench seat',x,y,.47,1.8,.55,.14,palette.wood);for(let t of [-1,1])B('Bench support',x+t*.65,y,.22,.16,.45,.44,palette.stone);if(i%3===0){C('Small outdoor table',x+s*1.3,y,.7,.55,.12,palette.wood);C('Table support',x+s*1.3,y,.35,.1,.7,palette.wood);C('Cup',x+s*1.3,y,.83,.08,.15,'#c7a575')}}
 if(id==='nature'){
   // Farms and the waterworks are visible from the path, as actual material forms.
   for(let j=0;j<7;j++){const y=21+j*1.9;B('Cultivated bed',19,y,.10,8,1.55,.2,'#6e7254');for(let k=0;k<13;k++){const x=15.5+k*.57;K('Crop shoot',x,y,.38,.13,.55,['#b5a45e','#8c9b64','#718d54'][j%3])}}
   for(let i=0;i<7;i++){const y=15+i*3.4;B('Waterworks deck',-15.5,y,.11,3.4,2.9,.22,palette.wood);for(let s of [-1,1])C('Waterworks post',-15.5+s*1.5,y,.55,.09,1.1,palette.wood)}
   for(let i=0;i<24;i++){const x=-33+rnd()*66,y=41+rnd()*19,z=height(x,y);if(z>0)R('Exposed outcrop',x,y,z+.4,1+rnd()*2,1+rnd()*2,1+rnd()*3,['#7b8881','#8d9690','#566f68'][i%3],{rot:[rnd()*.4,rnd()*.5,rnd()*3]})}
 }else if(id==='festival'){
   for(let i=0;i<12;i++){const x=-12+i*2.1,y=15+Math.sin(i)*1.5;C('Festival drum',x,y,.45,.43,.85,['#a66252','#c1a061','#537a80'][i%3]);C('Drum skin',x,y,.89,.44,.04,'#d8c5a4')}
   for(let i=0;i<6;i++){const x=-13+i*5.2,y=23;beam('Festival frame',[x,y,0],[x,y,4.6],.1,palette.wood);beam('Banner arm',[x,y,4.5],[x+2,y,4.5],.055,palette.wood);B('Hand-sewn banner',x+1,y,3.6,1.6,.07,1.65,['#c26f65','#c6a252','#658791'][i%3])}
 }else{
   for(let i=0;i<14;i++){const x=-6+i*.95,y=18;B('Reused pavement fragment',x,y+(i%2)*.5,.04,.88,.8,.08,['#857c6d','#b3a48d','#c1ae8d'][i%3]);}
   for(let j=0;j<4;j++){const y=10+j*4;for(let s of [-1,1]){B('Low masonry remnant',s*5.8,y,.47,2.1,.7,.94,palette.stone);B('Reused timber seat',s*5.8,y,.98,2.3,.8,.12,palette.wood);}}
 }
 // Stage the foreground like a real room: framing pillars to the sides, desk in view,
 // roof overhang behind rather than a dark slab across the upper frame.
 for(const b of o){if(b.name==='Study roof'){b.pos[1]-=1.1;b.size[1]=5.2;b.pos[2]=4.3}if(b.name==='Study rear'||b.name==='Study side')b.size[2]=4.1;if(b.name==='Veranda support'){b.size[2]=4.3;b.pos[2]=2.15}}
 for(const b of o.filter(b=>b.name==='Study roof')){for(let i=0;i<6;i++)B('Study exposed rafter',-4.5+i*1.8,-31.1,4.05,.12,5.2,.18,palette.wood)}
 for(const s of [-1,1]){B('Veranda rail',s*3.45,-26.7,.68,2.3,.16,.18,palette.wood);C('Veranda planter',s*3.6,-27.2,.42,.44,.6,palette.stone);for(let i=0;i<5;i++){const a=i*2.4;S('Study plant',s*3.6+Math.cos(a)*.28,-27.2+Math.sin(a)*.28,1.0,.25,.21,.36,palette.leaf)}}
 const study=w.views.find(v=>v.id==='study');study.eye=[0,-31.25,1.75];study.target=[0,11,3.1];study.walk=[0,-30.85,1.89];
 const overview=w.views.find(v=>v.id==='overlook');overview.eye=[36,-44,24];overview.target=[0,10,4];
 // Keep the centre route free of new colliders; floor remains the flat navigable core.
 o.push(...O.slice(start));w.version=4;return w;
}
