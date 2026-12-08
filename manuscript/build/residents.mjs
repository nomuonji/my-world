// Read the approved portrait catalog as the single source of resident identity.
// The additional world settings are provisional fiction, not new approval or a schedule.
export function loadResidents(catalog){
 const residents={};
 for(const s of catalog.scenes){
  if(!s.resident)continue;
  if(!s.status?.includes('住人イラスト・採用')||Object.hasOwn(residents,s.id))throw Error('Invalid approved resident '+s.id);
  residents[s.id]={...s.resident,id:s.id,title:s.title,location:s.region,description:s.description,image:'photo/images/'+s.file};
 }
 return residents;
}
export function validateResidents(d){
 for(const [id,r] of Object.entries(d.residents??{})){
  const z=d.locations[r.location]?.zones?.[r.zone];
  if(!z||z.access!=='public'||r.settingStatus!=='provisional'||!Number.isInteger(r.fromYear)||!Object.hasOwn(d.time.years,String(r.fromYear)))throw Error('Invalid resident location or era '+id);
  for(const k of ['identity','medium','agency','action','impact','image'])if(typeof r[k]!=='string'||!r[k].trim())throw Error('Incomplete resident '+id+' '+k);
  if(!Array.isArray(r.phases)||!r.phases.length||r.phases.some(p=>!z.day.includes(p)))throw Error('Invalid resident phases '+id);
  if(!Array.isArray(r.scales)||!r.scales.length||r.scales.some(s=>!['mid','wide'].includes(s)))throw Error('Invalid resident scales '+id);
 }
}
export function resolveResidents(q,d){
 const local=Object.values(d.residents??{}).filter(r=>r.location===q.location&&r.zone===q.zone&&Number(q.time.year)>=r.fromYear);
 const eligible=local.filter(r=>r.phases.includes(q.time.phase)&&r.scales.includes(q.observer.scale));
 const requested=q.residentIds;
 if(requested!==undefined&&(!Array.isArray(requested)||requested.length>2||requested.some(x=>typeof x!=='string')||new Set(requested).size!==requested.length))throw Error('Invalid residentIds');
 const selected=requested===undefined?eligible.slice(0,2):requested.map(id=>{const r=eligible.find(x=>x.id===id);if(!r)throw Error('Resident not observable: '+id);return r;});
 const impact=local.filter(r=>q.observer.scale!=='close');
 const lines=[];
 if(impact.length)lines.push('## 住人と共存する環境（局所設定案）',...impact.map(r=>r.title+'の有無にかかわらない周囲の変化：'+r.impact));
 if(selected.length)lines.push('## この地点で出会いうる住人',...selected.flatMap(r=>[r.title+'（'+r.id+'）／参照画像：'+r.image,r.description,'同一性：'+r.identity,'固有の描画文化：'+r.medium,'主体性：'+r.agency,'観測候補：'+r.action]),requested===undefined?'登場は自然に視野に入る場合だけ。不在でもよい。':'明示指定の住人を主題と矛盾しない位置に登場させる。','住人の固有の描画文化を背景の写真様式に統一しない。一つの空間に同居させ、接地・遮蔽・スケールを整合させる。見世物、説明札、無断の身体改変にしない。参照画像を画像生成時に別途渡す。');
 return {lines,selected:selected.map(r=>r.id),eligible:eligible.map(r=>r.id),impact:impact.map(r=>r.id),references:selected.map(r=>({id:r.id,image:r.image,medium:r.medium}))};
}
