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
