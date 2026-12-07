export function validateCatalog(c){
 if(c?.schema!==1||!Array.isArray(c.scenes)||!Array.isArray(c.regions))throw Error('Invalid photo catalog');
 const ids=new Set(),regions=new Set(c.regions.map(r=>r.id)),files=new Set();
 for(const s of c.scenes){if(!/^[a-z0-9-]+$/.test(s.id)||ids.has(s.id)||!regions.has(s.region)||!s.title||!s.time||!s.actor||!s.description||!s.status||!Array.isArray(s.links)||!/^[-a-z0-9]+\.webp$/.test(s.file)||files.has(s.file))throw Error('Invalid scene '+s.id);ids.add(s.id);files.add(s.file);if(s.source!==null&&!/^[a-f0-9]{40}$/.test(s.source))throw Error('Invalid source '+s.id);if(s.query!==null&&!/^[a-z0-9-]+$/.test(s.query))throw Error('Invalid query '+s.id);}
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
