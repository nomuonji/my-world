import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {resolveQuery,loadWorld} from '../build/compile-query.mjs';
const world=loadWorld();
for (const id of ["relay-gym-night","unfinished-shop-customer","field-tasting-morning"]) test(id+' fills a complete local view without importing another location',()=>{const q=JSON.parse(fs.readFileSync(new URL('../queries/examples/'+id+'.json',import.meta.url),'utf8'));const r=resolveQuery(q,world);assert.deepEqual(r.trace.missingSlots,[]);assert.equal(r.trace.details.length,8);assert.ok(r.trace.details.every(id=>world.details[id].zone===q.zone));assert.throws(()=>resolveQuery({...q,time:{...q.time,year:2045}},world),/era/);assert.throws(()=>resolveQuery({...q,detailIds:['d'+(q.id==='relay-gym-night'?309:301)]},world),/not observable/);});
