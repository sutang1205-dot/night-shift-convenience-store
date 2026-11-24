// Lives inside the game closure. No network access or external assets.
let storyUIOpen = false;
let storyReturnFocus = null;
let storyWalkthrough = false;
const storyLayer = document.getElementById('story-layer');
const storyBody = document.getElementById('story-body');
const storyActions = document.getElementById('story-actions');
function freshStory(){return {version:1, evidence:{}, pending:null, trust:{}, flags:{}, opened:{}, guests:{}, outcomes:[], debt:0, stolen:0, sales:0, scene:null, ending:null, completed:false};}
function hasStory(){return !!(state && state.story);}
function activeStory(){return hasStory() && !state.story.completed;}
function storyResetInput(){for(const k in keys) keys[k]=false;for(const k in touchDir)touchDir[k]=false;interactPressed=false;interactJustPressed=false;document.querySelectorAll('.active').forEach(e=>e.classList.remove('active'));}
function storyNode(tag,text,cls){const el=document.createElement(tag);if(text!=null)el.textContent=text;if(cls)el.className=cls;return el;}
function storyShow(eyebrow,title,paragraphs,choices,who){
  storyReturnFocus=document.activeElement;storyUIOpen=true;storyResetInput();
  storyLayer.classList.remove('hidden');storyLayer.setAttribute('aria-hidden','false');
  document.getElementById('story-eyebrow').textContent=eyebrow;
  document.getElementById('story-title').textContent=title;
  const portrait=document.getElementById('story-portrait');const person=STORY_CAST[who];
  portrait.textContent=person?person.letter:'夜';portrait.style.setProperty('--portrait',person?person.color:'#deb985');
  document.getElementById('story-speaker').textContent=person?person.role:'七夜档案 · 阅读时游戏暂停';
  storyBody.replaceChildren();storyActions.replaceChildren();
  for(const p of paragraphs)storyBody.append(storyNode('p',p));
  for(const choice of choices){const b=storyNode('button',choice.label,'story-choice');b.disabled=!!choice.disabled;b.addEventListener('click',()=>{if(!b.disabled)choice.run();});storyActions.append(b);}
  document.querySelector('#story-card').scrollTop=0;
  requestAnimationFrame(()=>storyActions.querySelector('button:not(:disabled)')?.focus());
}
function storyClose(){storyUIOpen=false;storyLayer.classList.add('hidden');storyLayer.setAttribute('aria-hidden','true');storyResetInput();lastTime=performance.now();if(storyReturnFocus?.isConnected)storyReturnFocus.focus();if(state)updateHUD();}
function storyPersist(){if(state && state.mode!=='start')saveToSlot(0,true);}
function storyLog(text){state.story.outcomes.push({day:state.day,text});}
function storyDayStart(){
  if(!activeStory())return;
  state.story.pending=null;state.story.clueProgress=0;
  state.player.x=190;state.player.y=270;
  state.story.scene='opening';storyPersist();storyResumeScene();
}
function storyResumeScene(){
  if(!hasStory())return;
  if(state.story.ending){storyEnding(state.story.ending,false);return;}
  if(state.story.scene==='finale'){storyFinale();return;}
  if(state.story.scene==='guest'){storyGuest();return;}
  if(state.story.scene==='found'){storyFound();return;}
  if(state.story.scene==='relic'){storyRelic();return;}
  if(state.story.scene==='opening')storyOpening();
}
function storyOpening(){
  const d=STORY_DAYS[state.day];if(!d)return;
  const prior=state.day>1?STORY_DAYS[state.day-1].clue:null;
  const status=prior?(state.story.evidence[prior.id]?`昨夜带回「${prior.name}」，已归档。`:`昨夜未带回「${prior.name}」。档案保留缺口；结局不会把它算作已经取得。`):'经营与调查同时进行；对话和档案阅读不消耗倒计时。';
  storyShow(`第 ${state.day} / 7 天 · 开门之前`,d.title,[status,...d.opening,`今日任务：${d.objective}`,`当前待结欠款 ¥${state.story.debt}。剧情模式七天内不会因缺钱中断；没有自动清偿。`],[{label:'收好线索，开门营业',run(){state.story.opened[state.day]=true;state.story.scene=null;storyClose();if(!storyRelic())storyPersist();}}],d.who);
}
function storyRelic(){
  const s=state.story;const relics={
    3:{evidence:'manifest',flag:'watchChoice',title:'一只旧表，能换多少钱',who:'guard',text:'签收袋里除了原联，还有周叔女儿的旧腕表。它与寄售柜每天补充的星尘怀表无关。归还能兑现承诺；卖掉可以暂时填补店里的现金缺口。签收原联无论如何都由你保存。',choices:[['return','归还腕表和维修收据，不收钱','周叔领回了女儿的旧腕表。你保留签收原联，他愿意确认签名。',0],['sell','把旧腕表卖给许墨，得到 ¥45','许墨收走了旧腕表。周叔知道后撤回了协作承诺。',45]]},
    4:{evidence:'tape',flag:'tapeChoice',title:'原带只有这一份',who:'student',text:'许墨愿意付 ¥70 买走原带，说是替你保管。你已经听过内容，但还没有做可核验的转录。卖掉后，记忆不能代替录音原件；完整证据链也会缺少这一环。',choices:[['keep','留下原带，交小满核验','原带留在档案袋中，可供第三方核验。',0],['sell','出售原带，得到 ¥70','录音原带已出售；你保留经历记录，但它不再计入持有物证。',70]]},
    7:{evidence:'letter',flag:'letterChoice',title:'授权信的最后一页',who:'sister',text:'姐姐的授权信最后一页写了你们破封取证的经过。她允许你退回整份授权、只提交自己取得的材料；但不能撕掉这一页后仍冒用她的签名。',choices:[['keep','保留整份授权，也保留责任说明','你保留完整授权，接受在调查中说明自己的行为。',0],['return','退回整份授权，不让姐姐替你署名','授权原件退回姐姐；她仍会接你离开，但完整证据链缺少她的授权。',0]]}
  };const r=relics[state.day];if(!r||s.flags[r.flag]||!s.evidence[r.evidence])return false;
  s.scene='relic';storyShow('关键物品 · 一次选择',r.title,[r.text],r.choices.map(([id,label,note,cash])=>({label,run(){
    s.flags[r.flag]=id;state.cash+=cash;state.totalEarned+=cash;
    if(r.flag==='watchChoice'){if(id==='return')s.trust.guard=true;else{delete s.trust.guard;s.stolen++;}}
    if(r.flag==='tapeChoice'&&id==='sell'){delete s.evidence.tape;delete s.trust.student;}
    if(r.flag==='letterChoice'&&id==='return'){delete s.evidence.letter;delete s.trust.sister;}
    storyLog(note);s.scene=null;storyClose();updateHUD();storyPersist();
  }})),r.who);storyPersist();return true;
}
function storyGuest(){
  const d=STORY_DAYS[state.day];if(!d?.guest||state.story.guests[state.day])return;
  state.story.scene='guest';storyPersist();
  storyShow(`第 ${state.day} 天 · ${STORY_CAST[d.guest].name}`,d.guestTitle,d.guestText,d.choices.map(c=>({label:c.label,run(){
    state.story.guests[state.day]=c.id;if(c.effect)state.story.trust[c.effect]=true;if(c.flag)state.story.flags[c.flag]=true;
    storyLog(c.note);state.story.scene=null;
    storyShow('已经记下 · 选择不可撤回',STORY_CAST[d.guest].name+'的回答',[c.note,'你可以在「档案」里回看这次承诺。'],[{label:'回到店里',run(){storyClose();storyPersist();}}],d.guest);
    storyPersist();
  }})),d.guest);
}
function storyNightTick(dt){
  if(!activeStory())return false;
  const s=state.story,d=STORY_DAYS[state.day],p=state.player;
  if(!d||s.pending||s.evidence[d.clue.id])return false;
  if(dist(p.x,p.y,d.clue.x,d.clue.y)<34 && interactPressed){
    p.pickingTarget=null;p.pickProgress=0;s.clueProgress=(s.clueProgress||0)+dt;
    if(s.clueProgress>=1.4){s.pending=d.clue.id;s.clueProgress=0;s.scene='found';storyFound();storyPersist();}
    return true;
  }
  s.clueProgress=0;return false;
}
function storyFound(){
  const c=STORY_DAYS[state.day].clue;
  storyShow('物证 · 尚未安全带出',c.name,[c.text,'这份原件现在随身携带。请从右下后门撤离；被抓或时间耗尽会丢失本夜物证。档案只在成功撤离后计入证据链。'],[{label:'收好原件，寻找后门',run(){state.story.scene=null;storyClose();storyPersist();}}],c.who);
}
function storyNightEnd(escaped){
  if(!activeStory())return false;
  const s=state.story;
  if(escaped && s.pending){s.evidence[s.pending]=true;storyLog('安全带回：'+STORY_DAYS[state.day].clue.name);}
  else storyLog(escaped?'本夜安全离开，未取得新物证。':'本夜被发现，随身物证与寄售品被没收。');
  s.pending=null;s.clueProgress=0;
  if(state.day===7){state.mode='epilogue';s.scene='finale';storyPersist();storyFinale();return true;}
  return false;
}
function storyChain(){const s=state.story;return ['receipt','manifest','tape','ledger','order','letter','audit'].every(k=>s.evidence[k]) && ['student','landlord','sister'].every(k=>s.trust[k]);}
function storyMissing(){const s=state.story;const items=[];for(const id of ['receipt','manifest','tape','ledger','order','letter','audit'])if(!s.evidence[id])items.push(STORY_DAYS.slice(1).find(d=>d.clue.id===id).clue.name);for(const id of ['student','landlord','sister'])if(!s.trust[id])items.push(STORY_CAST[id].name+'的协作承诺');return items;}
function storyFinale(){
  state.story.scene='finale';state.mode='epilogue';storyResetInput();Sound.setBgmMode('day');
  const s=state.story,n=Object.keys(s.evidence).length,complete=storyChain();
  storyShow('第八天 · 尚未开门', '最后一张收据',[
    `你带出了 ${n} / 7 份物证，获得 ${Object.keys(s.trust).length} / 6 位人物的协作承诺。现有现金 ¥${state.cash}，七夜待结欠款 ¥${s.debt}。`,
    complete?'关键证据与见证已齐备。提交后仍需核查，不会立即宣告任何人无罪。':'关键链条仍缺：'+storyMissing().join('、')+'。仍可提交现有材料，但只能得到待核回执。',
    `七夜累计带走寄售商品 ${s.stolen} 件。记录不会因选择了好结局而抹去。`,
    '这不是一道标准答案题。你可以承担调查，也可以先停止冒险。选择后会保存结局；可在档案中回看六个人各自的后续。'
  ],[
    {label:complete?'提交完整材料，接受核查':'提交现有材料，注明缺口',run(){storyEnding(complete?'truth':'partial');}},
    {label:s.evidence.order?'与许墨签书面和解，结清后交付材料':'私下和解（缺少清场指令，无法谈判）',disabled:!s.evidence.order,run(){storyEnding('bargain');}},
    {label:'封存材料交姐姐，先离开这条街',run(){storyEnding('leave');}},
    {label:s.stolen===0?'如实提交并停业：七夜未取寄售货':'无失物结局（本轮已取寄售货）',disabled:s.stolen!==0,run(){storyEnding('clean');}}
  ],'sister');storyPersist();
}
function storyRouteAfter(id){
  const s=state.story,yes=!!s.trust[id],deal=s.ending==='bargain',leave=s.ending==='leave';
  const rows={
    sister:yes?'林遥履行了到街口接你的约定，也愿意与你共同说明取证经过。':'林遥如约接你离开。你没有承诺共同作证，她尊重这个界限。',
    guard:s.flags.watchChoice==='return'?'周叔领回了女儿的旧腕表，并确认了签收原联。':s.flags.watchChoice==='sell'?'你卖掉了周叔女儿的腕表。他撤回协作，等待追索失物。':yes?'周叔愿意核对签名，但旧腕表仍未归还。':'周叔继续值夜班。你们没有建立作证约定，不能替他许诺。',
    courier:yes?'阿川授权核对原始路线，你遵守承诺，隐去了他的住址。':'阿川只留下当时的货单。没有授权的路线记录没有进入提交材料。',
    student:yes?(s.evidence.tape?'小满完成原带转录，并在空白处明确标注「无声」。':'没有拿到原带，小满没有凭转述制作所谓的录音证据。'):'小满没有参与转录，也没有在结尾被写成你从未争取到的证人。',
    landlord:yes?'陈姨保管完整租约，接受核对自己签过字的那一页。':'陈姨仍提供七天缓缴，但你没有授权她代表你核账。',
    fence:yes?'许墨答应实名说明经手记录。那份说明也包含他自己的责任。':'许墨没有承诺实名作证；他保留了自保的立场。'
  };
  return rows[id]+(deal?' 私下和解没有替其他人追回应得款项。':leave?' 这条线暂时停在离开的那一夜。':'');
}
function storyEnding(id,persist=true){
  const s=state.story;s.ending=id;s.completed=true;s.scene=null;state.mode='epilogue';
  const e=STORY_ENDINGS[id];
  const settlement=id==='bargain'?'书面和解约定补偿直接抵扣全部争议欠款；不产生可用于刷钱的现金奖励。其余责任按书面约定另行处理。':`账目保留：现金 ¥${state.cash} / 待结欠款 ¥${s.debt}。未把尚待核查的金额自动归零。`;
  const endingText=e.text.map((p,i)=>id==='clean'&&i===1?(storyChain()?'七份物证及关键见证齐备，材料进入正式核查。没有商品失窃，不等于擅自进入自动获得许可。':'你明确列出缺失的证据或见证，收到待核回执。没有商品失窃，不等于擅自进入自动获得许可。'):p);
  storyShow(e.tag,e.title,[...endingText,settlement,...Object.keys(STORY_CAST).map(k=>STORY_CAST[k].name+'：'+storyRouteAfter(k))],[
    {label:'查看本轮档案',run(){storyJournal(true);}},
    {label:'重新开始七夜（覆盖自动档，保留手动档）',run(){storyClose();startNewGame('story');}},
    {label:'回到标题页',run(){storyClose();state=createInitialState();startOverlay.classList.remove('hidden');updateHUD();Sound.setBgmMode('none');}}
  ],'sister');if(persist){storyPersist();try{const archive=JSON.parse(localStorage.getItem('night_shift_endings_v2')||'{}');archive[id]={date:new Date().toLocaleDateString('zh-CN'),evidence:Object.keys(s.evidence).length,debt:s.debt};localStorage.setItem('night_shift_endings_v2',JSON.stringify(archive));}catch(e){}}
}
function storyJournal(fromEnd=false){
  if(!hasStory())return;
  const s=state.story;const text=[s.completed?'本轮已结束。以下只记录实际取得的证据和承诺。':STORY_DAYS[state.day].objective,
    `物证 ${Object.keys(s.evidence).length}/7 · 协作 ${Object.keys(s.trust).length}/6 · 待结欠款 ¥${s.debt}`];
  for(let i=1;i<=7;i++){const d=STORY_DAYS[i];text.push((s.evidence[d.clue.id]?'■ 已归档 ':s.pending===d.clue.id?'△ 随身未带出 ':i<=state.day?'□ 未取得 ':'◇ 尚未到达 ')+`第${i}夜 · `+(i<=state.day?d.clue.name:'未知线索')+(s.evidence[d.clue.id]?'\n'+d.clue.text:''));}
  for(const [id,p] of Object.entries(STORY_CAST))text.push(p.name+' / '+p.role+'\n'+(s.completed?storyRouteAfter(id):(s.trust[id]?'已获得协作承诺；最终仍取决于物证。':'尚未获得协作承诺。')));
  text.push('—— 已发生的选择 ——');for(const log of s.outcomes)text.push(`第${log.day}天 · ${log.text}`);
  storyShow('随身档案 · J / 点击档案', '留下来的东西',text,[{label:fromEnd?'回到结局':'合上档案',run(){if(fromEnd)storyEnding(s.ending,false);else storyClose();}}]);
}
function storyDraw(){
  if(!activeStory())return;
  const d=STORY_DAYS[state.day];if(!d)return;
  if(state.mode==='day' && d.guest && !state.story.guests[state.day]){
    const person=STORY_CAST[d.guest];
    if(d.guest==='sister'){ctx.fillStyle='#567a6d';ctx.fillRect(176,198,28,36);ctx.fillStyle='#c4d8bc';ctx.fillRect(181,203,18,10);ctx.fillStyle='#152b2c';for(let i=0;i<9;i++)ctx.fillRect(182+i%3*5,218+Math.floor(i/3)*4,3,2);}
    else drawPixelSprite(PIXEL_SPRITES.clerk,{O:'#161c30',H:'#342b37',S:'#efc5a0',E:'#151624',C:person.color,A:'#ede3ce',P:'#29344c',B:'#161c30'},190,218,3,false,0);
    drawRpgBox(132,166,116,23,'#182135',person.color);ctx.font='bold 11px sans-serif';ctx.fillStyle=person.color;ctx.fillText((d.guest==='sister'?'公用电话':person.name)+' · E 交谈',141,182);
  }
  if(state.mode==='night'&&!state.story.pending&&!state.story.evidence[d.clue.id]){
    const c=d.clue;ctx.fillStyle='#1b343d';ctx.fillRect(c.x-12,c.y-11,24,22);ctx.strokeStyle='#91d5c0';ctx.lineWidth=2;ctx.strokeRect(c.x-12,c.y-11,24,22);
    ctx.fillStyle='#d2e8d1';ctx.fillRect(c.x-6,c.y-6,10,12);ctx.fillStyle='#426c65';ctx.fillRect(c.x-4,c.y-3,6,2);ctx.fillRect(c.x-4,c.y+1,6,2);
    ctx.font='bold 11px sans-serif';ctx.fillStyle='#b5e5ce';ctx.fillText('物证',c.x-12,c.y-19);
    if(state.story.clueProgress){ctx.fillStyle='#a8dfc4';ctx.fillRect(c.x-18,c.y+17,36*Math.min(1,state.story.clueProgress/1.4),4);}
  }
}
function storyPrompt(){
  if(!activeStory())return '';
  const d=STORY_DAYS[state.day];if(!d)return '';
  if(state.mode==='day'&&d.guest&&!state.story.guests[state.day]&&dist(state.player.x,state.player.y,190,218)<48)return '按 E 交谈 · 阅读时暂停';
  if(state.mode==='night'&&!state.story.pending&&!state.story.evidence[d.clue.id]&&dist(state.player.x,state.player.y,d.clue.x,d.clue.y)<34)return '按住 E 取证 1.4 秒 · 需安全撤离';
  return '';
}
function storyHUD(){
  const bar=document.getElementById('story-strip');bar.classList.toggle('hidden',!hasStory());
  if(!hasStory())return;
  document.getElementById('story-chapter').textContent=state.story.completed?'七夜 · 已结束':`第 ${state.day}/7 天 · ${STORY_DAYS[state.day]?.title||''}`;
  const d=STORY_DAYS[state.day];
  document.getElementById('story-task').textContent=state.story.pending?'已取证 → 右下后门撤离':state.mode==='night'?'寻找绿色「物证」标记 → 按住 E':state.day===7?'最后的白天 → Shift 入夜取审计卡':state.story.guests[state.day]?'已交谈 → 理货收银 → Shift 入夜':'左侧过道交谈 → 理货收银 → Shift 入夜';
  document.getElementById('story-balance').textContent=`待结 ¥${state.story.debt}`;
}
document.getElementById('btn-journal').addEventListener('click',()=>{if(!storyUIOpen)storyJournal();});
document.getElementById('btn-story-start').addEventListener('click',()=>startNewGame('story'));
const galleryButton=storyNode('button','结局收藏 · 已抵达的清晨','story-choice');galleryButton.style.cssText='width:100%;margin-top:8px;text-align:center';document.getElementById('btn-story-start').before(galleryButton);
galleryButton.addEventListener('click',()=>{let archive={};try{archive=JSON.parse(localStorage.getItem('night_shift_endings_v2')||'{}');}catch(e){}const rows=Object.entries(STORY_ENDINGS).map(([id,e],i)=>archive[id]?e.tag+'\n'+e.title+'\n首次/最近抵达：'+archive[id].date+' · 物证 '+archive[id].evidence+'/7':'结局 0'+(i+1)+' · 尚未抵达');storyShow('收藏 · 跨周目保留','不同的清晨',rows,[{label:'回到标题页',run:storyClose}]);});
document.addEventListener('keydown',e=>{
  if(storyUIOpen){
    if(e.code==='Tab'){const bs=[...storyLayer.querySelectorAll('button:not(:disabled)')];if(!bs.length)return;e.preventDefault();const i=bs.indexOf(document.activeElement);bs[(i+(e.shiftKey?-1:1)+bs.length)%bs.length].focus();}
    if(['Space','ArrowUp','ArrowDown','KeyE','ShiftLeft','ShiftRight','Escape','KeyP','KeyJ'].includes(e.code))e.stopImmediatePropagation();
    return;
  }
  if(e.code==='KeyJ'&&hasStory()){e.preventDefault();e.stopImmediatePropagation();storyJournal();}
},true);
window.addEventListener('blur',()=>{storyResetInput();if(state && ['day','night'].includes(state.mode)&&!storyUIOpen)togglePause();});
window.addEventListener('beforeunload',()=>{if(state&&state.mode!=='start'&&state.mode!=='gameover')storyPersist();});
setInterval(()=>{if(state && ['day','night'].includes(state.mode)&&!storyUIOpen)storyPersist();},10000);
