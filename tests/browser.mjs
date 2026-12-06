import {chromium, devices} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const browser=await chromium.launch({headless:true,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
fs.mkdirSync('dist/browser',{recursive:true});
for(const [name,opts] of [['desktop',{viewport:{width:1440,height:900}}],['mobile',{...devices['Pixel 7']}]]){
 const ctx=await browser.newContext(opts);const p=await ctx.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'&&/THREE.WebGLProgram|shader error|WebGLRenderer/.test(m.text()))errors.push(m.text())});
 await p.goto('http://127.0.0.1:8000/',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.documentElement.dataset.ready==='true',{},{timeout:60000});
 assert.equal(await p.locator('#heading').textContent(),'水辺の書斎');await p.waitForTimeout(500);await p.screenshot({path:'dist/browser/'+name+'-study.png'});
 await p.locator('[data-id="forum"]').click();await p.waitForTimeout(400);await p.screenshot({path:'dist/browser/'+name+'-forum.png'});
 await p.locator('#time').click();assert.equal(await p.locator('#time').textContent(),'夜');await p.waitForTimeout(400);await p.screenshot({path:'dist/browser/'+name+'-night.png'});
 await p.locator('#walk').click();assert.equal(await p.locator('#walk').getAttribute('aria-pressed'),'true');
 if(name==='desktop'){await p.keyboard.down('KeyW');await p.waitForTimeout(350);await p.keyboard.up('KeyW')}else{await p.locator('[data-key="KeyW"]').tap()}
 await p.locator('#write').click();await p.locator('#journal').fill('local-only test');await p.reload();await p.waitForFunction(()=>document.documentElement.dataset.ready==='true',{},{timeout:60000});await p.locator('#write').click();assert.equal(await p.locator('#journal').inputValue(),'local-only test');assert.deepEqual(errors,[]);
 await ctx.close();
}
await browser.close();
