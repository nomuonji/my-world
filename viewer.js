import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {concepts,makeWorld} from './scenes/concepts.mjs';
import {createNavigation} from './navigation.mjs';
const el=id=>document.getElementById(id), v=p=>new THREE.Vector3(p[0],p[2],-p[1]);
async function main(){
const requested=new URLSearchParams(location.search).get('concept');
const chosen=concepts.find(c=>c.id===requested)||concepts[0];
const world=chosen.id==='baseline'?await fetch('./world.json').then(r=>{if(!r.ok)throw Error('world.json '+r.status);return r.json()}):makeWorld(chosen.id);
document.documentElement.dataset.concept=chosen.id;
const navigation=world.walkBounds?createNavigation(world):null;
el('conceptName').textContent=chosen.name;el('conceptSummary').textContent=chosen.summary;
const selector=el('concept');for(const c of concepts){const opt=document.createElement('option');opt.value=c.id;opt.textContent=c.name;selector.append(opt)}selector.value=chosen.id;
selector.onchange=()=>{const u=new URL(location.href);u.searchParams.set('concept',selector.value);location.href=u.href};
const reviewKey='my-world-visual-review-v2',reviewPanel=el('reviewPanel'),fitRating=el('fitRating'),visualRating=el('visualRating'),reviewNote=el('reviewNote');
let reviews={};try{const value=JSON.parse(localStorage.getItem(reviewKey)||'{}');if(value&&typeof value==='object'&&!Array.isArray(value))reviews=value}catch{}
const previous=reviews[chosen.id]||{};fitRating.value=previous.fit??'';visualRating.value=previous.visual??'';reviewNote.value=previous.note??'';
const saveReview=()=>{reviews[chosen.id]={fit:fitRating.value,visual:visualRating.value,note:reviewNote.value,version:world.version};try{localStorage.setItem(reviewKey,JSON.stringify(reviews));el('reviewSaved').textContent='この端末に保存済み。外部送信なし。'}catch{el('reviewSaved').textContent='端末への保存に失敗しました。'}};
for(const input of [fitRating,visualRating,reviewNote]){input.addEventListener('input',saveReview);input.addEventListener('keydown',e=>e.stopPropagation())}
el('reviewOpen').onclick=()=>{reviewPanel.hidden=false;el('panel').hidden=true};el('reviewClose').onclick=()=>{reviewPanel.hidden=true};

const scene=new THREE.Scene();scene.background=new THREE.Color(world.palette.sky);scene.fog=new THREE.FogExp2(0x8b9da4,.0065);
const camera=new THREE.PerspectiveCamera(58,innerWidth/innerHeight,.08,280),renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
const mobile=matchMedia('(pointer:coarse)').matches;renderer.setPixelRatio(Math.min(devicePixelRatio,mobile?1.35:1.8));renderer.setSize(innerWidth,innerHeight);renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;renderer.shadowMap.enabled=!mobile;renderer.shadowMap.type=THREE.PCFSoftShadowMap;document.body.prepend(renderer.domElement);
const hemi=new THREE.HemisphereLight(0xc4dcf9,0x756956,1.7);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffcf99,2.6);sun.position.set(-60,55,-18);sun.target.position.set(0,0,-10);scene.add(sun,sun.target);
if(!mobile){sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-65,right:65,top:65,bottom:-65,near:1,far:200});sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00025;sun.shadow.normalBias=.08;sun.shadow.autoUpdate=false;}
const fill=new THREE.DirectionalLight(0x8cbeff,.7);fill.position.set(50,25,40);scene.add(fill);
const lightSources=(world.lights||[]).map(p=>({position:v(p.pos),power:p.power/22}));
const taskLights=[];for(let i=0;i<Math.min(3,lightSources.length);i++){const l=new THREE.PointLight(0xffd5a1,0,8,2);scene.add(l);taskLights.push(l);}
function updateTaskLights(){const target=mode==='orbit'?controls.target:camera.position;const nearest=lightSources.slice().sort((a,b)=>a.position.distanceToSquared(target)-b.position.distanceToSquared(target));taskLights.forEach((l,i)=>{const source=nearest[i];l.position.copy(source.position);l.intensity=source.power*(ti===1?1.65:ti===2?.35:1);});}
const skyUniforms={top:{value:new THREE.Color(0x294c73)},bottom:{value:new THREE.Color(0xf0b48d)},sunColor:{value:new THREE.Color(0xffe2b3)}};
const sky=new THREE.Mesh(new THREE.SphereGeometry(210,48,32),new THREE.ShaderMaterial({uniforms:skyUniforms,side:THREE.BackSide,depthWrite:false,vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 dir;uniform vec3 top,bottom,sunColor;void main(){vec3 d=normalize(dir);float h=max(d.y,0.);vec3 c=mix(bottom,top,pow(h,.45));float glow=pow(max(dot(d,normalize(vec3(-.75,.22,-.4))),0.),36.);gl_FragColor=vec4(c+sunColor*glow*.45,1.);\n#include <colorspace_fragment>\n}' }));sky.frustumCulled=false;sky.renderOrder=-100;scene.add(sky);
const orb=new THREE.Mesh(new THREE.SphereGeometry(4.2,24,16),new THREE.MeshBasicMaterial({color:0xffe5b8,fog:false}));orb.position.set(-150,44,-80);scene.add(orb);
const waterUniforms={time:{value:0},deep:{value:new THREE.Color(0x305a67)},shallow:{value:new THREE.Color(0xbb9c7c)}};
const waterMat=new THREE.ShaderMaterial({uniforms:waterUniforms,vertexShader:'varying vec3 wp;void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}',fragmentShader:'varying vec3 wp;uniform float time;uniform vec3 deep,shallow;void main(){float a=sin(wp.x*.55+wp.z*.18+time*.38)+sin(wp.z*.93-wp.x*.27-time*.25)*.55;float b=sin(wp.x*.12+wp.z*.2+a*.45+time*.18);float f=clamp(.21+.07*a+.075*b,0.,.55);gl_FragColor=vec4(mix(deep,shallow,f),1.);\n#include <colorspace_fragment>\n}'});
const coord=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),-Math.PI/2),inv=coord.clone().invert();
const rot=o=>new THREE.Quaternion().setFromEuler(new THREE.Euler(...(o.rot||[0,0,0]),'ZYX'));
const worldRot=o=>coord.clone().multiply(rot(o)).multiply(inv);
const glowCanvas=document.createElement('canvas');glowCanvas.width=64;glowCanvas.height=64;const gx=glowCanvas.getContext('2d'),gr=gx.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,223,170,0.75)');gr.addColorStop(.25,'rgba(255,188,105,0.25)');gr.addColorStop(1,'rgba(255,170,90,0)');gx.fillStyle=gr;gx.fillRect(0,0,64,64);const glowTex=new THREE.CanvasTexture(glowCanvas);const glows=[];
const geom={box:new THREE.BoxGeometry(1,1,1),cylinder:new THREE.CylinderGeometry(1,1,1,24),sphere:new THREE.SphereGeometry(1,16,12),cone:new THREE.ConeGeometry(1,1,24),rock:new THREE.IcosahedronGeometry(1,1)},groups=new Map(),d=new THREE.Object3D();
const mat=o=>{
 const m=new THREE.MeshStandardMaterial({color:o.color,roughness:o.finish==='glass'?.12:o.finish==='liquid'?.19:o.finish==='ceramic'?.42:o.kind==='torus'?.4:.83,metalness:o.finish==='glass'?0:o.kind==='torus'?.55:.04,transparent:o.finish==='glass',opacity:o.finish==='glass'?.22:1,depthWrite:o.finish!=='glass',emissive:o.emission?o.color:0,emissiveIntensity:o.emission||0});
 if(!o.emission&&o.kind!=='torus'){
  m.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 vWorldGrain;\n'+s.vertexShader;
   s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vec4 grainPosition=vec4(transformed,1.);
   #ifdef USE_INSTANCING
     grainPosition=instanceMatrix*grainPosition;
   #endif
   vWorldGrain=(modelMatrix*grainPosition).xyz;`);
   s.fragmentShader='varying vec3 vWorldGrain;\n'+s.fragmentShader;
   s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float grain=sin(vWorldGrain.x*18.3+vWorldGrain.y*9.7)*sin(vWorldGrain.z*21.1+vWorldGrain.y*13.4);
   float mottling=sin(vWorldGrain.x*1.7+vWorldGrain.z*.8)*sin(vWorldGrain.y*2.3+vWorldGrain.z*.55);
   diffuseColor.rgb*=.97+.035*grain+.035*mottling;`);
  };
  m.customProgramCacheKey=()=> 'world-grain-v1';
 }
 return m;
};
const graphicTextures=new Map();
await Promise.all([...new Set(world.objects.filter(o=>o.kind==='graphic').map(o=>o.graphic))].map(async key=>{
 const texture=await new THREE.TextureLoader().loadAsync('./assets/graphics/'+key+'.svg');texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());graphicTextures.set(key,texture);
}));
let gameBall=null,gamePhase=0,gameActive=false,gameScore=0,scoreMaterial=null,scoreCanvas=null,scoreCtx=null,scoreTexture=null;const gameCrank=new THREE.Group();gameCrank.position.copy(v([6.5,11.48,.87]));scene.add(gameCrank);
for(const o of world.objects){
if(o.kind==='graphic'){
 const g=new THREE.PlaneGeometry(o.size[0],o.size[1]);let tex=graphicTextures.get(o.graphic);if(o.graphic==='score'){scoreCanvas=document.createElement('canvas');scoreCanvas.width=120;scoreCanvas.height=90;scoreCtx=scoreCanvas.getContext('2d');scoreTexture=new THREE.CanvasTexture(scoreCanvas);scoreTexture.colorSpace=THREE.SRGBColorSpace;tex=scoreTexture;drawScore();}const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:tex,roughness:.82,side:THREE.DoubleSide}));m.position.copy(v(o.pos));m.quaternion.copy(coord.clone().multiply(rot(o)));scene.add(m);continue;
}
if(o.interactive==='gameCrank'){const m=new THREE.Mesh(geom[o.kind],mat(o));m.position.copy(v(o.pos)).sub(gameCrank.position);m.scale.set(o.size[0],o.size[2],o.size[1]);m.quaternion.copy(worldRot(o));gameCrank.add(m);continue;}
if(o.finish==='glass'){const m=new THREE.Mesh(geom[o.kind],mat(o));m.position.copy(v(o.pos));m.scale.set(o.size[0],o.size[2],o.size[1]);m.quaternion.copy(worldRot(o));scene.add(m);continue;}
if(o.interactive==='gameBall'){gameBall=new THREE.Mesh(geom.sphere,mat(o));gameBall.position.copy(v(o.pos));gameBall.scale.set(o.size[0],o.size[2],o.size[1]);scene.add(gameBall);continue;}

