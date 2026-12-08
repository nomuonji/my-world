import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {loadResidents,validateResidents,resolveResidents} from './residents.mjs';
const root=path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const own=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
const pick=(o,k,label)=>{if(!own(o,k))throw Error('Unknown '+label+': '+k);return o[k];};
const assert=(v,m)=>{if(!v)throw Error(m);};
const uniq=a=>[...new Set(a)];
const list=(v,label,max)=>{assert(Array.isArray(v)&&v.length<=max&&v.every(x=>typeof x==='string')&&uniq(v).length===v.length,'Invalid '+label);return v;};
// Independent visual budgets, not quotas.
export const SLOT_CAPS={close:{subject:5,nearby:4,people:3,surfaces:4,light:2,background:2},mid:{subject:5,nearby:5,people:4,architecture:4,surfaces:3,light:2,background:4},wide:{subject:4,nearby:3,people:4,architecture:5,surfaces:4,light:3,background:5}};
const SLOT_NAMES={subject:'主題の細部',nearby:'周辺物体・道具',people:'人物・身体・服装',architecture:'建築・空間・設備',surfaces:'素材・接合・床・摩耗',light:'光・色・反射',background:'背景・遠景'};
const GAPS={subject:'行為に必要な物のみ。新制度を設けない。',nearby:'道具の用途、置場、手の届く範囲を合わせる。',people:'職務・季節・身体動作に合う衣服と姿勢。観測者本人の顔・胴体は写さない。',architecture:'用途・支持・通路・遮蔽に従い、別区画の内部を混ぜない。',surfaces:'素材と荷重、接合、使用箇所、摩耗を対応させる。',light:'時刻・天候・実在の光源と影・反射を合わせる。',background:'距離に応じた解像度。遠隔地や見えない仕事は描かない。'};
export function detailSlots(e){return e.coverage??({object:['subject','nearby'],interaction:['subject','people'],architecture:['architecture','background'],language:['subject','nearby'],light:['light']})[e.layer]??[];}
function selectField(q,local){
 const caps=SLOT_CAPS[q.observer.scale],slots=Object.keys(caps),bySlot=Object.fromEntries(slots.map(s=>[s,[]])),used=new Set(),focus=new Set(q.focus);
 const rank=e=>(e.keywords??[]).filter(k=>q.subject.includes(k)).length;
 const fits=(e,s)=>detailSlots(e).includes(s)&&(s!=='subject'||focus.has(e.system));
 const add=(e,s)=>{bySlot[s].push(e);used.add(e.id);};
 const pins=list(q.detailIds??[],'detailIds',Object.values(caps).reduce((a,b)=>a+b,0));
 for(const id of pins){const e=local.find(x=>x.id===id);assert(e,'Detail not observable: '+id);const options=slots.filter(s=>fits(e,s)&&bySlot[s].length<caps[s]);assert(options.length,'No available visual slot for detail: '+id);options.sort((a,b)=>bySlot[a].length-bySlot[b].length||slots.indexOf(a)-slots.indexOf(b));add(e,options[0]);}
 const pool=s=>local.filter(e=>!used.has(e.id)&&fits(e,s));
 function fill(s){const a=pool(s).sort((a,b)=>rank(b)-rank(a)||Number(focus.has(b.system))-Number(focus.has(a.system))||detailSlots(a).length-detailSlots(b).length||a.id.localeCompare(b.id));if(a.length){add(a[0],s);return true;}return false;}
 if(!bySlot.subject.length)fill('subject');
 // Cover scarce slots before filling the rest; never duplicate evidence or borrow from another location.
 for(const s of slots.filter(s=>s!=='subject').sort((a,b)=>pool(a).length-pool(b).length||slots.indexOf(a)-slots.indexOf(b)))if(!bySlot[s].length)fill(s);
 let more=true;while(more){more=false;for(const s of slots)if(bySlot[s].length<caps[s]&&fill(s))more=true;}
 return {bySlot,chosen:Object.values(bySlot).flat(),pins,missing:slots.filter(s=>!bySlot[s].length),caps};
}

