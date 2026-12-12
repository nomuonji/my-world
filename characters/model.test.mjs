import test from "node:test";import assert from "node:assert/strict";import fs from "node:fs";import {combine,filter,readLocal,saveLocal,currentStatus,statuses,groupVariants,groupPackages,collectionStats,galleryEntries,ratingsOf,ratingPatch,feedbackReport,validRating} from "./model.mjs";
const catalog=JSON.parse(fs.readFileSync(new URL("./catalog.json",import.meta.url)));const scenes=JSON.parse(fs.readFileSync(new URL("../photo/scenes.json",import.meta.url)));const items=combine(catalog,scenes);
test("unique IDs, actual image bytes, resident sources and valid categories",()=>{assert.equal(new Set(items.map(c=>c.id)).size,items.length);assert.ok(items.some(c=>c.id==="brow-lift"));assert.ok(items.some(c=>c.id==="red-carpet"));for(const c of items){assert.ok(Object.hasOwn(statuses,c.status));assert.ok(["resident","animation"].includes(c.kind));const bytes=fs.readFileSync(new URL(c.portrait,import.meta.url));assert.equal(bytes.toString("ascii",0,4),"RIFF");assert.equal(bytes.toString("ascii",8,12),"WEBP");if(c.scene)assert.ok(scenes.scenes.some(s=>s.id===c.scene))}for(const s of scenes.scenes.filter(s=>s.resident))assert.ok(items.some(c=>c.id===s.id));});
test("category, query, local status and empty result are independent",()=>{const sample=[{id:"a",name:"眉",kind:"animation",status:"draft"},{id:"b",name:"別",kind:"animation",status:"accepted"},{id:"c",name:"眉",kind:"resident",status:"accepted"}];assert.deepEqual(filter(sample,{}, {kind:"animation",query:"眉"}).map(c=>c.id),["a"]);const local={a:{status:"accepted"},b:{status:"hold"}};assert.deepEqual(filter(sample,local,{kind:"animation",status:"accepted"}).map(c=>c.id),["a"]);assert.deepEqual(filter(sample,{}, {kind:"animation",status:"accepted"}).map(c=>c.id),["b"]);assert.equal(currentStatus(sample[0],{}),"draft");assert.equal(filter(sample,{}, {query:"nonexistent-xyz"}).length,0)});
test("local data persists, corrupt data safely recovers and failure is observable",()=>{let raw;const storage={getItem:()=>raw,setItem:(_,v)=>raw=v};const data={"red-carpet":{status:"hold",note:"memo"}};assert.equal(saveLocal(storage,data),true);assert.deepEqual(readLocal(storage),data);raw="bad";assert.deepEqual(readLocal(storage),{});assert.equal(saveLocal({setItem(){throw Error("quota")}},data),false)});

test("line beast is retained as an accepted searchable resident with its original illustration",()=>{const c=filter(items,{}, {kind:"resident",status:"accepted",query:"線の獣"});assert.equal(c.length,1);assert.equal(c[0].id,"line-beast");assert.equal(c[0].portrait,"images/line-beast.webp");});


test("six human animation portraits are independently selectable and have distinct alpha-enabled lossless WebP assets",()=>{const ids=["oversized-bureaucrat","red-track-bob","grocery-philosopher","stamp-clerk","striped-slacker","red-coat-grandmother"];const found=filter(items,{}, {kind:"animation",status:"draft"});const digests=new Set();for(const id of ids){const c=found.find(x=>x.id===id);assert.ok(c,id);assert.equal(c.portrait,`images/${id}.webp`);assert.equal(c.assetStatus,"transparent still");const bytes=fs.readFileSync(new URL(c.portrait,import.meta.url));assert.equal(bytes.toString("ascii",12,16),"VP8L");assert.equal(bytes[20],0x2f);assert.ok(bytes.readUInt32LE(21)&0x10000000,"alpha bit missing");digests.add(bytes.toString("base64"));}assert.equal(digests.size,ids.length);});