if(o.kind==='mesh'){
 const g=new THREE.BufferGeometry();
 const points=o.vertices.flatMap(p=>[p[0],p[2],-p[1]]);
 g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
 g.setIndex(o.faces.flat());g.computeVertexNormals();
 const linear=o.colors.flatMap(c=>{const color=new THREE.Color().setRGB(...c,THREE.SRGBColorSpace);return [color.r,color.g,color.b]});
 g.setAttribute('color',new THREE.Float32BufferAttribute(linear,3));
 const mesh=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:o.finish==='ceramic'?.42:.92,side:THREE.DoubleSide}));
 mesh.position.copy(v(o.pos));mesh.receiveShadow=true;mesh.castShadow=!mobile;scene.add(mesh);continue;
}
if(o.glow){const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,transparent:true,depthWrite:false,opacity:.5}));sprite.position.copy(v(o.pos));sprite.scale.set(1.5,1.5,1);scene.add(sprite);glows.push(sprite);}
if(o.surface==='water'){const m=new THREE.Mesh(geom[o.kind],waterMat);m.position.copy(v(o.pos));m.scale.set(o.size[0],o.size[2],o.size[1]);scene.add(m);continue;}
if(o.kind==='torus'){const m=new THREE.Mesh(new THREE.TorusGeometry(o.size[0],o.size[1],8,96),mat(o));m.quaternion.copy(coord.clone().multiply(rot(o)));m.position.copy(v(o.pos));m.castShadow=!mobile;m.receiveShadow=true;scene.add(m);continue}
const k=[o.kind,o.color,o.emission||0,o.finish||''].join('|');if(!groups.has(k))groups.set(k,[]);groups.get(k).push(o)
}
for(const rows of groups.values()){const o=rows[0],m=new THREE.InstancedMesh(geom[o.kind],mat(o),rows.length);rows.forEach((r,i)=>{d.position.copy(v(r.pos));d.scale.set(r.size[0],r.size[2],r.size[1]);d.quaternion.copy(worldRot(r));d.updateMatrix();m.setMatrixAt(i,d.matrix)});m.castShadow=!mobile;m.receiveShadow=true;scene.add(m)}
const starPos=[];let seed=19;const rnd=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);for(let i=0;i<500;i++){const a=rnd()*Math.PI*2,h=.12+rnd()*.87,r=Math.sqrt(1-h*h)*150;starPos.push(Math.cos(a)*r,h*150,Math.sin(a)*r)}const stars=new THREE.BufferGeometry();stars.setAttribute('position',new THREE.Float32BufferAttribute(starPos,3));const starMesh=new THREE.Points(stars,new THREE.PointsMaterial({color:0xc8d7ef,size:.17,fog:false}));scene.add(starMesh);starMesh.visible=false;
const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.maxDistance=130;controls.minDistance=.35;controls.maxPolarAngle=Math.PI*.75;
let mode='orbit',view=world.views[0],yaw=0,pitch=0,drag=null;const keys=new Set(),clock=new THREE.Clock(),move=el('movement'),canvas=renderer.domElement;
function select(id){dirty=true;delete document.documentElement.dataset.renderedView;delete document.documentElement.dataset.renderedMode;view=world.views.find(x=>x.id===id)||world.views[0];el('heading').textContent=view.title;el('description').textContent=view.description;for(const b of el('places').children)b.setAttribute('aria-pressed',String(b.dataset.id===view.id));if(mode==='orbit'){camera.position.copy(v(view.eye));controls.target.copy(v(view.target));controls.update()}else{camera.position.copy(v(navigation?navigation.spawn(view.walk):view.walk));const t=v(view.target).sub(camera.position);yaw=Math.atan2(-t.x,-t.z);pitch=0;camera.rotation.set(pitch,yaw,0,'YXZ')}}
function setMode(m){mode=m;keys.clear();drag=null;controls.enabled=m==='orbit';move.classList.toggle('show',m==='walk');el('orbit').setAttribute('aria-pressed',String(m==='orbit'));el('walk').setAttribute('aria-pressed',String(m==='walk'));el('status').textContent=m==='orbit'?'ドラッグ：回転 / ピンチ・ホイール：拡大':'WASD・矢印：移動 / ドラッグ：視点変更';select(view.id)}
for(const p of world.views){const b=document.createElement('button');b.textContent=p.title;b.dataset.id=p.id;b.onclick=()=>select(p.id);el('places').append(b)}el('orbit').onclick=()=>setMode('orbit');el('walk').onclick=()=>setMode('walk');el('gamePlay').hidden=!gameBall;el('gamePlay').onclick=()=>{if(gameActive)return;select('game');gamePhase=0;gameActive=true;el('gamePlay').textContent='回転中…';};
const aliases={ArrowUp:'KeyW',ArrowLeft:'KeyA',ArrowDown:'KeyS',ArrowRight:'KeyD'};addEventListener('keydown',e=>{const k=aliases[e.code]||e.code;if(mode==='walk'&&['KeyW','KeyA','KeyS','KeyD'].includes(k)){e.preventDefault();keys.add(k)}});addEventListener('keyup',e=>keys.delete(aliases[e.code]||e.code));addEventListener('blur',()=>{keys.clear();drag=null});
for(const b of move.querySelectorAll('button')){b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(b.dataset.key)};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>keys.delete(b.dataset.key)}
canvas.addEventListener('pointerdown',e=>{if(mode==='walk'){drag=[e.clientX,e.clientY,e.pointerId];canvas.setPointerCapture(e.pointerId)}});canvas.addEventListener('pointermove',e=>{if(mode!=='walk'||!drag||drag[2]!==e.pointerId)return;yaw-=(e.clientX-drag[0])*.004;pitch=THREE.MathUtils.clamp(pitch-(e.clientY-drag[1])*.004,-1.2,1.2);drag=[e.clientX,e.clientY,e.pointerId]});for(const k of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(k,()=>drag=null);
function floor(x,y){if(navigation)return navigation.floor(x,y);if(Math.abs(x)<7.5&&y>-47.1&&y<-36.5)return .38;if(Math.abs(x)<4.1&&y>=18.28&&y<23.54)return Math.min(3.6,Math.max(.3,(Math.floor((y-18.28)/.42)+1)*.3));if(Math.abs(x)<32&&y>=23&&y<=55)return 3.7;return Math.hypot(x,y-1)<10.8?.5:Math.hypot(x,y-1)<13?.36:.12}
function valid(x,y,ox,oy){if(world.walkBounds){const b=world.walkBounds;if(Math.abs(x)>b.x||y<b.minY||y>b.maxY)return false;}else{if(Math.abs(x)>50||y<-51||y>55)return false;if(y>-29&&y<-14&&Math.abs(x)>3.1)return false;}if(Math.abs(floor(x,y)-floor(ox,oy))>.65)return false;return !world.objects.some(o=>o.solid&&Math.abs(x-o.pos[0])<o.size[0]/2+.3&&Math.abs(y-o.pos[1])<o.size[1]/2+.3&&floor(x,y)<o.pos[2]+o.size[2]/2)}
function drawScore(){if(!scoreCtx)return;scoreCtx.fillStyle='#e7d5ae';scoreCtx.fillRect(0,0,120,90);scoreCtx.font='bold 62px sans-serif';scoreCtx.textAlign='center';scoreCtx.fillStyle='#424947';scoreCtx.fillText(String(gameScore),60,69);scoreTexture.needsUpdate=true;}
let dirty=true,lastDraw=-Infinity;const markDirty=()=>{dirty=true;};controls.addEventListener('change',markDirty);
function tick(now){const elapsed=clock.getDelta(),dt=Math.min(elapsed,.05);const moving=keys.size>0||drag!==null||gameActive;if(gameActive&&gameBall){gamePhase=Math.min(Math.PI,gamePhase+Math.min(elapsed,.25)*2.5);gameCrank.rotation.z=gamePhase*2;gameBall.position.copy(v([6.5+.48*Math.cos(gamePhase),11.87+.22*Math.sin(gamePhase),.925]));if(gamePhase>=Math.PI){gameActive=false;gameScore=(gameScore+1)%10;drawScore();el('gamePlay').textContent='もう一度回す';document.documentElement.dataset.gameScore=String(gameScore);}}waterUniforms.time.value+=dt;if(mode==='walk'){camera.rotation.set(pitch,yaw,0,'YXZ');const f=Number(keys.has('KeyW'))-Number(keys.has('KeyS')),s=Number(keys.has('KeyD'))-Number(keys.has('KeyA')),n=Math.hypot(f,s)||1,dx=(-Math.sin(yaw)*f+Math.cos(yaw)*s)*dt*5/n,dz=(-Math.cos(yaw)*f-Math.sin(yaw)*s)*dt*5/n,x=camera.position.x,y=-camera.position.z;if(navigation){const [nx,ny]=navigation.move(x,y,dx,-dz);camera.position.x=nx;camera.position.z=-ny}else if(valid(x+dx,y-dz,x,y)){camera.position.x+=dx;camera.position.z+=dz}camera.position.y=THREE.MathUtils.lerp(camera.position.y,floor(camera.position.x,-camera.position.z)+1.65,.18)}else controls.update();if(!dirty&&!moving&&now-lastDraw<250)return;dirty=false;lastDraw=now;updateTaskLights();sky.position.copy(camera.position);renderer.render(scene,camera);if(new URLSearchParams(location.search).has('test')){const data=document.documentElement.dataset;data.camera=camera.position.toArray().map(n=>n.toFixed(3)).join(',');data.renderedView=view.id;data.renderedMode=mode;}}
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);dirty=true});const times=[
 {name:'夕暮れ',top:0x294c73,bottom:0xf0b48d,fog:0x8b9da4,sun:0xffcf99,energy:2.6,hemi:1.7,exposure:1.12,water:0xbb9c7c},
 {name:'夜',top:0x101c37,bottom:0x38465f,fog:0x394c62,sun:0x96b7ff,energy:.65,hemi:.7,exposure:1.1,water:0x6d91ad},
 {name:'朝',top:0x79b4db,bottom:0xffe2c2,fog:0xa6bdc7,sun:0xffe0aa,energy:3.1,hemi:2.2,exposure:1.03,water:0xd6c9a8}
];if(world.atmosphere){const a=world.atmosphere;Object.assign(times[0],{name:'標準光',top:a.sky[0],bottom:a.sky[1],fog:a.fog,sun:a.sun,water:a.water});}let ti=0;function applyTime(){dirty=true;const t=times[ti];el('time').textContent=t.name;skyUniforms.top.value.set(t.top);skyUniforms.bottom.value.set(t.bottom);scene.fog.color.set(t.fog);sun.color.set(t.sun);sun.intensity=t.energy;hemi.intensity=t.hemi;renderer.toneMappingExposure=t.exposure;waterUniforms.shallow.value.set(t.water);starMesh.visible=ti===1;orb.material.color.set(ti===1?0xcadfff:0xffe5b8);for(const g of glows)g.material.opacity=ti===1?.95:ti===2?.1:.45;if(!mobile)sun.shadow.needsUpdate=true;}
el('time').onclick=()=>{ti=(ti+1)%times.length;applyTime()};
const note=el('journal');try{note.value=localStorage.getItem('my-world-journal')||''}catch{}note.addEventListener('input',()=>{try{localStorage.setItem('my-world-journal',note.value);el('saved').textContent='端末内に保存済み'}catch{el('saved').textContent='保存できません'}});note.addEventListener('keydown',e=>e.stopPropagation());el('write').onclick=()=>{el('panel').hidden=!el('panel').hidden;if(!el('panel').hidden){keys.clear();note.focus()}};el('close').onclick=()=>{el('panel').hidden=true};el('focus').onclick=()=>{const h=el('hud');h.classList.toggle('quiet');el('focus').textContent=h.classList.contains('quiet')?'表示':'没入';};
setMode('orbit');applyTime();tick(performance.now());el('error').remove();document.documentElement.dataset.ready='true';renderer.setAnimationLoop(tick)
}
main().catch(e=>{el('error').textContent='読み込みに失敗しました。WebGLとネット接続を確認してください。 '+e.message;console.error(e)});
