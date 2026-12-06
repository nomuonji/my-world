import assert from 'node:assert/strict';import {blockers} from './sightlines.mjs';import fs from 'node:fs';import {makeEvening} from '../scenes/evening.mjs';import {createNavigation} from '../navigation.mjs';
const w=makeEvening(),nav=createNavigation(w);
const catalog=fs.readFileSync(new URL('../docs/DETAIL_CATALOG.md',import.meta.url),'utf8');
const ids=[...catalog.matchAll(/^\| ([FTRCLMH]\d{2}) \|/gm)].map(m=>m[1]);
assert.equal(new Set(ids).size,60);
for(const id of ids)assert(w.objects.some(o=>o.catalog===id),'missing '+id);
for(const o of w.objects){assert(o.pos.every(Number.isFinite)&&o.size.every(Number.isFinite));assert(o.size[0]>0&&o.size[1]>0&&(o.kind==='torus'||o.size[2]>0));if(o.kind==='graphic')assert(fs.existsSync(new URL('../assets/graphics/'+o.graphic+'.svg',import.meta.url)));}
const seen=new Set(),q=[];const key=(x,y)=>x+','+y;const start=nav.spawn(w.views[0].walk).map(n=>Math.round(n*2));q.push(start.slice(0,2));seen.add(key(...q[0]));
for(let i=0;i<q.length;i++){const [x,y]=q[i];for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy,k=key(nx,ny);if(seen.has(k)||!nav.canStep(x/2,y/2,nx/2,ny/2))continue;seen.add(k);q.push([nx,ny]);}}
for(const view of w.views){const p=nav.spawn(view.walk);const x=Math.round(p[0]*2),y=Math.round(p[1]*2);let ok=false;for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)if(seen.has(key(x+i,y+j))&&nav.canStep((x+i)/2,(y+j)/2,p[0],p[1]))ok=true;assert(ok,'unreachable '+view.id);}
assert(!nav.clear(-7.2,-3.9),'counter collision');assert(!nav.clear(0,18.5),'canal boundary');assert(w.objects.some(o=>o.interactive==='gameBall'));console.log('Evening: 60 catalog IDs represented; '+w.views.length+' connected viewpoints, '+seen.size+' reachable cells');

assert(w.objects.filter(o=>o.finish==='glass').length===2);assert(w.objects.filter(o=>o.kind==='mesh'&&o.catalog==='T03').every(o=>o.vertices.length>300));assert(w.objects.filter(o=>o.interactive==='gameCrank').length===2);assert(w.objects.some(o=>o.name==='Handheld microphone'));assert(w.objects.some(o=>o.name==='Receiving lot card'));

const archive=w.views.find(v=>v.id==='archive');assert(nav.clear(archive.eye[0],archive.eye[1]),'archive camera must not start inside a wall');assert(w.objects.some(o=>o.name==='Freight hull'));assert(w.objects.some(o=>o.name==='Repaired shoe upper'));

assert(w.lights.length===9);assert(w.lights.every(l=>l.pos.length===3&&l.target.length===3&&l.power>0));assert(w.objects.some(o=>o.name==='Dispatch lot card'));assert(w.objects.some(o=>o.name==='Repair seam'));

// Regression: open lending aperture and visible sign corners.
const labelView=w.views.find(v=>v.id==='label'), sign=w.objects.find(o=>o.name==='House Burger sign');
for(const y of [-.98,0,.98])for(const z of [-.36,0,.36])assert.deepEqual(blockers(w,labelView.eye,[sign.pos[0]+.006,sign.pos[1]+y,sign.pos[2]+z],o=>o.catalog==='F01'),[],'sign visible at nine sample points');
assert.deepEqual(blockers(w,archive.eye,[17,-2.5,1.8],o=>o.catalog==='M03'||o.catalog==='M04'),[],'lending aperture visible');

assert(w.objects.filter(o=>o.name==='Sewn curved street canopy').length===6);assert(w.objects.filter(o=>o.name==='Inherited freight gantry upright').length===2);assert(w.objects.some(o=>o.name==='Rain catch basin'));