test("human families group 12 distinct versions, retaining existing IDs and independent local evaluation",()=>{
const ids=["oversized-bureaucrat","red-track-bob","grocery-philosopher","stamp-clerk","striped-slacker","red-coat-grandmother"];
const groups=groupVariants(items);const digests=new Set();
for(const id of ids){const g=groups.find(x=>x.id===id);assert.ok(g,id);assert.deepEqual(g.variants.map(v=>v.version),["A","B"]);assert.deepEqual(g.variants.map(v=>v.id),[id,id+"-b"]);
for(const v of g.variants){assert.ok(v.versionLabel);assert.equal(v.familyId,id);const bytes=fs.readFileSync(new URL(v.portrait,import.meta.url));assert.equal(bytes.toString("ascii",12,16),"VP8L");assert.ok(bytes.readUInt32LE(21)&0x10000000);digests.add(bytes.toString("base64"))}
const local={[id]:{status:"accepted",note:"A only"}};assert.equal(currentStatus(g.variants[0],local),"accepted");assert.equal(currentStatus(g.variants[1],local),"draft");assert.equal(local[id+"-b"],undefined);assert.deepEqual(groupVariants(filter(g.variants,local,{status:"accepted"}))[0].variants.map(v=>v.id),[id]);
}assert.equal(digests.size,12);
assert.equal(groupVariants(filter(items,{}, {query:"黄色いコート"}))[0].variants[0].id,"red-coat-grandmother-b");
assert.equal(groups.find(x=>x.id==="brow-lift").variants.length,1);
});

test("packages retain independent characters, six two-version families and six new design references",()=>{
const sections=groupPackages(items,catalog.packages);
assert.deepEqual(sections.map(p=>p.id),["daily-absurdity","cast-02","lead-duo","ungrouped"]);
const [old,fresh,leads,ungrouped]=sections;
assert.equal(old.groups.length,6);assert.equal(old.groups.reduce((n,g)=>n+g.variants.length,0),12);
assert.equal(fresh.groups.length,6);assert.equal(fresh.groups.reduce((n,g)=>n+g.variants.length,0),6);
assert.ok(ungrouped.groups.some(g=>g.id==="brow-lift"));assert.ok(ungrouped.groups.some(g=>g.id==="line-beast"));
assert.equal(groupVariants(filter(items,{}, {packageId:"cast-02"})).length,6);
assert.equal(groupVariants(filter(items,{}, {query:"MY WORLD キャスト"})).length,6);
assert.equal(groupPackages(filter(items,{}, {query:"nonexistent"}),catalog.packages).length,0);
const catalogIds=new Set(catalog.packages.map(p=>p.id));
for(const c of catalog.characters)if(c.packageId)assert.ok(catalogIds.has(c.packageId));
const images=new Set();
for(const g of fresh.groups){const c=g.variants[0];assert.equal(c.assetStatus,"background reference crop");assert.ok(c.role&&c.expressionSheet);for(const path of [c.portrait,c.expressionSheet]){const b=fs.readFileSync(new URL(path,import.meta.url));assert.equal(b.toString("ascii",8,12),"WEBP");images.add(b.toString("base64"))}}
assert.equal(images.size,12);const sheet=fs.readFileSync(new URL(fresh.sheet,import.meta.url));assert.equal(sheet.toString("ascii",8,12),"WEBP");assert.ok(!images.has(sheet.toString("base64")));
});

