import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const own=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
const pick=(o,k,label)=>{if(!own(o,k))throw Error('Unknown '+label+': '+k);return o[k];};
const assert=(v,m)=>{if(!v)throw Error(m);};
const uniq=a=>[...new Set(a)];
const list=(v,label,max)=>{assert(Array.isArray(v)&&v.length<=max&&v.every(x=>typeof x==='string')&&uniq(v).length===v.length,'Invalid '+label);return v;};
export function loadWorld(dir=root){
 const read=p=>fs.readFileSync(path.join(dir,p),'utf8').trimEnd(), json=p=>JSON.parse(read(p));
 const world=read('world.md'), rules={};
 for(const line of world.split('\n')){const m=line.match(/^([WNCM]\d{2}) (.+)$/);if(m){assert(!own(rules,m[1]),'Duplicate canon '+m[1]);rules[m[1]]=m[2];}}
 const d={rules,header:read('render-header.md'),locations:json('locations/index.json'),systems:json('systems/index.json'),actors:json('actors/index.json'),objects:json('objects/index.json'),time:json('timelines/index.json'),lenses:json('lenses/index.json')};
 validateWorld(d);return d;
}
export function validateWorld(d){
 const refs=a=>{assert(Array.isArray(a)&&a.length,'Missing canon refs');a.forEach(x=>pick(d.rules,x,'canon reference'));};
 for(const [id,s] of Object.entries(d.systems)){refs(s.refs);s.requires.forEach(x=>pick(d.systems,x,'dependency'));}
 const visiting=new Set(),done=new Set();function visit(id){assert(!visiting.has(id),'Cyclic dependency '+id);if(done.has(id))return;visiting.add(id);d.systems[id].requires.forEach(visit);visiting.delete(id);done.add(id);}
 Object.keys(d.systems).forEach(visit);
 for(const l of Object.values(d.locations)){refs(l.refs);l.systems.forEach(x=>pick(d.systems,x,'location system'));for(const z of Object.values(l.zones)){z.systems.forEach(x=>{pick(d.systems,x,'zone system');assert(l.systems.includes(x),'Zone system absent in location: '+x);});z.anchors.forEach(x=>pick(d.objects,x,'zone anchor'));z.day.forEach(x=>pick(d.time.phases,x,'zone time'));assert(Object.values(d.actors).some(a=>a.access.includes(z.access)),'No observer can access '+z.access);}}
 for(const [id,o] of Object.entries(d.objects)){const line=pick(d.rules,o.ref,'object reference');assert(line.includes(id+' '),'Missing anchor identity '+id);}
}
export function resolveQuery(q,d=loadWorld()){
 assert(q&&typeof q==='object'&&!Array.isArray(q)&&/^[a-z0-9][a-z0-9-]{0,79}$/.test(q.id),'Invalid query id');
 const l=pick(d.locations,q.location,'location'), z=pick(l.zones,q.zone,'zone'), t=q.time??{}, o=q.observer??{};
 const year=pick(d.time.years,String(t.year),'year'),phase=pick(d.time.phases,t.phase,'phase'),season=pick(d.time.seasons,t.season,'season'),weather=pick(d.time.weather,t.weather,'weather');
 const actor=pick(d.actors,o.actor,'actor'),lens=pick(d.lenses,o.lens,'lens');
 assert(actor.access.includes(z.access),'Observer cannot access zone');
 assert(z.day.includes(t.phase),'Zone not available at this time');
 assert(lens.scales.includes(o.scale)&&lens.height.includes(o.height),'Incompatible lens, scale or height');
 assert(!(o.height==='child-eye'&&o.actor!=='student'),'Child-eye requires student observer');
 assert(!(o.height==='workbench'&&!['worker','craftsperson'].includes(o.actor)),'Workbench viewpoint requires worker');
 assert(!(o.lens==='domestic'&&q.zone!=='apartment'),'Domestic lens requires domestic zone');
 assert(!(o.lens==='institutional'&&!['counter','clinic','school'].includes(q.zone)),'Institutional lens requires service or school zone');
 assert(!(o.lens==='overview'&&q.zone!=='overlook'),'Overview lens requires overlook');
 assert(typeof q.subject==='string'&&q.subject.trim().length>0&&q.subject.length<=500,'Invalid subject');
 const focus=list(q.focus,'focus',o.scale==='close'?1:3);assert(focus.length,'Empty focus');
 for(const id of focus){pick(d.systems,id,'focus');assert(z.systems.includes(id),'Focus not visible in zone: '+id);}
 // Only selected local systems are visible; their transitive suppliers remain causal, not rendered as extra locations.
 const deps=new Set();function add(id){for(const v of d.systems[id].requires){if(!deps.has(v)){deps.add(v);add(v);}}}focus.forEach(add);focus.forEach(x=>deps.delete(x));
 const anchors=q.anchors??[];assert(Array.isArray(anchors)&&anchors.length<=(o.scale==='close'?1:o.scale==='wide'?0:3),'Too many anchors for scale');assert(uniq(anchors.map(a=>a?.id)).length===anchors.length,'Duplicate anchor');
 const anchorLines=anchors.map(a=>{const v=pick(d.objects,a?.id,'anchor');assert(z.anchors.includes(a.id),'Anchor not available in zone: '+a.id);assert(Number(t.year)>=v.year,'Anchor unavailable in this era: '+a.id);
 if(v.states){const state=pick(v.states,a.state,'anchor state');assert(!(q.zone==='apartment'&&a.state==='during'),'Repair state inconsistent with home zone');return a.id+'：'+state+' 同じ個体として扱う。';}
 assert(a.state===undefined,'Unknown state for '+a.id);return a.id+'：共通原稿の形・色・交換箇所を保持する型の実例。同一個体の同時移動を主張しない。';});
 // Preserve the common axioms and geographic/physical invariants; select concept/material clauses by causal references and closure.
 const selected=new Set(Object.keys(d.rules).filter(x=>x.startsWith('W')));['C01','C02','C06','C07','M06',...l.refs,...focus.flatMap(x=>d.systems[x].refs),...Array.from(deps).flatMap(x=>d.systems[x].refs),...anchors.map(a=>d.objects[a.id].ref)].forEach(x=>selected.add(x));
 function closure(){for(const id of [...selected])for(const m of d.rules[id].matchAll(/\b[WNCM]\d{2}\b/g))if(own(d.rules,m[0])&&!selected.has(m[0])){selected.add(m[0]);closure();}}closure();
 const lines=Object.entries(d.rules).filter(([id])=>selected.has(id)).map(([id,v])=>id+' '+v);
 const visible=focus.map(id=>id+'：'+d.systems[id].visible.join('／'));
 const hidden=[...focus,...deps].map(id=>id+'：'+d.systems[id].hidden.join('／'));
 const prompt=[d.header,'## 世界の法則（因果の根拠。文字として描かない）',...lines,'## 時間と観測位置',String(t.year)+'年：'+year,phase,season,weather,l.name+'：'+l.traits,z.detail,'観測者：'+actor.name+'。'+actor.attention,'観測者の眼の位置をカメラとし、本人を画面中央に置かない。高さ '+o.height+'、縮尺 '+o.scale+'。','## 主題（未観測の構成案）',q.subject,'既知設定に反しない局所的な人物・道具・行為は補完してよい。新制度や遠隔地の外観を勝手に確定しない。','## 画面内の要素候補（主題に必要なものだけ）',...visible,'## 見えない因果（他の場所を画面に混ぜない）',...hidden,'## 対立（主題と関係する一つを自然に見せる）',...focus.map(x=>d.systems[x].conflict),'## 連続性',...anchorLines,'指定外のアンカーを必須としない。遠景から細部を精読させない。','## 撮影',lens.direction,'夜に昼の自然光を使わない。閉店時は昼の営業風景を再演しない。空間の遮蔽、支持、手の接触、材質を守る。背景は説明図ではない。一枚の写真。'].join('\n\n')+'\n';
 return {prompt,trace:{query:q.id,location:q.location,zone:q.zone,visible:focus,hidden:[...deps],rules:[...selected],anchors:anchors.map(x=>x.id),observer:o.actor,year:t.year}};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{const arg=process.argv[2];if(arg==='--catalog'){const d=loadWorld();console.log(JSON.stringify({locations:d.locations,actors:d.actors,lenses:d.lenses,time:d.time,anchors:d.objects},null,2));}else{assert(arg,'Usage: node manuscript/build/compile-query.mjs <query.json|-> [--trace]');const q=JSON.parse(fs.readFileSync(arg==='-'?0:arg,'utf8'));const r=resolveQuery(q);process.stdout.write(process.argv.includes('--trace')?JSON.stringify(r,null,2)+'\n':r.prompt);}}catch(e){console.error(e.message);process.exitCode=1;}
}
