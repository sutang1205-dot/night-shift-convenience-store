const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const {chromium}=require('C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1119-907-0_26.1119.907.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules/playwright');
const root=path.resolve(__dirname,'../验证');
let html=fs.readFileSync(path.join(__dirname,'night_shift_convenience_store.html'),'utf8');
html=html.replace('      window.onload = () => {',`window.__test={get:()=>state, set:v=>state=v, startNewGame, startDay, enterNight, finishNightEscape, triggerCaught, storyClose, storyGuest, storyRelic, storyFinale, storyEnding, storyChain, storyMissing, storyNightTick, storyResetInput, update, updateHUD, render, loadFromSlot, saveToSlot, moveWithCollisions, circleRectCollide, isObstacleActive, obstacles:OBSTACLES, days:STORY_DAYS, keys, setInteract:v=>interactPressed=v, setJust:v=>interactJustPressed=v, handleDayInteract, getContextPrompt};
window.onload = () => {`);
fs.writeFileSync(path.join(root,'test-only.html'),html);
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'});
 const page=await browser.newPage({viewport:{width:1280,height:900}}),errors=[],results=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('file:///'+path.join(root,'test-only.html').replaceAll('\\','/'));
 await page.locator('#btn-story-start').click();await page.screenshot({path:path.join(root,'01-开篇.png')});
 let frozen=await page.evaluate(()=>{const t=__test.get().dayTimer;__test.update(5,performance.now());return __test.get().dayTimer===t;});assert(frozen);results.push('对白期间计时冻结');
 await page.getByRole('button',{name:'收好线索，开门营业'}).click();
 await page.keyboard.down('w');await page.waitForTimeout(150);await page.keyboard.up('w');await page.keyboard.press('e');
 await page.getByRole('button',{name:'记下他的说法，答应找表的维修凭据'}).click();await page.getByRole('button',{name:'回到店里',exact:true}).click();
 assert(await page.evaluate(()=>!!__test.get().story.trust.guard));results.push('真实键盘移动与 NPC 交谈、选择生效');
 await page.screenshot({path:path.join(root,'02-白天.png')});
 // Deterministic story integration, keeping actual pickup/escape handlers.
 const summary=await page.evaluate(()=>{
   const t=__test;let checks=[];
   for(let day=1;day<=7;day++){
     let s=t.get();if(s.story.scene==='opening'){document.querySelector('#story-actions button').click();if(s.story.scene==='relic'){document.querySelector('#story-actions button').click();checks.push('第'+day+'天关键物品保留/归还');}}
     if(day>1&&day<=6){t.storyGuest();document.querySelector('#story-actions button').click();document.querySelector('#story-actions button').click();}
     if(day===1){s.player.x=150;s.player.y=325;s.customers=[{state:'waiting',price:12}];const before=s.cash;t.handleDayInteract();if(s.cash!==before+12)throw Error('checkout');checks.push('收银现金 +12');}
     t.enterNight();s=t.get();const clue=t.days[day].clue;s.player.x=clue.x;s.player.y=clue.y;t.setInteract(true);t.storyNightTick(1.5);t.setInteract(false);
     if(s.story.pending!==clue.id)throw Error('pickup '+day);
     document.querySelector('#story-actions button').click();
     if(day===3){t.saveToSlot(1,true);s.story.pending=null;t.loadFromSlot(1);s=t.get();if(s.story.pending!==clue.id||s.mode!=='night')throw Error('night save');checks.push('夜间存档恢复随身物证与夜间模式');}
     t.finishNightEscape();if(!t.get().story.evidence[clue.id])throw Error('escape '+day);
     checks.push('第'+day+'夜物证安全归档');
   }
   if(!t.storyChain())throw Error('full chain missing: '+t.storyMissing());
   return {checks,day:t.get().day,debt:t.get().story.debt,evidence:Object.keys(t.get().story.evidence).length};
 });results.push(...summary.checks);
 await page.screenshot({path:path.join(root,'03-最终选择.png')});
 const finalState=await page.evaluate(()=>JSON.parse(JSON.stringify(__test.get())));
 const matrix=await page.evaluate(base=>{
   const ids=['receipt','manifest','tape','ledger','order','letter','audit'];let tested=0,full=0;
   for(let e=0;e<128;e++)for(let c=0;c<64;c++){
     const s=JSON.parse(JSON.stringify(base));s.story.evidence={};s.story.trust={};
     ids.forEach((id,i)=>{if(e&(1<<i))s.story.evidence[id]=true;});
     ['sister','guard','courier','student','landlord','fence'].forEach((id,i)=>{if(c&(1<<i))s.story.trust[id]=true;});
     __test.set(s);const actual=__test.storyChain();const expected=e===127&&(c&1)!==0&&(c&8)!==0&&(c&16)!==0;
     if(actual!==expected)throw Error('branch mismatch '+e+'/'+c);if(actual)full++;tested++;
   }__test.set(base);return {tested,full};
 },finalState);results.push('穷举 '+matrix.tested+' 种物证/协作组合：完整结局条件一致');
 const relicChecks=await page.evaluate(base=>{
   const out=[];
   for(const [day,flag,amount,remove] of [[3,'watchChoice',45,'guard'],[4,'tapeChoice',70,'tape'],[7,'letterChoice',0,'letter']]){
     const s=JSON.parse(JSON.stringify(base));s.day=day;s.story.completed=false;s.story.ending=null;s.story.flags={};__test.set(s);const cash=s.cash;
     __test.storyRelic();document.querySelectorAll('#story-actions button')[1].click();
     if(s.cash!==cash+amount)throw Error('relic money');
     if(remove==='guard'?s.story.trust.guard:s.story.evidence[remove])throw Error('relic consequence');
     if(__test.storyRelic())throw Error('repeat choice exploit');
     out.push('关键物品 '+flag+' 交易/退回后果与防重复领奖');
   }__test.set(base);return out;
 },finalState);results.push(...relicChecks);
 for(const ending of ['truth','partial','bargain','leave','clean']){
   await page.evaluate(({s,id})=>{__test.set(s);__test.storyEnding(id);},{s:finalState,id:ending});
   assert(await page.locator('#story-title').textContent());
   await page.evaluate(()=>__test.loadFromSlot(0));
   assert.equal(await page.evaluate(()=>__test.get().story.ending),ending);
   results.push('结局 '+ending+' 展示与重载');
 }
 await page.screenshot({path:path.join(root,'04-结局.png')});
 await page.evaluate(()=>{__test.storyClose();__test.startNewGame('story');__test.storyClose();__test.get().story.scene=null;__test.enterNight();const s=__test.get();s.story.pending='receipt';__test.triggerCaught();});
 assert(!(await page.evaluate(()=>__test.get().story.evidence.receipt)));assert.equal(await page.evaluate(()=>__test.get().day),2);results.push('被抓丢失本夜物证且进入下一天');
 await page.evaluate(()=>{__test.storyClose();__test.storyFinale();});assert(await page.getByRole('button',{name:'私下和解（缺少清场指令，无法谈判）'}).isDisabled());results.push('缺少物证时和解选项锁定');
 await page.evaluate(()=>{__test.storyClose();__test.startNewGame('classic');});assert.equal(await page.evaluate(()=>__test.get().cash),20);assert(!(await page.evaluate(()=>__test.get().story)));results.push('经典模式起始60扣40，保留原规则');
 const reachability=await page.evaluate(()=>{
   const t=__test,s=t.get(),checks=[];
   for(const expanded of [false,true]){
     s.shelves[3].unlocked=expanded;s.shelves[4].unlocked=expanded;
     const blocks=t.obstacles.filter(t.isObstacleActive),key=(x,y)=>x+','+y;
     const free=(x,y)=>x>=40&&x<=920&&y>=40&&y<=500&&!blocks.some(r=>t.circleRectCollide(x,y,15,r));
     const queue=[[190,270]],prev=new Map([[key(190,270),null]]);
     for(let i=0;i<queue.length;i++){const [x,y]=queue[i];for(const [dx,dy] of [[10,0],[-10,0],[0,10],[0,-10]]){const nx=x+dx,ny=y+dy,k=key(nx,ny);if(free(nx,ny)&&!prev.has(k)){prev.set(k,[x,y]);queue.push([nx,ny]);}}}
     for(const d of t.days.slice(1)){
       const goal=[Math.round(d.clue.x/10)*10,Math.round(d.clue.y/10)*10];let k=key(...goal);if(!prev.has(k))throw Error('unreachable '+d.clue.id);
       const path=[goal];while(prev.get(k)){const p=prev.get(k);path.unshift(p);k=key(...p);}
       const ent={x:190,y:270,r:15};for(const [x,y] of path){t.moveWithCollisions(ent,x-ent.x,y-ent.y);if(blocks.some(r=>t.circleRectCollide(ent.x,ent.y,15,r)))throw Error('collision penetration');}
       if(Math.hypot(ent.x-d.clue.x,ent.y-d.clue.y)>15)throw Error('bad arrival');
     }checks.push((expanded?'扩建后':'未扩建')+'：七处物证可达，碰撞不穿墙');
   }return checks;
 });results.push(...reachability);
 await page.evaluate(()=>{__test.startNewGame('story');});await page.setViewportSize({width:360,height:740});
 const layout=await page.evaluate(()=>({w:document.documentElement.scrollWidth,hud:document.querySelector('#hud').getBoundingClientRect().height,card:document.querySelector('#story-card').getBoundingClientRect().toJSON()}));assert.equal(layout.w,360);assert(layout.hud<65);assert(layout.card.width<=336);await page.screenshot({path:path.join(root,'05-手机360.png')});results.push('360px 两行HUD和可滚动剧情面板无横向溢出');
 assert.deepEqual(errors,[]);results.push('浏览器 pageerror = 0');
 fs.writeFileSync(path.join(root,'自动验证.json'),JSON.stringify({results,summary,layout,errors},null,2));console.log(JSON.stringify({results,summary,layout,errors},null,2));await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
