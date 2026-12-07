import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {compile} from './build.mjs';
const root=path.dirname(fileURLToPath(import.meta.url));
function fixture(fn){const t=fs.mkdtempSync(path.join(os.tmpdir(),'world-manuscript-'));try{for(const n of ['world.md','atlas.json','render-header.md','scenes','prompts'])fs.cpSync(path.join(root,n),path.join(t,n),{recursive:true});fn(t);}finally{fs.rmSync(t,{recursive:true,force:true});}}
test('committed standalone prompts match sources and cover atlas',()=>{const a=JSON.parse(fs.readFileSync(path.join(root,'atlas.json'),'utf8'));assert.ok(a.scenes.length>0);assert.equal(compile(root,true).scenes,a.scenes.length);});
test('shared world edit invalidates output, then reaches every prompt',()=>fixture(t=>{fs.appendFileSync(path.join(t,'world.md'),'\nTEST-WORLD-CHANGE\n');assert.throws(()=>compile(t,true),/Stale/);compile(t);const a=JSON.parse(fs.readFileSync(path.join(t,'atlas.json')));for(const s of a.scenes)assert.ok(fs.readFileSync(path.join(t,'prompts',s.group,s.id+'.md'),'utf8').includes('TEST-WORLD-CHANGE'));compile(t,true);}));
test('missing coverage and unknown causal references are rejected',()=>fixture(t=>{const p=path.join(t,'atlas.json'), a=JSON.parse(fs.readFileSync(p));a.requiredCoverage.push('nonexistent');fs.writeFileSync(p,JSON.stringify(a));assert.throws(()=>compile(t,true),/Missing coverage/);a.requiredCoverage.pop();a.scenes[0].refs.push('W99');fs.writeFileSync(p,JSON.stringify(a));assert.throws(()=>compile(t,true),/Unknown causal/);}));
test('unregistered source and duplicate scene rejected',()=>fixture(t=>{fs.writeFileSync(path.join(t,'scenes','unexpected.md'),'test');assert.throws(()=>compile(t,true),/Unregistered/);fs.unlinkSync(path.join(t,'scenes','unexpected.md'));const p=path.join(t,'atlas.json'),a=JSON.parse(fs.readFileSync(p));a.scenes.push(a.scenes[0]);fs.writeFileSync(p,JSON.stringify(a));assert.throws(()=>compile(t,true),/duplicate/);}));
