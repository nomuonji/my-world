// Fictional cartography. Background geometry is an illustrative design layer, not surveyed geography.
const colors={land:'#f1f2ed',green:'#d7e8cf',field:'#e0e6cb',water:'#a9d3ea',building:'#d9dcd6',edge:'#c4c9c2',road:'#fff',roadEdge:'#cbd0c7',rail:'#747d81'};
export function drawBasemap(svg,base,spatial,aerial=false){
 const add=(tag,attrs,label)=>base.append(svg(tag,attrs,label));
 const path=(d,fill,stroke,sw)=>add('path',{d,fill:aerial?({'#d7e8cf':'#76916a','#e0e6cb':'#a6ad80','#a9d3ea':'#577f8b'}[fill]??fill):fill,stroke:aerial?({'#fff':'#9a9d95','#cbd0c7':'#737d74','#c1c8c0':'#667269'}[stroke]??stroke??'none'):(stroke??'none'),'stroke-width':sw??0,'stroke-linecap':'round','stroke-linejoin':'round'});
 const rect=(x,y,width,height,fill=colors.building,building=false)=>{const roof=building&&aerial; if(roof)add('rect',{x:x+2.7,y:y+4,width,height,rx:1,fill:'#26372c',opacity:.33});add('rect',{x,y,width,height,rx:1.5,fill:roof?'#9da8a3':aerial?(fill===colors.land?'#a9ac9a':fill===colors.field?'#8d9e74':fill):fill,stroke:roof?'#65756d':colors.edge,'stroke-width':.5,...(building?{'data-building':'true'}:{})});if(roof){path('M'+x+' '+(y+height/2)+'h'+width,'none','#c7d0c7',.8);path('M'+(x+width-1)+' '+y+'v'+height,'none','#56685f',1);}};
 rect(0,0,1000,680,colors.land);
 path('M0 0H1000V34L850 42 690 20 510 40 380 25 180 44 0 35Z',colors.green);
 path('M0 70L220 70 245 140 214 220 231 330 178 423 0 438Z',colors.field);
 path('M0 438L178 423 216 453 190 540H0Z',colors.green);
 path('M0 568 Q260 548 520 567T1000 548V622Q734 635 510 619T0 633Z',colors.water,'#95c5de',1);
 path('M0 550Q260 532 520 550T1000 531','none','#a8c69d',6);
 // Individual fields are separated by drainage channels and narrow access tracks.
 for(let x=12;x<210;x+=39)for(let y=86;y<420;y+=53){if(x>165&&y>240)continue;rect(x,y,32,44,(x+y)%3===0?'#d0dfbd':'#e4ead6');}
 // Unnamed block and access-road geometry, aligned to the known north/south city axis.
 const minor='M252 46V230 M317 46V228 M430 42V145 M570 43V232 M642 42V232 M750 46V232 M828 45V232 M928 45V232 M250 45H950 M245 116H952 M235 194H950 M240 285H952 M240 335H950 M245 475H811 M260 510H810 M95 400V541 M230 380V542 M430 400V541 M565 395V541 M760 385V541 M916 300V541 M65 542H940 M75 655H935 M175 635V680 M460 635V680 M735 635V680';
 const primary='M85 375H906 M501 155V559 M380 155H501 M301 375V542 M695 375V504 M860 375V423 M90 542H905';
 path(minor,'none',colors.roadEdge,8);path(minor,'none',colors.road,6);path(primary,'none','#c1c8c0',17);path(primary,'none','#fff',14);
 // Actual walk edges remain a separate layer. Approximate block footprints omit identified sites.
 const facades=Object.values(spatial.facades);
 const overlaps=(x,y,w,h)=>facades.some(f=>x<f.x+f.w*.27+5&&x+w>f.x-f.w*.27-5&&y<f.y+f.h*.27+5&&y+h>f.y-f.h*.27-5);
 const nearRoad=(x,y,w,h)=>[...spatial.edges].some(([a,b])=>{const n=spatial.nodes.find(z=>z.id===a),m=spatial.nodes.find(z=>z.id===b);return x<Math.max(n.x,m.x)+11&&x+w>Math.min(n.x,m.x)-11&&y<Math.max(n.y,m.y)+11&&y+h>Math.min(n.y,m.y)-11;});
 for(const [x1,y1,x2,y2,stepX,stepY] of [[265,55,945,113,30,25],[265,127,945,191,34,24],[263,203,945,240,33,23],[249,267,950,332,29,23],[110,389,943,472,33,24],[249,482,810,528,32,23],[45,638,950,677,37,23]]){
  for(let y=y1;y+12<y2;y+=stepY)for(let x=x1;x+12<x2;x+=stepX){const w=13+(x+y)%10,h=9+(x*3+y)%9;if(!overlaps(x,y,w,h)&&!nearRoad(x,y,w,h)&&Math.abs(x-501)>16&&Math.abs(x-301)>10&&Math.abs(x-695)>10)rect(x,y,w,h,colors.building,true);}
 }
 // Railway is independent from street crossings. Known station building spans its platforms.
 path('M0 250H1000','none','#c4c9c8',12);path('M0 247H1000 M0 253H1000','none',colors.rail,1.5);
 for(let x=4;x<1000;x+=10)path('M'+x+' 245v10','none','#939c9e',.6);
 const label=(x,y,t,extra={})=>add('text',{x,y,fill:aerial?'#f9f8ed':'#606e64','font-size':12,'font-weight':600,'paint-order':'stroke','stroke':'#f1f2ed','stroke-width':2.8,'stroke-linejoin':'round',...extra},t);
 label(472,32,'北台地・団地',{'font-size':15});label(29,217,'西低地・農地',{'font-size':14});label(30,242,'東西鉄道',{'font-size':10});label(102,361,'旧貨物線商業地');label(743,535,'運河北岸');label(35,602,'運河',{'font-size':18,fill:'#447e9b',stroke:'#a9d3ea'});label(815,551,'東工業地区');
 for(const [x,y,t] of [[504,360,'駅南通り'],[313,526,'市場方面'],[509,142,'北台地方面']])label(x,y,t,{'font-size':9,'font-weight':400});
 for(const n of spatial.nodes.filter(n=>n.scene)){const f=spatial.facades[n.scene];rect(f.x-f.w*.24,f.y-f.h*.24,f.w*.48,f.h*.48,n.scene==='station'?'#c5d2dc':'#c6d3cf',true);}
}
