import {validateCatalog,chooseScene,adjacent,knownFile,unpackStoredPhotos,validateSpatial,walkPath,sceneNode,direction} from './catalog.mjs';
const $=id=>document.getElementById(id);
const catalog=validateCatalog(await fetch('./scenes.json').then(r=>{if(!r.ok)throw Error('catalog');return r.json()}));
const spatial=validateSpatial(catalog);let current,version=0,objectURL=null,selected=null,zoomed=false;const local=new Map();
const dbPromise=new Promise((resolve)=>{try{const q=indexedDB.open('my-world-photo-v1',1);q.onupgradeneeded=()=>q.result.createObjectStore('images');q.onsuccess=()=>resolve(q.result);q.onerror=()=>resolve(null);q.onblocked=()=>resolve(null)}catch{resolve(null)}});
async function saved(name){if(local.has(name))return local.get(name);const db=await dbPromise;if(!db)return null;return new Promise(resolve=>{const q=db.transaction('images').objectStore('images').get(name);q.onsuccess=()=>resolve(q.result??null);q.onerror=()=>resolve(null)});}
async function remember(name,blob){local.set(name,blob);const db=await dbPromise;if(!db)return false;return new Promise(resolve=>{const tx=db.transaction('images','readwrite');tx.objectStore('images').put(blob,name);tx.oncomplete=()=>resolve(true);tx.onerror=tx.onabort=()=>resolve(false)});}
function notify(t){$('notice').textContent=t;}
function button(text,fn){const b=document.createElement('button');b.type='button';b.textContent=text;b.addEventListener('click',fn);return b;}
function text(id,t){$(id).textContent=t;}
function selection(){return new URL(location.href).searchParams.get('scene');}
function nav(id,push=true){const s=chooseScene(catalog,id);if(push){const u=new URL(location.href);u.searchParams.set('scene',s.id);if(selection()!==s.id)history.pushState({},'',u);}show(s);}
const svgNS='http://www.w3.org/2000/svg';
const node=id=>spatial.nodes.find(n=>n.id===id);
function svg(tag,attrs={},label){const el=document.createElementNS(svgNS,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));if(label)el.textContent=label;return el;}
function drawMap(){
 const base=$('city-base'),layer=$('building-layer');base.replaceChildren();layer.replaceChildren();$('regions').replaceChildren();
 const shapes=[
 ['rect',{width:1000,height:680,fill:'#e8e5da'}],
 ['path',{d:'M0 0H1000V132L812 151 668 126 494 163 302 144 0 182Z',fill:'#cbd5c2'}],
 ['path',{d:'M0 144L190 154 254 222 241 394 153 436 0 436Z',fill:'#d3d9be'}],
 ['path',{d:'M0 568 Q260 548 520 567T1000 548V622Q734 635 510 619T0 633Z',fill:'#91adb1'}],
 ['path',{d:'M0 250H1000',stroke:'#555d60','stroke-width':13}],
 ['path',{d:'M0 250H1000',stroke:'#dfdace','stroke-width':2,'stroke-dasharray':'6 8'}],
 ['path',{d:'M85 375H906 M501 155V559 M380 155H501 M301 375V529 M695 375V504 M860 375V423',stroke:'#c2bdb0','stroke-width':38,fill:'none','stroke-linejoin':'round'}],
 ['path',{d:'M85 375H906 M501 155V559 M380 155H501 M301 375V529 M695 375V504 M860 375V423',stroke:'#f7f4eb','stroke-width':26,fill:'none','stroke-linejoin':'round'}],
 ['path',{d:'M90 542H905',stroke:'#c9c4b6','stroke-width':15,fill:'none'}],
 ['path',{d:'M90 542H905',stroke:'#f5f2e9','stroke-width':10,fill:'none'}],
 ];
 for(const [tag,a] of shapes)base.append(svg(tag,a));
 // Anonymous building masses show scale without asserting unrecorded businesses.
 for(const [x,y,w,h] of [[435,75,95,45],[570,57,95,52],[705,80,78,33],[250,181,84,32],[665,177,94,35],[850,288,92,51],[100,292,100,42],[92,449,65,53],[810,639,100,31],[915,644,61,23],[20,473,65,39],[30,514,65,25],[520,461,51,58]])base.append(svg('rect',{x,y,width:w,height:h,rx:4,fill:'#c3c0b4',stroke:'#a9a99e'}));
 const label=(x,y,t,extra={})=>base.append(svg('text',{x,y,fill:'#57635b','font-size':13,'font-weight':600,...extra},t));
 label(480,36,'北台地・団地');label(29,217,'西低地・農地');label(25,238,'東西鉄道');label(85,358,'旧貨物線商業地');label(743,535,'運河北岸');label(35,602,'運河',{'font-size':18,fill:'#33565e'});label(788,555,'東工業地区');label(950,45,'↑ 北',{'font-size':14});
 const start=sceneNode(spatial,current.id)??(current.region==='region'?node('station'):null);const dest=selected&&sceneNode(spatial,selected);const path=dest&&start?walkPath(spatial,start.id,dest.id):[];
 for(const [a,b] of spatial.edges){const n=node(a),m=node(b);base.append(svg('path',{d:'M'+n.x+' '+n.y+'L'+m.x+' '+m.y,stroke:'#858b84','stroke-width':2,fill:'none','stroke-dasharray':'3 5'}));}
 if(path.length>1)base.append(svg('polyline',{points:path.map(id=>{const n=node(id);return n.x+','+n.y}).join(' '),fill:'none',stroke:'#b45b36','stroke-width':6,'stroke-linecap':'round','stroke-linejoin':'round'}));
 for(const n of spatial.nodes){if(!n.scene)base.append(svg('circle',{cx:n.x,cy:n.y,r:4,fill:path.includes(n.id)?'#b45b36':'#858b84'}));}
 for(const s of catalog.scenes){const n=sceneNode(spatial,s.id);if(!n)continue;const f=spatial.facades[s.id];base.append(svg('line',{x1:n.x,y1:n.y,x2:f.x,y2:f.y,stroke:'#718079','stroke-width':2}));const b=button('',()=>selectBuilding(s.id));b.className='building'+(s.id===current.id?' here':'')+(s.id===selected?' selected':'');b.style.left=f.x/10+'%';b.style.top=f.y/6.8+'%';b.style.width=f.w/10+'%';b.style.height=f.h/6.8+'%';b.setAttribute('aria-label',s.title);b.setAttribute('aria-pressed',String(s.id===selected));const im=document.createElement('img');im.src='./images/'+s.file;im.alt='';im.loading='eager';const t=document.createElement('span');t.textContent=s.title;b.append(im,t);layer.append(b);base.append(svg('circle',{cx:n.x,cy:n.y,r:s.id===current.id?7:4.5,fill:s.id===current.id?'#244b49':'#9a7058',stroke:'#fff','stroke-width':2}));}
 $('unlocated').replaceChildren();for(const s of catalog.scenes.filter(s=>s.region!=='region'&&!sceneNode(spatial,s.id))){const b=button(s.title,()=>selectBuilding(s.id));b.className='unlocated-photo';b.setAttribute('aria-label',s.title);const im=document.createElement('img');im.src='./images/'+s.file;im.alt='';b.prepend(im);$('unlocated').append(b);} $('unlocated').hidden=!$('unlocated').children.length;
 for(const r of catalog.regions.filter(r=>!catalog.scenes.some(s=>s.region===r.id))){const item=document.createElement('div');item.className='pending-region';item.textContent=r.title+' · 未撮影';$('regions').append(item);}
 text('map-location',current.region==='region'?'遠景から街へ降りる。起点は駅。':'現在地：'+current.title+' ／ '+current.place);
 const s=selected&&chooseScene(catalog,selected);text('walk-title',s?s.title:'場所を選ぶ');text('walk-description',s?s.description+'　'+s.time+(!dest||!start?' ／ 位置未確定のため経路なし':''):'建物の写真を選択すると道順が表示されます。');$('route-stops').replaceChildren();for(const id of path){const n=node(id);const stop=document.createElement('div');stop.textContent=n.label;$('route-stops').append(stop);}$('enter-location').disabled=!s;$('enter-location').textContent=s?(dest&&start?'ここに入る':'写真を観測する'):'場所を選んでください';
}
function selectBuilding(id){selected=id;drawMap();$('enter-location').focus({preventScroll:true});}
async function show(s){current=s;selected=null;const ticket=++version;const img=$('scene-image');img.hidden=true;img.removeAttribute('src');if(objectURL){URL.revokeObjectURL(objectURL);objectURL=null;}$('empty').hidden=false;text('image-status','観測写真を確認中…');text('place',s.place);text('time',s.time);text('title',s.title);text('description',s.description);text('actor','視点：'+s.actor);text('source-status',s.status);text('count',(catalog.scenes.indexOf(s)+1)+' / '+catalog.scenes.length+' 観測');$('connections').replaceChildren();const here=sceneNode(spatial,s.id);const nearby=here?catalog.scenes.filter(x=>x.id!==s.id&&sceneNode(spatial,x.id)).sort((a,b)=>walkPath(spatial,here.id,sceneNode(spatial,a.id).id).length-walkPath(spatial,here.id,sceneNode(spatial,b.id).id).length).slice(0,3):catalog.scenes.filter(x=>x.id==='station');for(const next of nearby){const b=button(next.title,()=>{toggleMap(true);selectBuilding(next.id)});const sub=document.createElement('small');sub.textContent=here?direction(spatial,here.id,sceneNode(spatial,next.id).id)+'側の観測地点':(s.region==='region'?'街へ降りる':'地図で観測地点を選ぶ');b.prepend(sub);$('connections').append(b);}drawMap();document.title=s.title+' | 汐継市';
 const blob=await saved(s.file);if(ticket!==version)return;
 const candidates=[];if(blob){objectURL=URL.createObjectURL(blob);candidates.push({url:objectURL,local:true});}candidates.push({url:'./images/'+s.file,local:false});
 for(const c of candidates){const loaded=await new Promise(resolve=>{const probe=new Image();probe.onload=()=>resolve(true);probe.onerror=()=>resolve(false);probe.src=c.url;});if(ticket!==version)return;if(loaded){img.src=c.url;img.alt=s.title+' — '+s.description;img.hidden=false;$('empty').hidden=true;text('source-status',s.status+(c.local?' · 端末内画像':''));return;}}
 text('image-status','この観測の写真はまだ公開されていません。素材パック（ZIP）または '+s.file+' を読み込むと、この端末で探索できます。');
}
function toggleMap(open){$('drawer').hidden=!open;$('map').setAttribute('aria-expanded',String(open));if(open){drawMap();requestAnimationFrame(()=>{$('close-map').focus({preventScroll:true});const el=$('plan-scroll');if(el.scrollWidth>el.clientWidth)el.scrollLeft=(el.scrollWidth-el.clientWidth)/2;});}}
function quiet(on){$('hud').classList.toggle('quiet',on);$('return').hidden=!on;if(on)toggleMap(false);}
function info(){const s=current,dl=$('record-data');dl.replaceChildren();for(const [k,v] of [['場所',s.place],['時間',s.time],['観測者',s.actor],['状態',s.status],['世界原稿',s.source??'未確認'],['観測例',s.query??'個別クエリ・記録なし']]){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=k;dd.textContent=v;if(k==='観測例'&&s.query&&s.source){const a=document.createElement('a');a.href='https://github.com/nomuonji/my-world/blob/'+s.source+'/manuscript/queries/examples/'+s.query+'.json';a.target='_blank';a.rel='noopener';a.textContent=s.query;dd.replaceChildren(a);}dl.append(dt,dd);}$('record').showModal();}
$('prev').onclick=()=>history.back();$('next').onclick=()=>toggleMap(true);$('enter-location').onclick=()=>{if(selected){nav(selected);toggleMap(false);}};$('overview-photo').onclick=()=>{nav('overlook');toggleMap(false);};$('district-focus').onclick=()=>{zoomed=!zoomed;$('city-plan').classList.toggle('district-zoom',zoomed);$('district-focus').textContent=zoomed?'市街全体':'駅南へ寄る';const el=$('plan-scroll');el.scrollLeft=(el.scrollWidth-el.clientWidth)/2;el.scrollTop=zoomed?Math.max(0,el.scrollHeight*.25):0;};
$('map').onclick=()=>toggleMap($('drawer').hidden);$('close-map').onclick=()=>toggleMap(false);
$('quiet').onclick=()=>quiet(true);$('return').onclick=()=>quiet(false);
$('fit').onclick=()=>{const v=$('stage').classList.toggle('cover');$('fit').setAttribute('aria-pressed',String(v));$('fit').textContent=v?'全体を表示':'画面全体';};
$('info').onclick=info;$('close-info').onclick=()=>$('record').close();
$('load').onclick=$('load-empty').onclick=()=>$('files').click();
$('files').onchange=async e=>{let n=0,persistent=0;const incoming=[];try{for(const f of e.target.files){if(f.name.toLowerCase().endsWith('.zip')){for(const a of unpackStoredPhotos(catalog,await f.arrayBuffer()))incoming.push(new File([a.bytes],a.name,{type:'image/webp'}));}else incoming.push(f);}}catch(error){notify(error.message);e.target.value='';return;}
 for(const f of incoming){const s=knownFile(catalog,f.name);if(!s||!f.type.startsWith('image/')||f.size>15*1024*1024)continue;const url=URL.createObjectURL(f);let ok=false;try{ok=await new Promise(resolve=>{const i=new Image();i.onload=()=>resolve(true);i.onerror=()=>resolve(false);i.src=url;});}finally{URL.revokeObjectURL(url);}if(!ok)continue;if(await remember(s.file,f))persistent++;n++;}e.target.value='';notify(n?n+'点を読み込みました。'+(n===persistent?'この端末に保存済み。':'一部は今回の表示のみ。'):'対応する画像名のファイルがありません。');show(current);};
window.addEventListener('popstate',()=>nav(selection(),false));
window.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||$('record').open||['INPUT','BUTTON','A'].includes(document.activeElement?.tagName)&&e.key===' ')return;if((e.key==='ArrowLeft'||e.key==='ArrowRight')&&$('drawer').hidden&&!['BUTTON','A'].includes(document.activeElement?.tagName)){e.preventDefault();toggleMap(true);}if(e.key==='Escape'){quiet(false);toggleMap(false);}});
nav(selection(),false);if(!selection())toggleMap(true);
