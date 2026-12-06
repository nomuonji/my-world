import fs from 'node:fs';import {concepts,makeWorld} from './concepts.mjs';
fs.mkdirSync(new URL('../dist/concepts/',import.meta.url),{recursive:true});
for(const c of concepts.filter(c=>c.id!=='baseline'))fs.writeFileSync(new URL('../dist/concepts/'+c.id+'.json',import.meta.url),JSON.stringify(makeWorld(c.id))+'\n');
