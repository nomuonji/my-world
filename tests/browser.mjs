import {chromium, devices} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
fs.mkdirSync('dist/browser',{recursive:true});
async function rendered(p,id,mode='orbit'){await p.waitForFunction(({id,mode})=>{const d=document.documentElement.dataset;return d.renderedView===id&&d.renderedMode===mode&&!!d.camera},{id,mode},{timeout:60000});}
async function walkForward(p,id){await rendered(p,id,'walk');const before=await p.locator('html').getAttribute('data-camera');await p.keyboard.down('KeyW');try{await p.waitForFunction(previous=>{const a=previous.split(',').map(Number),b=(document.documentElement.dataset.camera||'').split(',').map(Number);return b.length===3&&Math.hypot(b[0]-a[0],b[2]-a[2])>.08},before,{timeout:30000});}finally{await p.keyboard.up('KeyW');}}

for(const [name,opts] of [['desktop',{viewport:{width:1440,height:900}}],['mobile',{...devices['Pixel 7']}]]){
 const ctx=await browser.newContext(opts);const p=await ctx.newPage();const errors=[];p.setDefaultTimeout(60000);p.on('pageerror',e=>{errors.push(e.message);console.error(name,e.message)});p.on('requestfailed',r=>console.error(name,'request failed',r.url(),r.failure()?.errorText));p.on('console',m=>{if(m.type()==='error'&&/THREE.WebGLProgram|shader error|WebGLRenderer/.test(m.text()))errors.push(m.text())});
 await p.goto('http://127.0.0.1:8000/?concept=evening&test=1',{waitUntil:'domcontentloaded'});try{await p.waitForFunction(()=>document.documentElement.dataset.ready==='true',{},{timeout:60000})}catch(e){console.error('evening startup:',await p.locator('#error').textContent({timeout:1000}).catch(()=>'(no error element)'),errors);await p.screenshot({timeout:60000,path:'dist/browser/'+name+'-evening-error.png'});throw e;}
 assert.equal(await p.locator('html').getAttribute('data-concept'),'evening');
 for(const id of ['study','market','forum','repair','stage','quay','game','overlook','label','food','archive']){await p.locator('[data-id="'+id+'"]').click();await rendered(p,id);await p.screenshot({timeout:60000,path:'dist/browser/'+name+'-evening-'+id+'.png'});}
 await p.locator('#gamePlay').click();await p.waitForFunction(()=>document.documentElement.dataset.gameScore==='1',{},{timeout:30000});await p.locator('#gamePlay').click();await p.waitForFunction(()=>document.documentElement.dataset.gameScore==='2',{},{timeout:30000});
 await p.locator('#walk').click();await p.locator('[data-id="overlook"]').click();await rendered(p,'overlook','walk');if(name==='desktop'){await walkForward(p,'overlook');}else{const b=await p.locator('[data-key="KeyW"]').boundingBox();assert(b);const before=await p.locator('html').getAttribute('data-camera');const cdp=await ctx.newCDPSession(p);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2}]});try{await p.waitForFunction(previous=>{const a=previous.split(',').map(Number),b=(document.documentElement.dataset.camera||'').split(',').map(Number);return b.length===3&&Math.hypot(b[0]-a[0],b[2]-a[2])>.08},before,{timeout:30000});}finally{await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();}}
 assert.deepEqual(errors,[]);
 await p.goto('http://127.0.0.1:8000/?concept=baseline',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.documentElement.dataset.ready==='true',{},{timeout:60000});
 assert.equal(await p.locator('#heading').textContent(),'水辺の書斎');await p.waitForTimeout(500);await p.screenshot({timeout:60000,path:'dist/browser/'+name+'-study.png'});
 await p.locator('[data-id="forum"]').click();await p.waitForTimeout(400);await p.screenshot({timeout:60000,path:'dist/browser/'+name+'-forum.png'});
 await p.locator('#time').click();assert.equal(await p.locator('#time').textContent(),'夜');await p.waitForTimeout(400);await p.screenshot({timeout:60000,path:'dist/browser/'+name+'-night.png'});
 await p.locator('#walk').click();assert.equal(await p.locator('#walk').getAttribute('aria-pressed'),'true');
 if(name==='desktop'){await p.keyboard.down('KeyW');await p.waitForTimeout(350);await p.keyboard.up('KeyW')}else{await p.locator('[data-key="KeyW"]').tap()}
 await p.locator('#write').click();await p.locator('#journal').fill('local-only test');await p.reload();await p.waitForFunction(()=>document.documentElement.dataset.ready==='true',{},{timeout:60000});await p.locator('#write').click();assert.equal(await p.locator('#journal').inputValue(),'local-only test');assert.deepEqual(errors,[]);
 for(const id of ['nature','festival','memory']){
   await p.goto('http://127.0.0.1:8000/?concept='+id+'&test=1',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.documentElement.dataset.ready==='true',{},{timeout:60000});assert.equal(await p.locator('html').getAttribute('data-concept'),id);
   await p.waitForTimeout(500);await p.screenshot({timeout:60000,path:'dist/browser/'+name+'-'+id+'-study.png'});
   await p.locator('[data-id="forum"]').click();await rendered(p,'forum');await p.screenshot({timeout:60000,path:'dist/browser/'+name+'-'+id+'-forum.png'});
   await p.locator('[data-id="overlook"]').click();await rendered(p,'overlook');await p.screenshot({timeout:60000,path:'dist/browser/'+name+'-'+id+'-overlook.png'});
   await p.locator('#walk').click();await rendered(p,'overlook','walk');if(name==='desktop'){await walkForward(p,'overlook');}
   await p.locator('#reviewOpen').click();await p.locator('#fitRating').selectOption('2');await p.locator('#visualRating').selectOption('4');await p.locator('#reviewNote').fill('local review '+id);await p.reload();await p.waitForFunction(()=>document.documentElement.dataset.ready==='true',{},{timeout:60000});await p.locator('#reviewOpen').click();assert.equal(await p.locator('#fitRating').inputValue(),'2');assert.equal(await p.locator('#visualRating').inputValue(),'4');assert.equal(await p.locator('#reviewNote').inputValue(),'local review '+id);await p.locator('#reviewClose').click();
 }
 assert.deepEqual(errors,[]);await p.locator('#concept').selectOption('nature');await p.waitForFunction(()=>document.documentElement.dataset.ready==='true'&&document.documentElement.dataset.concept==='nature');await ctx.close();
}
await browser.close();
