// Input-driven acceptance pass. __test.get is used only to observe positions/state.
const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const {chromium}=require('C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1119-907-0_26.1119.907.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});
 const page=await browser.newPage({viewport:{width:1280,height:900}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('file:///'+path.resolve(__dirname,'../验证/test-only.html').replaceAll('\\','/'));
 await page.locator('#btn-story-start').click();await page.getByRole('button',{name:'收好线索，开门营业'}).click();
 async function move(x,y){
   for(let n=0;n<20;n++){
     const p=await page.evaluate(()=>({x:__test.get().player.x,y:__test.get().player.y}));
     if(Math.hypot(x-p.x,y-p.y)<7)return;
     let horizontal=Math.abs(x-p.x)>6,delta=horizontal?x-p.x:y-p.y;
     const key=horizontal?(delta>0?'d':'a'):(delta>0?'s':'w');
     await page.keyboard.down(key);await page.waitForTimeout(Math.min(700,Math.max(25,Math.abs(delta)/215*1000)));await page.keyboard.up(key);
   }throw Error('Movement stuck '+x+','+y+' at '+JSON.stringify(await page.evaluate(()=>__test.get().player)));
 }
 await move(190,238);await page.keyboard.press('e');await page.getByRole('button',{name:'记下他的说法，答应找表的维修凭据'}).click();await page.getByRole('button',{name:'回到店里',exact:true}).click();
 await move(190,320);
 await page.waitForFunction(()=>__test.get().customers.some(c=>c.state==='waiting'),null,{timeout:18000});
 const cashBefore=await page.evaluate(()=>__test.get().cash);await page.keyboard.press('e');await page.waitForTimeout(80);assert((await page.evaluate(()=>__test.get().cash))>cashBefore);
 await move(185,160);await page.keyboard.press('e');await page.waitForTimeout(80);assert(await page.evaluate(()=>__test.get().player.carryingCrate));
 const shelf=await page.evaluate(()=>__test.get().shelves.find(s=>s.unlocked&&s.stock<s.max));
 await move(270,210);await move(shelf.x+18,210);
 if(shelf.y===265)await move(shelf.x+18,240);
 if(shelf.x===515){await move(475,218);await move(485,260);}
 await page.keyboard.press('e');await page.waitForTimeout(80);assert(!(await page.evaluate(()=>__test.get().player.carryingCrate)));
 await move(270,218);await page.keyboard.press('Shift');await page.waitForFunction(()=>__test.get().mode==='night');
 await move(270,90);await page.keyboard.down('e');await page.waitForTimeout(1550);await page.keyboard.up('e');
 await page.getByRole('button',{name:'收好原件，寻找后门'}).click();
 await page.screenshot({path:path.resolve(__dirname,'../验证/06-实际夜间取证.png')});
 await move(270,210);await move(80,210);await move(80,465);await move(870,465);await page.keyboard.press('e');
 await page.waitForFunction(()=>__test.get().day===2);
 const s=await page.evaluate(()=>({day:__test.get().day,evidence:__test.get().story.evidence,debt:__test.get().story.debt,cash:__test.get().cash}));assert(s.evidence.receipt);assert.deepEqual(errors,[]);
 await page.screenshot({path:path.resolve(__dirname,'../验证/07-实际次日结算.png')});
 fs.writeFileSync(path.resolve(__dirname,'../验证/键盘实玩.json'),JSON.stringify({passed:true,steps:['对白选择','步行到收银台并收银','仓库进货','货架补货','Shift打烊','步行取证并长按E','绕过货架从后门撤离','进入第二天扣租/缓缴'],result:s,errors},null,2));
 console.log(JSON.stringify(s));await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