test("collection navigation and gallery comparison use the same filtered variants",()=>{
const stats=collectionStats(items,catalog.packages);assert.equal(stats[0].designs,items.length);assert.equal(stats[0].groups,groupVariants(items).length);assert.deepEqual(stats.find(p=>p.id==="daily-absurdity"),{id:"daily-absurdity",name:"日常の異形",groups:6,designs:12});
const groups=groupVariants(filter(items,{}, {packageId:"daily-absurdity"}));assert.equal(galleryEntries(groups).length,6);assert.equal(galleryEntries(groups,true).length,12);
const active=new Map([["stamp-clerk","stamp-clerk-b"]]);assert.equal(galleryEntries(groups,false,active).find(x=>x.group.id==="stamp-clerk").c.id,"stamp-clerk-b");
const filtered=groupVariants(filter(items,{"stamp-clerk":{status:"accepted"}},{packageId:"daily-absurdity",status:"accepted"}));assert.equal(galleryEntries(filtered,false,active)[0].c.id,"stamp-clerk");assert.equal(galleryEntries(filtered,true).length,1);
});

test("rating zero is evaluated, invalid scores are rejected, and versions remain independent",()=>{const local={a:{status:"accepted",note:"好き"},b:{ratings:{score:101}}};local.a={...local.a,...ratingPatch(local,"a","score",0)};assert.deepEqual(ratingsOf(local,"a"),{score:0});assert.deepEqual(ratingsOf(local,"b"),{});assert.equal(local.a.status,"accepted");assert.equal(local.a.note,"好き");for(const n of [-1,101,3.5,NaN,"50",null])assert.equal(validRating(n),false);assert.throws(()=>ratingPatch(local,"a","edge",101));local.a={...local.a,...ratingPatch(local,"a","edge",85)};assert.deepEqual(ratingsOf(local,"a"),{score:0,edge:85});local.a={...local.a,...ratingPatch(local,"a","score",null)};assert.deepEqual(ratingsOf(local,"a"),{edge:85});const sample=[{id:"a",name:"A"},{id:"b",name:"B"}];assert.deepEqual(filter(sample,local,{rating:"rated"}).map(x=>x.id),["a"]);assert.deepEqual(filter(sample,local,{rating:"unrated"}).map(x=>x.id),["b"])});
test("feedback export excludes unscored designs and retains actual numeric evidence and version identity",()=>{const sample=[{id:"a",name:"A",portrait:"images/a.webp",familyId:"f",version:"A"},{id:"b",name:"B",portrait:"images/b.webp",familyId:"f",version:"B"},{id:"c",name:"C",portrait:"images/c.webp"}];const local={a:{ratings:{score:0,edge:90},note:"理由"},b:{ratings:{appeal:72}},c:{note:"memo"},missing:{ratings:{score:100}}};const report=feedbackReport(sample,local);assert.equal(report.ratings.length,2);assert.equal(report.ratings[0].ratings.score,0);assert.equal(report.ratings[0].note,"理由");assert.equal(report.ratings[1].version,"B");assert.equal(report.ratings[0].portrait,"https://nomuonji.github.io/my-world/characters/images/a.webp");assert.equal(Object.hasOwn(report.ratings[1].ratings,"score"),false)});


test("lead duo has two independent three-version families with unique alpha WebP assets",()=>{const groups=groupVariants(filter(items,{}, {packageId:"lead-duo"}));assert.equal(groups.length,2);const digests=new Set();for(const g of groups){assert.deepEqual(g.variants.map(v=>v.version),["A","B","C"]);for(const v of g.variants){assert.equal(v.status,"draft");assert.equal(v.assetStatus,"transparent still");const bytes=fs.readFileSync(new URL(v.portrait,import.meta.url));assert.equal(bytes.toString("ascii",12,16),"VP8L");assert.ok(bytes.readUInt32LE(21)&0x10000000);digests.add(bytes.toString("base64"));}const [a,b]=g.variants;const local={[a.id]:ratingPatch({},a.id,"score",90)};assert.deepEqual(ratingsOf(local,a.id),{score:90});assert.deepEqual(ratingsOf(local,b.id),{});}assert.equal(digests.size,6);assert.equal(galleryEntries(groups).length,2);assert.equal(galleryEntries(groups,true).length,6);});