export function loadWorld(dir=root){
 const read=p=>fs.readFileSync(path.join(dir,p),'utf8').trimEnd(), json=p=>JSON.parse(read(p));
 const world=read('world.md'), rules={};
 for(const line of world.split('\n')){const m=line.match(/^([WNCM]\d{2}) (.+)$/);if(m){assert(!own(rules,m[1]),'Duplicate canon '+m[1]);rules[m[1]]=m[2];}}
 const d={rules,header:read('render-header.md'),locations:json('locations/index.json'),systems:json('systems/index.json'),actors:json('actors/index.json'),objects:json('objects/index.json'),time:json('timelines/index.json'),lenses:json('lenses/index.json')};
 d.details=Object.fromEntries([]);for(const f of fs.readdirSync(path.join(dir,'details')).filter(x=>x.endsWith('.json')).sort()){for(const item of json('details/'+f)){assert(!own(d.details,item.id),'Duplicate detail '+item.id);d.details[item.id]=item;}}
 d.residents=loadResidents(json('../photo/scenes.json'));
 validateWorld(d);return d;
}
export function validateWorld(d){
 validateResidents(d);
 const refs=a=>{assert(Array.isArray(a)&&a.length,'Missing canon refs');a.forEach(x=>pick(d.rules,x,'canon reference'));};
 for(const [id,s] of Object.entries(d.systems)){refs(s.refs);s.requires.forEach(x=>pick(d.systems,x,'dependency'));}
 const visiting=new Set(),done=new Set();function visit(id){assert(!visiting.has(id),'Cyclic dependency '+id);if(done.has(id))return;visiting.add(id);d.systems[id].requires.forEach(visit);visiting.delete(id);done.add(id);}
 Object.keys(d.systems).forEach(visit);
 for(const l of Object.values(d.locations)){refs(l.refs);l.systems.forEach(x=>pick(d.systems,x,'location system'));for(const z of Object.values(l.zones)){assert(z.fromYear===undefined||Number.isInteger(z.fromYear),'Invalid zone era');assert(z.toYear===undefined||(Number.isInteger(z.toYear)&&(z.fromYear===undefined||z.toYear>=z.fromYear)),'Invalid zone era');z.systems.forEach(x=>{pick(d.systems,x,'zone system');assert(l.systems.includes(x),'Zone system absent in location: '+x);});z.anchors.forEach(x=>pick(d.objects,x,'zone anchor'));z.day.forEach(x=>pick(d.time.phases,x,'zone time'));assert(Object.values(d.actors).some(a=>a.access.includes(z.access)),'No observer can access '+z.access);}}
 for(const [id,e] of Object.entries(d.details??{})){assert(/^d\d+$/.test(id)&&id===e.id,'Invalid detail ID '+id);const l=pick(d.locations,e.location,'detail location'),z=pick(l.zones,e.zone,'detail zone');assert(z.systems.includes(e.system),'Detail system unavailable '+id);refs(e.refs);assert(e.scales.length&&e.scales.every(x=>['wide','mid','close'].includes(x)),'Invalid detail scale '+id);assert(Number.isInteger(e.fromYear)&&typeof e.layer==='string'&&e.name&&e.visible&&e.cause,'Incomplete detail '+id);assert(e.toYear===undefined||(Number.isInteger(e.toYear)&&e.toYear>=e.fromYear),'Invalid detail era range '+id);const a=e.accountability;assert(a&&['expression','support'].includes(a.role)&&typeof a.rationale==='string'&&a.rationale.trim().length>0,'Missing detail accountability '+id);assert(![e.name,e.visible,e.cause].some(x=>x.trim()===a.rationale.trim()),'Copied detail accountability '+id);if(e.coverage!==undefined){list(e.coverage,'detail coverage',7);assert(e.coverage.length&&e.coverage.every(s=>Object.hasOwn(SLOT_NAMES,s)),'Invalid detail coverage '+id);}if(e.keywords!==undefined)list(e.keywords,'detail keywords',12);if(e.seasons!==undefined){list(e.seasons,'detail seasons',4);assert(e.seasons.length,'Empty detail seasons');e.seasons.forEach(x=>pick(d.time.seasons,x,'detail season'));}if(e.weather!==undefined){list(e.weather,'detail weather',3);assert(e.weather.length,'Empty detail weather');e.weather.forEach(x=>pick(d.time.weather,x,'detail weather'));}(e.phases??[]).forEach(x=>{pick(d.time.phases,x,'detail phase');assert(z.day.includes(x),'Detail phase unavailable '+id);});}
 for(const [id,o] of Object.entries(d.objects)){const line=pick(d.rules,o.ref,'object reference');assert(line.includes(id+' '),'Missing anchor identity '+id);}
}
export function resolveQuery(q,d=loadWorld()){
 assert(q&&typeof q==='object'&&!Array.isArray(q)&&/^[a-z0-9][a-z0-9-]{0,79}$/.test(q.id),'Invalid query id');
 const l=pick(d.locations,q.location,'location'), z=pick(l.zones,q.zone,'zone'), t=q.time??{}, o=q.observer??{};
 const year=pick(d.time.years,String(t.year),'year'),phase=pick(d.time.phases,t.phase,'phase'),season=pick(d.time.seasons,t.season,'season'),weather=pick(d.time.weather,t.weather,'weather');
 const actor=pick(d.actors,o.actor,'actor'),lens=pick(d.lenses,o.lens,'lens');
 assert(actor.access.includes(z.access),'Observer cannot access zone');
 assert(z.day.includes(t.phase),'Zone not available at this time');assert((z.fromYear===undefined||Number(t.year)>=z.fromYear)&&(z.toYear===undefined||Number(t.year)<=z.toYear),'Zone unavailable in this era');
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
 // Surroundings may use other locally observable systems, but close-ups retain focus scope.
 const eligible=Object.values(d.details??{}).filter(e=>e.location===q.location&&e.zone===q.zone&&z.systems.includes(e.system)&&(o.scale!=='close'||focus.includes(e.system))&&e.scales.includes(o.scale)&&Number(t.year)>=e.fromYear&&(e.toYear===undefined||Number(t.year)<=e.toYear)&&(!e.phases||e.phases.includes(t.phase))&&(!e.seasons||e.seasons.includes(t.season))&&(!e.weather||e.weather.includes(t.weather)));
 const field=selectField(q,eligible),chosen=field.chosen;
 const contextSystems=uniq(chosen.map(e=>e.system).filter(id=>!focus.includes(id)));
 contextSystems.forEach(add);[...focus,...contextSystems].forEach(x=>deps.delete(x));
 const fieldSections=Object.entries(field.bySlot).flatMap(([slot,items])=>['## '+SLOT_NAMES[slot],...(items.length?items.map(e=>e.name+'：'+e.visible+' 根拠：'+e.cause):['具体的な登録細部が不足。既知原稿に矛盾しない必要最小限の補完に留める。'+GAPS[slot]])]);
 // Preserve the common axioms and geographic/physical invariants; select concept/material clauses by causal references and closure.
 const selected=new Set(Object.keys(d.rules).filter(x=>x.startsWith('W')));['C01','C02','C06','C07','M06',...l.refs,...[...focus,...contextSystems].flatMap(x=>d.systems[x].refs),...Array.from(deps).flatMap(x=>d.systems[x].refs),...anchors.map(a=>d.objects[a.id].ref),...chosen.flatMap(e=>e.refs)].forEach(x=>selected.add(x));
 function closure(){for(const id of [...selected])for(const m of d.rules[id].matchAll(/\b[WNCM]\d{2}\b/g))if(own(d.rules,m[0])&&!selected.has(m[0])){selected.add(m[0]);closure();}}closure();
 const lines=Object.entries(d.rules).filter(([id])=>selected.has(id)).map(([id,v])=>id+' '+v);
 const systemView=id=>d.systems[id].historical?.[String(t.year)]??d.systems[id];
 const visible=focus.map(id=>id+'：'+systemView(id).visible.join('／'));
 const hidden=[...focus,...contextSystems,...deps].map(id=>id+'：'+systemView(id).hidden.join('／'));
 const residents=resolveResidents(q,d);
 const prompt=[d.header,'## 世界の法則（因果の根拠。文字として描かない）',...lines,'## 時間と観測位置',String(t.year)+'年：'+year,phase,season,weather,l.name+'：'+l.traits,z.historical?.[String(t.year)]??z.detail,Number(t.year)<2070?'共通原稿にある後年の制度・アンカー・流行は未来の帰結であって現時点の確定事項ではない。この年代専用の区画記述と細部を優先。年代の裏付けがない未来の形を再現しない。':'現在の年代の区画と細部を優先。','観測者：'+actor.name+'。'+actor.attention,'観測者の眼の位置をカメラとし、観測者自身の顔・頭・胴体を画面に写さない。必要なら自分の手や視界端の袖だけ。鏡に本人を映す構図も指定がない限り避ける。高さ '+o.height+'、縮尺 '+o.scale+'。','## 主題（未観測の構成案）',q.subject,'既知設定に反しない局所的な人物・道具・行為は補完してよい。新制度や遠隔地の外観を勝手に確定しない。','## 画面内の要素候補（主題に必要なものだけ）',...visible,'## 視野全体の構成契約','同じ観測位置の主題・周辺・人物・建築・素材・光・背景を一つの空間として構成する。全項目を同じ強さで目立たせず、候補が矛盾するなら同時に強制しない。視野と遮蔽を優先し、遠隔地・不可視の原因・説明を文字や別画面として描かない。未記述の領域は限定的な創作補完であり、確定設定ではない。',...fieldSections,...residents.lines,'## 見えない因果（他の場所を画面に混ぜない）',...hidden,'## 対立（主題と関係する一つを自然に見せる）',...focus.map(x=>systemView(x).conflict),'## 連続性',...anchorLines,'指定外のアンカーを必須としない。遠景から細部を精読させない。','## 撮影',lens.direction,'夜に昼の自然光を使わない。閉店時は昼の営業風景を再演しない。空間の遮蔽、支持、手の接触、材質を守る。背景は説明図ではない。'+(residents.selected.length?'写真様式の背景と住人固有の描画文化が同居する一枚の観測画像。':'一枚の写真。')].join('\n\n')+'\n';
 return {prompt,trace:{residents:residents.selected,eligibleResidents:residents.eligible,residentImpacts:residents.impact,residentReferences:residents.references,query:q.id,location:q.location,zone:q.zone,visible:focus,hidden:[...deps],rules:[...selected],anchors:anchors.map(x=>x.id),observer:o.actor,year:t.year,details:chosen.map(e=>e.id),requestedDetails:field.pins,bySlot:Object.fromEntries(Object.entries(field.bySlot).map(([s,items])=>[s,items.map(e=>e.id)])),slotCaps:field.caps,missingSlots:field.missing,localContextSystems:contextSystems,eligibleDetails:eligible.map(e=>e.id),detailAccountability:chosen.map(e=>({id:e.id,...e.accountability}))}};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{const arg=process.argv[2];if(arg==='--catalog'){const d=loadWorld();console.log(JSON.stringify({locations:d.locations,residents:d.residents,actors:d.actors,lenses:d.lenses,time:d.time,anchors:d.objects,details:Object.values(d.details).map(({id,name,location,zone,system,scales,fromYear,toYear,phases,coverage,seasons,weather,layer})=>({id,name,location,zone,system,scales,fromYear,toYear,phases,coverage:detailSlots({coverage,layer}),seasons,weather}))},null,2));}else{assert(arg,'Usage: node manuscript/build/compile-query.mjs <query.json|-> [--trace]');const q=JSON.parse(fs.readFileSync(arg==='-'?0:arg,'utf8'));const r=resolveQuery(q);process.stdout.write(process.argv.includes('--trace')?JSON.stringify(r,null,2)+'\n':r.prompt);}}catch(e){console.error(e.message);process.exitCode=1;}
}
