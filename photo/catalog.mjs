export function validateCatalog(c){
 if(c?.schema!==1||!Array.isArray(c.scenes)||!Array.isArray(c.regions))throw Error('Invalid photo catalog');
 const ids=new Set(),regions=new Set(c.regions.map(r=>r.id)),files=new Set();
 for(const s of c.scenes){if(!/^[a-z0-9-]+$/.test(s.id)||ids.has(s.id)||!regions.has(s.region)||(s.unlocated!==undefined&&typeof s.unlocated!=='boolean')||!s.title||!s.time||!s.actor||!s.description||!s.status||!Array.isArray(s.links)||!/^[-a-z0-9]+\.webp$/.test(s.file)||files.has(s.file))throw Error('Invalid scene '+s.id);ids.add(s.id);files.add(s.file);if(s.source!==null&&!/^[a-f0-9]{40}$/.test(s.source))throw Error('Invalid source '+s.id);if(s.query!==null&&!/^[a-z0-9-]+$/.test(s.query))throw Error('Invalid query '+s.id);}
 if(!ids.has(c.start))throw Error('Invalid start');
 for(const s of c.scenes)if(s.links.some(id=>!ids.has(id)||id===s.id)||new Set(s.links).size!==s.links.length)throw Error('Invalid links '+s.id);
 return c;
}
export function chooseScene(c,id){return c.scenes.find(s=>s.id===id)??c.scenes.find(s=>s.id===c.start);}
export function adjacent(c,id,delta){const i=c.scenes.findIndex(s=>s.id===chooseScene(c,id).id);return c.scenes[(i+delta+c.scenes.length)%c.scenes.length];}
export function knownFile(c,name){return c.scenes.find(s=>s.file===name);}

/** Read only the uncompressed, bounded asset-pack format produced for this viewer.
 * No paths are extracted to disk; only exact catalog filenames are admitted. */
export function unpackStoredPhotos(c,buffer){
 if(buffer.byteLength>25*1024*1024)throw Error('素材パックが大きすぎます');
 const d=new DataView(buffer),decoder=new TextDecoder('utf-8',{fatal:true});let off=0,count=0;const entries=[],seen=new Set();
 while(off+4<=d.byteLength){
  const sig=d.getUint32(off,true);
  if(sig===0x02014b50||sig===0x06054b50){if(!count)throw Error('空の素材パック');return entries;}
  if(sig!==0x04034b50||off+30>d.byteLength||++count>100)throw Error('素材パック形式が不正');
  const flags=d.getUint16(off+6,true),method=d.getUint16(off+8,true),size=d.getUint32(off+18,true),raw=d.getUint32(off+22,true),nl=d.getUint16(off+26,true),xl=d.getUint16(off+28,true);
  const start=off+30+nl+xl,end=start+size;
  if((flags&9)!==0||method!==0||size!==raw||end>d.byteLength||size>15*1024*1024||nl>1024)throw Error('このZIPは非圧縮素材パックではありません。展開したWebPを選択してください。');
  const path=decoder.decode(new Uint8Array(buffer,off+30,nl));const m=/^(?:photo\/images\/)?([a-z0-9-]+\.webp)$/.exec(path);
  if(m&&knownFile(c,m[1])){if(seen.has(m[1]))throw Error('重複画像');seen.add(m[1]);entries.push({name:m[1],bytes:buffer.slice(start,end)});}
  off=end;
 }
 throw Error('素材パックが途中で切れています');
}

export function validateSpatial(c){
 const g=c.spatial;
 if(g?.schema!==1||g.unit!=='schematic'||!Array.isArray(g.bounds)||g.bounds.length!==2||!g.bounds.every(n=>Number.isFinite(n)&&n>0)||!Array.isArray(g.nodes)||!Array.isArray(g.edges))throw Error('Invalid spatial plan');
 const ids=new Set(),seen=new Set(),scenes=new Set(c.scenes.filter(s=>!s.unlocated&&s.region!=='region'&&c.regions.some(r=>r.id===s.region&&Number.isFinite(r.x)&&Number.isFinite(r.y))).map(s=>s.id)),[w,h]=g.bounds;
 for(const n of g.nodes){if(!/^[a-z0-9-]+$/.test(n.id)||ids.has(n.id)||!n.label||!Number.isFinite(n.x)||!Number.isFinite(n.y)||n.x<0||n.y<0||n.x>w||n.y>h)throw Error('Invalid spatial node');ids.add(n.id);if(n.scene){if(!scenes.has(n.scene)||seen.has(n.scene))throw Error('Invalid spatial scene');seen.add(n.scene);const f=g.facades?.[n.scene];if(!f||![f.x,f.y,f.w,f.h].every(Number.isFinite)||f.w<=0||f.h<=0||f.x-f.w/2<0||f.x+f.w/2>w||f.y-f.h/2<0||f.y+f.h/2>h)throw Error('Invalid facade');}}
 if(seen.size!==scenes.size)throw Error('Missing spatial scene');
 const edgeIds=new Set();for(const e of g.edges){if(!Array.isArray(e)||e.length!==2||e[0]===e[1]||e.some(id=>!ids.has(id)))throw Error('Invalid spatial edge');const k=[...e].sort().join('/');if(edgeIds.has(k))throw Error('Duplicate spatial edge');edgeIds.add(k);}
 const visit=new Set([g.nodes[0].id]);let changed=true;while(changed){changed=false;for(const [a,b] of g.edges){if(visit.has(a)&&!visit.has(b)){visit.add(b);changed=true;}if(visit.has(b)&&!visit.has(a)){visit.add(a);changed=true;}}}if(visit.size!==ids.size)throw Error('Disconnected spatial plan');
 return g;
}
export function walkPath(g,from,to){
 if(!g.nodes.some(n=>n.id===from)||!g.nodes.some(n=>n.id===to))return [];
 const pending=[[from]],visited=new Set([from]);
 while(pending.length){const p=pending.shift(),last=p.at(-1);if(last===to)return p;for(const [a,b] of g.edges){const n=a===last?b:b===last?a:null;if(n&&!visited.has(n)){visited.add(n);pending.push([...p,n]);}}}return [];
}
export function sceneNode(g,id){return g.nodes.find(n=>n.scene===id);}
export function direction(g,from,to){const a=g.nodes.find(n=>n.id===from),b=g.nodes.find(n=>n.id===to);if(!a||!b||from===to)return '';const dx=b.x-a.x,dy=b.y-a.y;return Math.abs(dx)>Math.abs(dy)?dx>0?'東':'西':dy>0?'南':'北';}
