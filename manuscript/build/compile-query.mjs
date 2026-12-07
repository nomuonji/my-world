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
 d.details=Object.fromEntries([]);for(const f of fs.readdirSync(path.join(dir,'details')).filter(x=>x.endsWith('.json')).sort()){for(const item of json('details/'+f)){assert(!own(d.details,item.id),'Duplicate detail '+item.id);d.details[item.id]=item;}}
 validateWorld(d);return d;
}
export function validateWorld(d){
 const refs=a=>{assert(Array.isArray(a)&&a.length,'Missing canon refs');a.forEach(x=>pick(d.rules,x,'canon reference'));};
 for(const [id,s] of Object.entries(d.systems)){refs(s.refs);s.requires.forEach(x=>pick(d.systems,x,'dependency'));}
 const visiting=new Set(),done=new Set();function visit(id){assert(!visiting.has(id),'Cyclic dependency '+id);if(done.has(id))return;visiting.add(id);d.systems[id].requires.forEach(visit);visiting.delete(id);done.add(id);}
 Object.keys(d.systems).forEach(visit);
 for(const l of Object.values(d.locations)){refs(l.refs);l.systems.forEach(x=>pick(d.systems,x,'location system'));for(const z of Object.values(l.zones)){z.systems.forEach(x=>{pick(d.systems,x,'zone system');assert(l.systems.includes(x),'Zone system absent in location: '+x);});z.anchors.forEach(x=>pick(d.objects,x,'zone anchor'));z.day.forEach(x=>pick(d.time.phases,x,'zone time'));assert(Object.values(d.actors).some(a=>a.access.includes(z.access)),'No observer can access '+z.access);}}
 for(const [id,e] of Object.entries(d.details??{})){assert(/^d\d+$/.test(id)&&id===e.id,'Invalid detail ID '+id);const l=pick(d.locations,e.location,'detail location'),z=pick(l.zones,e.zone,'detail zone');assert(z.systems.includes(e.system),'Detail system unavailable '+id);refs(e.refs);assert(e.scales.length&&e.scales.every(x=>['wide','mid','close'].includes(x)),'Invalid detail scale '+id);assert(Number.isInteger(e.fromYear)&&typeof e.layer==='string'&&e.name&&e.visible&&e.cause,'Incomplete detail '+id);assert(e.toYear===undefined||(Number.isInteger(e.toYear)&&e.toYear>=e.fromYear),'Invalid detail era range '+id);const a=e.accountability;assert(a&&['expression','support'].includes(a.role)&&typeof a.rationale==='string'&&a.rationale.trim().length>0,'Missing detail accountability '+id);assert(![e.name,e.visible,e.cause].some(x=>x.trim()===a.rationale.trim()),'Copied detail accountability '+id);if(e.keywords!==undefined)list(e.keywords,'detail keywords',12);(e.phases??[]).forEach(x=>{pick(d.time.phases,x,'detail phase');assert(z.day.includes(x),'Detail phase unavailable '+id);});}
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
 // Details are locally available visual evidence, not additional systems or mandatory set dressing.
 const eligible=Object.values(d.details??{}).filter(e=>e.location===q.location&&e.zone===q.zone&&focus.includes(e.system)&&e.scales.includes(o.scale)&&Number(t.year)>=e.fromYear&&(e.toYear===undefined||Number(t.year)<=e.toYear)&&(!e.phases||e.phases.includes(t.phase)));
 const cap=o.scale==='close'?3:o.scale==='wide'?3:4;
 let chosen=[];if(q.detailIds!==undefined){const ids=list(q.detailIds,'detailIds',cap);chosen=ids.map(id=>{const e=pick(d.details,id,'detail');assert(eligible.includes(e),'Detail not observable: '+id);return e;});}else{
 const layers=new Set(),covered=new Set(),relevance=e=>(e.keywords??[]).filter(k=>q.subject.includes(k)).length;while(chosen.length<cap){const rest=eligible.filter(e=>!chosen.includes(e)).sort((a,b)=>relevance(b)-relevance(a)||(Number(!covered.has(b.system))*2+Number(!layers.has(b.layer)))-(Number(!covered.has(a.system))*2+Number(!layers.has(a.layer)))||a.id.localeCompare(b.id));if(!rest.length)break;const e=rest[0];chosen.push(e);layers.add(e.layer);covered.add(e.system);}}
 // Preserve the common axioms and geographic/physical invariants; select concept/material clauses by causal references and closure.
 const selected=new Set(Object.keys(d.rules).filter(x=>x.startsWith('W')));['C01','C02','C06','C07','M06',...l.refs,...focus.flatMap(x=>d.systems[x].refs),...Array.from(deps).flatMap(x=>d.systems[x].refs),...anchors.map(a=>d.objects[a.id].ref),...chosen.flatMap(e=>e.refs)].forEach(x=>selected.add(x));
 function closure(){for(const id of [...selected])for(const m of d.rules[id].matchAll(/\b[WNCM]\d{2}\b/g))if(own(d.rules,m[0])&&!selected.has(m[0])){selected.add(m[0]);closure();}}closure();
 const lines=Object.entries(d.rules).filter(([id])=>selected.has(id)).map(([id,v])=>id+' '+v);
 const systemView=id=>d.systems[id].historical?.[String(t.year)]??d.systems[id];
 const visible=focus.map(id=>id+'：'+systemView(id).visible.join('／'));
 const hidden=[...focus,...deps].map(id=>id+'：'+systemView(id).hidden.join('／'));
 const prompt=[d.header,'## 世界の法則（因果の根拠。文字として描かない）',...lines,'## 時間と観測位置',String(t.year)+'年：'+year,phase,season,weather,l.name+'：'+l.traits,z.historical?.[String(t.year)]??z.detail,Number(t.year)<2070?'共通原稿にある後年の制度・アンカー・流行は未来の帰結であって現時点の確定事項ではない。この年代専用の区画記述と細部を優先。年代の裏付けがない未来の形を再現しない。':'現在の年代の区画と細部を優先。','観測者：'+actor.name+'。'+actor.attention,'観測者の眼の位置をカメラとし、観測者自身の顔・頭・胴体を画面に写さない。必要なら自分の手や視界端の袖だけ。鏡に本人を映す構図も指定がない限り避ける。高さ '+o.height+'、縮尺 '+o.scale+'。','## 主題（未観測の構成案）',q.subject,'既知設定に反しない局所的な人物・道具・行為は補完してよい。新制度や遠隔地の外観を勝手に確定しない。','## 画面内の要素候補（主題に必要なものだけ）',...visible,'## この場所・縮尺で使える具体的な細部（候補。主題に必要な少数を自然に選ぶ）',...chosen.map(e=>e.name+'：'+e.visible+' 根拠：'+e.cause),'## 見えない因果（他の場所を画面に混ぜない）',...hidden,'## 対立（主題と関係する一つを自然に見せる）',...focus.map(x=>systemView(x).conflict),'## 連続性',...anchorLines,'指定外のアンカーを必須としない。遠景から細部を精読させない。','## 撮影',lens.direction,'夜に昼の自然光を使わない。閉店時は昼の営業風景を再演しない。空間の遮蔽、支持、手の接触、材質を守る。背景は説明図ではない。一枚の写真。'].join('\n\n')+'\n';
 return {prompt,trace:{query:q.id,location:q.location,zone:q.zone,visible:focus,hidden:[...deps],rules:[...selected],anchors:anchors.map(x=>x.id),observer:o.actor,year:t.year,details:chosen.map(e=>e.id),eligibleDetails:eligible.map(e=>e.id),detailAccountability:chosen.map(e=>({id:e.id,...e.accountability}))}};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{const arg=process.argv[2];if(arg==='--catalog'){const d=loadWorld();console.log(JSON.stringify({locations:d.locations,actors:d.actors,lenses:d.lenses,time:d.time,anchors:d.objects,details:Object.values(d.details).map(({id,name,location,zone,system,scales,fromYear,toYear,phases})=>({id,name,location,zone,system,scales,fromYear,toYear,phases}))},null,2));}else{assert(arg,'Usage: node manuscript/build/compile-query.mjs <query.json|-> [--trace]');const q=JSON.parse(fs.readFileSync(arg==='-'?0:arg,'utf8'));const r=resolveQuery(q);process.stdout.write(process.argv.includes('--trace')?JSON.stringify(r,null,2)+'\n':r.prompt);}}catch(e){console.error(e.message);process.exitCode=1;}
}
