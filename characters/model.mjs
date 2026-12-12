export const statuses={draft:"試作",accepted:"採用",hold:"保留",rejected:"不採用"};
export function combine(catalog,scenes){const names=new Map((catalog.packages||[]).map(p=>[p.id,p.name]));const items=catalog.characters.map(c=>({...c,packageName:names.get(c.packageId)}));const ids=new Set(items.map(c=>c.id));for(const s of scenes.scenes.filter(s=>s.resident)){if(ids.has(s.id))continue;items.push({id:s.id,name:s.title,story:s.description,design:s.resident.identity,portrait:"../photo/images/"+s.file,kind:"resident",medium:s.resident.medium,status:"accepted",scene:s.id,place:s.place});ids.add(s.id)}return items}
export function currentStatus(c,local){const v=local[c.id]?.status;return Object.hasOwn(statuses,v)?v:c.status}
export function filter(items,local,{query="",kind="",status="",packageId=""}={}){const q=query.trim().toLowerCase();return items.filter(c=>(!kind||c.kind===kind)&&(!packageId||(packageId==="ungrouped"?!c.packageId:c.packageId===packageId))&&(!status||currentStatus(c,local)===status)&&(!q||[c.id,c.name,c.story,c.design,c.place,c.medium,c.version,c.versionLabel,c.packageName,c.role].filter(Boolean).join(" ").toLowerCase().includes(q)))}
export function readLocal(storage){try{const data=JSON.parse(storage.getItem("my-world-characters-v1")||"{}");return data&&typeof data==="object"&&!Array.isArray(data)?data:{}}catch{return {}}}
export function saveLocal(storage,data){try{storage.setItem("my-world-characters-v1",JSON.stringify(data));return true}catch{return false}}

export function groupVariants(items){const groups=new Map();for(const c of items){const key=c.familyId||c.id;if(!groups.has(key))groups.set(key,{id:key,variants:[]});groups.get(key).variants.push(c)}return [...groups.values()].map(g=>({...g,variants:g.variants.sort((a,b)=>(a.version||"").localeCompare(b.version||"",undefined,{numeric:true}))}))}

export function groupPackages(items,packages=[]){
 const groups=groupVariants(items);const sections=new Map(packages.map(p=>[p.id,{...p,groups:[]}]));
 for(const g of groups){const key=g.variants[0].packageId||"ungrouped";if(!sections.has(key))sections.set(key,{id:key,name:key==="ungrouped"?"単独キャラクター":key,groups:[]});sections.get(key).groups.push(g)}
 return [...sections.values()].filter(p=>p.groups.length);
}

export function collectionStats(items,packages=[]){return [{id:"",name:"すべてのキャラ",groups:groupVariants(items).length,designs:items.length},...groupPackages(items,packages).map(p=>({id:p.id,name:p.name,groups:p.groups.length,designs:p.groups.reduce((n,g)=>n+g.variants.length,0)}))]}
export function galleryEntries(groups,compare=false,active=new Map()){return groups.flatMap(g=>compare?g.variants.map(c=>({c,group:g})): [{c:g.variants.find(v=>v.id===active.get(g.id))||g.variants[0],group:g}])}
