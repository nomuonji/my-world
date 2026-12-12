export const statuses={draft:"試作",accepted:"採用",hold:"保留",rejected:"不採用"};
export function combine(catalog,scenes){const names=new Map((catalog.packages||[]).map(p=>[p.id,p.name]));const items=catalog.characters.map(c=>({...c,packageName:names.get(c.packageId)}));const ids=new Set(items.map(c=>c.id));for(const s of scenes.scenes.filter(s=>s.resident)){if(ids.has(s.id))continue;items.push({id:s.id,name:s.title,story:s.description,design:s.resident.identity,portrait:"../photo/images/"+s.file,kind:"resident",medium:s.resident.medium,status:"accepted",scene:s.id,place:s.place});ids.add(s.id)}return items}
export function currentStatus(c,local){const v=local[c.id]?.status;return Object.hasOwn(statuses,v)?v:c.status}
export function filter(items,local,{query="",kind="",status="",packageId="",rating=""}={}){const q=query.trim().toLowerCase();return items.filter(c=>(!kind||c.kind===kind)&&(!rating||(rating==="rated"?Object.keys(ratingsOf(local,c.id)).length>0:Object.keys(ratingsOf(local,c.id)).length===0))&&(!packageId||(packageId==="ungrouped"?!c.packageId:c.packageId===packageId))&&(!status||currentStatus(c,local)===status)&&(!q||[c.id,c.name,c.story,c.design,c.place,c.medium,c.version,c.versionLabel,c.packageName,c.role].filter(Boolean).join(" ").toLowerCase().includes(q)))}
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

export const ratingAxes={score:"総合",edge:"エッジ",appeal:"キャッチーさ・可愛さ"};
export function validRating(value){return Number.isInteger(value)&&value>=0&&value<=100}
export function ratingsOf(local,id){const raw=local[id]?.ratings||{};return Object.fromEntries(Object.keys(ratingAxes).filter(k=>validRating(raw[k])).map(k=>[k,raw[k]]))}
export function ratingPatch(local,id,axis,value){if(!Object.hasOwn(ratingAxes,axis))throw Error("Unknown rating axis");const ratings=ratingsOf(local,id);if(value===null)delete ratings[axis];else{if(!validRating(value))throw Error("Invalid rating");ratings[axis]=value}return {ratings,ratedAt:new Date().toISOString()}}
export function feedbackReport(items,local){return {schema:1,source:"my-world-character-ratings",scale:"0–100; omitted = unrated",ratings:items.flatMap(c=>{const ratings=ratingsOf(local,c.id);if(!Object.keys(ratings).length)return [];return [{id:c.id,name:c.name,familyId:c.familyId||c.id,version:c.version||null,portrait:new URL(c.portrait,"https://nomuonji.github.io/my-world/characters/").href,ratings,note:typeof local[c.id]?.note==="string"?local[c.id].note:"",ratedAt:local[c.id]?.ratedAt||null}]})}}
