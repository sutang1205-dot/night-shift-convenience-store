const fs=require('fs'),path=require('path'),assert=require('assert/strict'),{spawn}=require('child_process');
const {chromium}=require('C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1119-907-0_26.1119.907.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright');
const exe=path.resolve(__dirname,'../发行版/夜班便利店-七夜-便携版.exe');
const env={...process.env,NIGHT_SHIFT_TEST_PROFILE:path.resolve(__dirname,'../验证/portable-test-profile')};delete env.ELECTRON_RUN_AS_NODE;
async function launch(){
 const child=spawn(exe,['--remote-debugging-port=19371'],{env,windowsHide:true,stdio:'ignore'});let endpoint;
 for(let i=0;i<90;i++){try{const r=await fetch('http://127.0.0.1:19371/json/version');endpoint=(await r.json()).webSocketDebuggerUrl;if(endpoint)break;}catch(e){}await new Promise(r=>setTimeout(r,500));}
 if(!endpoint)throw Error('Portable did not expose running browser');
 const browser=await chromium.connectOverCDP(endpoint);const context=browser.contexts()[0];let page=context.pages()[0]||await context.waitForEvent('page');await page.waitForSelector('#btn-story-start');return {child,browser,page};
}
(async()=>{
 let {child,browser,page}=await launch();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.locator('#btn-story-start').click();await page.getByRole('button',{name:'收好线索，开门营业'}).click();
 const snap=await page.evaluate(()=>JSON.parse(localStorage.getItem('night_shift_store_saves_v2'))[0]);assert(snap.full.story);
 await page.screenshot({path:path.resolve(__dirname,'../验证/11-便携版实际运行.png')});
 await page.evaluate(()=>window.close());await browser.close();await new Promise(r=>setTimeout(r,2500));
 ({child,browser,page}=await launch());page.on('pageerror',e=>errors.push(e.message));
 await page.locator('#btn-open-load').click();await page.locator('#save-slots-list button').filter({hasText:'读取'}).first().click();
 assert.equal(await page.locator('#story-chapter').textContent(),'第 1/7 天 · 一张不该存在的小票');assert.deepEqual(errors,[]);
 const data={executable:exe,portableLaunch:true,relaunchSave:true,url:page.url(),errors};fs.writeFileSync(path.resolve(__dirname,'../验证/便携版验证.json'),JSON.stringify(data,null,2));console.log(JSON.stringify(data));await page.evaluate(()=>window.close());await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
