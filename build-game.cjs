const fs=require('fs');const path=require('path');const root=__dirname;
let h=fs.readFileSync(path.join(root,'base.html'),'utf8');
function rep(a,b){if(!h.includes(a))throw Error('Missing anchor: '+a.slice(0,90));h=h.replace(a,b);}
rep('<title>夜班便利店 — Night Shift Convenience Store</title>','<title>夜班便利店：七夜 · 留灯的人</title>');
rep('<meta charset="UTF-8" />','<meta charset="UTF-8" /><meta http-equiv="Content-Security-Policy" content="default-src \'self\' data:; script-src \'self\' \'unsafe-inline\'; style-src \'self\' \'unsafe-inline\'; connect-src \'none\'; object-src \'none\'; base-uri \'none\'" />');
rep('</style>',fs.readFileSync(path.join(root,'story.css'),'utf8')+'\n</style>');
rep('<div id="canvas-wrap">',`<div id="story-strip" class="hidden"><span id="story-chapter"></span><span id="story-task"></span><span id="story-balance"></span><button id="btn-journal" title="J：打开档案">档案 J</button></div><div id="canvas-wrap">`);
rep('  <script>',`<div id="story-layer" class="hidden" role="dialog" aria-modal="true" aria-labelledby="story-title" aria-hidden="true"><article id="story-card"><header class="story-header"><div id="story-portrait"></div><div><div id="story-eyebrow"></div><h1 id="story-title"></h1><div id="story-speaker"></div></div></header><div id="story-body"></div><div id="story-actions"></div><div class="story-caption">阅读时世界暂停 · 选择会写入自动存档 · Tab 切换选项 / Enter 确认</div></article></div>\n<script>`);
rep('<button id="btn-start"','<button id="btn-story-start">开始七夜 · 剧情模式</button><button id="btn-start"');
rep('开门营业（第 1 天）','经典生存 · 无剧情');
rep('白天开店挣辛苦钱 · 按 Shift 入夜当怪盗','七夜，六个人，一本不能烧掉的账。');
rep('首次营业：祝你撑过第 5 天！','七夜剧情：缓缴欠款、调查物证；经典生存：原版经济挑战。');
rep("const SAVE_SLOTS_KEY = 'night_shift_store_saves_v1';","const SAVE_SLOTS_KEY = 'night_shift_store_saves_v2';");
rep('const raw = localStorage.getItem(SAVE_SLOTS_KEY);',"const raw = localStorage.getItem(SAVE_SLOTS_KEY) || localStorage.getItem('night_shift_store_saves_v1');");
rep('          safeBonus: state.safeBonus\n',`          safeBonus: state.safeBonus,
          version: 2,
          full: JSON.parse(JSON.stringify({...state, mode:state.mode==='paused'?state.prevMode:state.mode}))
`);
rep('        Sound.unlock();\n        Sound.unlockLoot();',`        if(snap.version===2 && snap.full){
          storyClose(); state=JSON.parse(JSON.stringify(snap.full));storyResetInput();
          startOverlay.classList.add('hidden');pauseOverlay.classList.add('hidden');endOverlay.classList.add('hidden');
          document.getElementById('save-overlay').classList.add('hidden');
          Sound.unlock();Sound.setBgmMode(state.mode==='night'?'night':'day');updateHUD();storyResumeScene();return;
        }
        Sound.unlock();
        Sound.unlockLoot();`);
rep('      function startDay(dayNum) {\n        const rent = nextRentFor(dayNum);',`      function startDay(dayNum) {
        const rent = nextRentFor(dayNum);`);
rep('        if (state.cash < rent) {\n          triggerGameOver();',`        if (state.cash < rent && !activeStory()) {
          triggerGameOver();`);
rep('        state.cash -= rent;',`        if(activeStory() && state.cash<rent){state.story.debt+=rent-state.cash;state.cash=0;}else state.cash -= rent;`);
rep('`已自动扣除房租 ¥${rent}（剩余 ¥${state.cash}）${stashNote}`','activeStory()?`本晨应付 ¥${rent} · 现金 ¥${state.cash} · 累计缓缴 ¥${state.story.debt}`:`已自动扣除房租 ¥${rent}（剩余 ¥${state.cash}）${stashNote}`');
rep("const isNight = state.mode === 'night';", "const isNight = state.mode === 'night' || (state.mode==='paused' && state.prevMode==='night');");
rep('        updateHUD();\n      }\n\n      function beginShutterTransition()',`        updateHUD();
        if(activeStory())storyDayStart();else saveToSlot(0,true);
      }

      function beginShutterTransition()`);
rep("if (state.mode !== 'day') return;","if (storyUIOpen || state.mode !== 'day') return;");
rep('      function finishNightEscape() {',`      function finishNightEscape() {
        if(activeStory())state.story.stolen+=state.lootBag.length;`);
rep('        startDay(state.day + 1);\n      }\n\n      function triggerCaught',`        if(!storyNightEnd(true))startDay(state.day + 1);
      }

      function triggerCaught`);
