import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url));
export function compile(rootDir=root,check=false){
 const read=p=>fs.readFileSync(path.join(rootDir,p),'utf8').trimEnd();
 const manifest=JSON.parse(read('atlas.json')), world=read('world.md'), header=read('render-header.md');
 if(manifest.schemaVersion!==1||!Array.isArray(manifest.scenes)||!Array.isArray(manifest.requiredCoverage))throw Error('Invalid atlas');
 const ids=new Set(), paths=new Set(), coverage=new Set(), rules=new Set([...world.matchAll(/^([WNCM]\d{2}) /gm)].map(m=>m[1]));
 const entries=[];
 for(const s of manifest.scenes){
  if(!/^\d{2}-[a-z-]+$/.test(s.group)||!/^\d{2}-[a-z-]+$/.test(s.id)||ids.has(s.id)||!s.title||!Array.isArray(s.coverage)||!Array.isArray(s.refs)||!s.refs.length)throw Error('Invalid or duplicate scene: '+s.id);
  ids.add(s.id);for(const r of s.refs)if(!rules.has(r))throw Error('Unknown causal reference: '+r);
  s.coverage.forEach(x=>coverage.add(x));const rel=s.group+'/'+s.id+'.md';paths.add(rel);
  const body=read('scenes/'+rel);if(!body.includes('## R｜撮影')||body.length<100)throw Error('Incomplete scene: '+s.id);
  const value=header+'\n\n'+world+'\n\n## S｜'+s.id+' '+s.title+'\n'+body+'\n';entries.push([rel,value]);
 }
 for(const c of manifest.requiredCoverage)if(!coverage.has(c))throw Error('Missing coverage: '+c);
 function walk(dir){if(!fs.existsSync(dir))return [];return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name)]);}
 for(const folder of ['scenes','prompts'])for(const p of walk(path.join(rootDir,folder))){const rel=path.relative(path.join(rootDir,folder),p).split(path.sep).join('/');if(!paths.has(rel))throw Error('Unregistered file: '+folder+'/'+rel);}
 for(const [rel,value] of entries){const target=path.join(rootDir,'prompts',rel);if(check){if(!fs.existsSync(target)||fs.readFileSync(target,'utf8')!==value)throw Error('Stale/missing prompt: '+rel);}else{fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,value);}}
 return {scenes:entries.length,coverage:coverage.size};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){console.log(compile(root,process.argv.includes('--check')));}