rep('        startDay(state.day + 1);\n      }\n\n      function triggerGameOver',`        if(!storyNightEnd(false))startDay(state.day + 1);
      }

      function triggerGameOver`);
rep('      function updateHUD() {\n        if (!state) return;','      function updateHUD() {\n        if (!state) return;\n        storyHUD();');
rep('      function handleDayInteract() {\n        const p = state.player;',`      function handleDayInteract() {
        const p = state.player;
        if(activeStory() && STORY_DAYS[state.day]?.guest && !state.story.guests[state.day] && dist(p.x,p.y,190,218)<48){storyGuest();return;}`);
rep('            state.totalEarned += waiting.price;', '            state.totalEarned += waiting.price;\n            if(activeStory())state.story.sales++;');
rep('        // Breaker box trip (once per night)','        if(storyNightTick(dt))return;\n\n        // Breaker box trip (once per night)');
rep("if (!state || state.mode === 'start' || state.mode === 'paused' || state.mode === 'gameover')", "if (!state || storyUIOpen || state.mode === 'epilogue' || state.mode === 'start' || state.mode === 'paused' || state.mode === 'gameover')");
rep('          if (state.dayTimer <= 0) beginShutterTransition();','          if (state.dayTimer <= 0 && !storyUIOpen) beginShutterTransition();');
rep('        // 6. Man in Black Fence NPC','        storyDraw();\n\n        // 6. Man in Black Fence NPC');
rep('      function getContextPrompt() {\n        const p = state.player;', '      function getContextPrompt() {\n        const p = state.player;\n        const narrativePrompt=storyPrompt();if(narrativePrompt)return narrativePrompt;');
rep("      function togglePause() {\n        if (!state || state.mode === 'start' || state.mode === 'gameover') return;","      function togglePause() {\n        if (storyUIOpen || !state || state.mode === 'epilogue' || state.mode === 'start' || state.mode === 'gameover') return;");
rep('      function startNewGame() {','      function startNewGame(kind = "classic") {');
rep('        state = createInitialState();\n        startOverlay.classList.add',`        storyClose();state = createInitialState();
        if(kind==='story')state.story=freshStory();
        document.getElementById('save-overlay').classList.add('hidden');
        startOverlay.classList.add`);
rep("document.getElementById('btn-restart-pause').addEventListener('click', startNewGame);","document.getElementById('btn-restart-pause').addEventListener('click', ()=>startNewGame(hasStory()?'story':'classic'));");
rep("document.getElementById('btn-restart-end').addEventListener('click', startNewGame);","document.getElementById('btn-restart-end').addEventListener('click', ()=>startNewGame(hasStory()?'story':'classic'));");
rep("      window.addEventListener('resize', resizeCanvas);",fs.readFileSync(path.join(root,'story-data.js'),'utf8')+'\n'+fs.readFileSync(path.join(root,'story-engine.js'),'utf8')+"\n      window.addEventListener('resize', resizeCanvas);");
const renderStart=h.indexOf('      function render() {');
const renderEnd=h.indexOf('      function getContextPrompt()',renderStart);
h=h.slice(0,renderStart)+fs.readFileSync(path.join(root,'visual.js'),'utf8')+'\n'+h.slice(renderEnd);
h=h.replace('</style>',fs.readFileSync(path.join(root,'visual.css'),'utf8')+'\n</style>');
const spriteStart=h.indexOf('      const PIXEL_SPRITES =');
const spriteEnd=h.indexOf('      function drawPixelSprite',spriteStart);
h=h.slice(0,spriteStart)+fs.readFileSync(path.join(root,'actors.js'),'utf8')+'\n'+h.slice(spriteEnd);
h=h.replace("document.getElementById('story-speaker').textContent", "paintPortrait(portrait,who);\n  document.getElementById('story-speaker').textContent");
h=h.replace("else drawPixelSprite(PIXEL_SPRITES.clerk,", "else drawPixelSprite(PIXEL_SPRITES[d.guest]||PIXEL_SPRITES.clerk,");
h=h.replace('C:person.color,A:',"G:'#536d5b',Y:'#b5aa78',U:person.color,V:'#bfc4a4',T:'#3d5148',C:person.color,A:");
h=h.replace("      window.addEventListener('resize', resizeCanvas);",fs.readFileSync(path.join(root,'ui.js'),'utf8')+"\n      window.addEventListener('resize', resizeCanvas);");
h=h.replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu,'');
h=h.replace('requestAnimationFrame(()=>storyActions.querySelector(\'button:not(:disabled)\')?.focus());','requestAnimationFrame(()=>storyActions.querySelector(\'button:not(:disabled)\')?.focus({preventScroll:true}));');
fs.writeFileSync(path.join(root,'night_shift_convenience_store.html'),h);
new (require('vm').Script)(h.match(/<script>([\s\S]*?)<\/script>/)[1]);
console.log('Built',Buffer.byteLength(h),'bytes');
