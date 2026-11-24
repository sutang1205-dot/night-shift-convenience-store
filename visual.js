// All scenery is native canvas. Geometry mirrors the existing collision map.
function render(){
 if(!state)return;
 const night=state.mode==='night'||state.mode==='paused'&&state.prevMode==='night';
 const p=state.player,t=performance.now()/1000;
 ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);ctx.scale(scale,scale);ctx.imageSmoothingEnabled=false;
 const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),w,h);};
 const text=(v,x,y,c='#a9b5a5',size=11)=>{ctx.font=`${size}px "Microsoft YaHei",sans-serif`;ctx.fillStyle=c;ctx.fillText(v,x,y);};
 const line=(x,y,w,c)=>rect(x,y,w,1,c);
 const near=(x,y,d=135)=>Math.hypot(p.x-x,p.y-y)<d;
 const ink=night?'#81948b':'#536455',edge=night?'#263a34':'#647361';
 rect(0,0,960,540,night?'#101b19':'#727c6c');
 // Small irregular ceramic tiles with sparse wear, not a checkerboard.
 const tile=night?['#253630','#283a33','#263831','#2a3b35']:['#b8bea8','#b6bba5','#bfc3ac','#b9bea7'];
 for(let y=24;y<516;y+=24)for(let x=24;x<936;x+=24){const k=((x*73856093)^(y*19349663))>>>0;rect(x,y,23,23,tile[(k^(k>>>12))&3]);if(k%17===0){rect(x+7,y+12,9,1,night?'#314039':'#a7ae98');rect(x+16,y+13,1,5,night?'#314039':'#a7ae98');}}
 // Worn walking tracks and entrance mat.
 rect(38,470,60,35,night?'#36443a':'#7c8b70');for(let x=41;x<96;x+=5)rect(x,473,1,29,night?'#1e2c27':'#62735f');
 rect(126,410,132,28,night?'#293b32':'#7e8f74');for(let x=130;x<252;x+=7)line(x,414,4,night?'#3b4c3e':'#a9b49a');
 // Back wall and service partitions.
 for(const ob of OBSTACLES.filter(o=>o.type==='wall')){rect(ob.x+4,ob.y+8,ob.w,ob.h,'#0002');rect(ob.x,ob.y,ob.w,ob.h,night?'#273a32':'#82957c');rect(ob.x,ob.y+ob.h-5,ob.w,5,night?'#172a23':'#4f6b53');if(ob.w>ob.h)line(ob.x,ob.y+3,ob.w,night?'#3b4d40':'#b6c0a1');}
 // Refrigerator doors, drinks, fluorescent diffusers.
 for(const x of [252,306,442,496]){rect(x,25,48,31,night?'#39534b':'#738b7b');rect(x+3,28,40,24,night?'#45645a':'#9eb5a2');for(let i=0;i<4;i++){rect(x+7+i*8,36,5,12,['#718c72','#b5aa7a','#8b9d82','#a78767'][i]);rect(x+8+i*8,34,3,2,'#b6be9b');}rect(x+42,35,2,12,'#cfceb1');line(x+3,26,40,night?'#a8baa0':'#d5dcc4');}
 rect(575,26,99,25,night?'#4a6955':'#3a5945');text('小满便利  /  24',582,43,night?'#bacbb0':'#dddac0',11);
 // Warehouse cardboard, packing tape, old clipboard.
 rect(43,43,145,108,night?'#22332b':'#a1aa8b');
 for(const [x,y,w,h] of [[52,54,44,32],[101,57,33,28],[62,94,39,27],[140,64,35,39]]){rect(x+3,y+3,w,h,'#0002');rect(x,y,w,h,night?'#675f43':'#b49c6d');rect(x+2,y+2,w-4,4,night?'#7b7250':'#c3ae82');rect(x+w/2-3,y,6,h,night?'#8a8464':'#d2c59b');text('↑',x+5,y+h-5,night?'#aba185':'#756344',9);}
 if(near(120,120))text('库房  /  进货 ¥5',50,142,ink);
 // Fixed shelves: grey steel, price strips, distinct bottles and packets.
 for(const ob of OBSTACLES.filter(o=>o.type==='shelf')){
  const sh=state.shelves[ob.shelfIdx];if(!sh.unlocked){if(!night){for(const [x,y] of [[ob.x,ob.y],[ob.x+ob.w-9,ob.y+ob.h-3]]){rect(x,y,9,3,'#8c987e');}if(near(ob.x+ob.w/2,ob.y+ob.h/2,85))text(`${sh.name} · 添置 ¥${sh.unlockCost}`,ob.x,ob.y-6,ink,10);}continue;}
  rect(ob.x+4,ob.y+5,ob.w,ob.h,'#0003');rect(ob.x,ob.y,ob.w,ob.h,night?'#3a4840':'#76816e');rect(ob.x+3,ob.y+3,ob.w-6,ob.h-9,night?'#4a594a':'#a4ae94');
  const horizontal=ob.w>ob.h;
  for(let i=0;i<sh.stock;i++){let x=horizontal?ob.x+9+i*25:ob.x+8,y=horizontal?ob.y+6:ob.y+9+i*27;
   const colors=night?['#6e7451','#49695e','#886d54','#7f8467','#626c5e']:['#b9a269','#6f9682','#b07859','#c2b786','#8b9d80'];const c=colors[(i+ob.shelfIdx)%5];
   if(ob.shelfIdx===1){rect(x+5,y+3,10,22,c);rect(x+7,y,6,4,'#a0ad95');rect(x+5,y+12,10,6,night?'#9b9a78':'#dad3ad');}
   else{rect(x+(i%2),y,17,22,c);rect(x+3,y+3,11,2,'#d2c7a380');rect(x+4,y+10,9,7,night?'#8f967b':'#d0ccb0');}
  }
  if(horizontal){rect(ob.x,ob.y+ob.h-6,ob.w,5,night?'#64705a':'#d0ceb0');for(let i=0;i<5;i++)rect(ob.x+9+i*25,ob.y+ob.h-5,9,2,'#647259');}else rect(ob.x+ob.w-6,ob.y,4,ob.h,night?'#56654f':'#bfc6a9');
  if(!night&&near(ob.x+ob.w/2,ob.y+ob.h/2,100))text(`${sh.name}  ${sh.stock}/${sh.max}`,ob.x,ob.y-8,ink,10);
 }
 // Checkout: counter laminate, register, folded bags, mug and receipt roll.
 rect(114,361,150,46,'#0003');rect(110,355,150,46,night?'#3c4b3d':'#6c7c61');rect(111,355,148,8,night?'#879078':'#d3ccb0');rect(120,365,40,24,'#25352f');rect(124,367,28,11,night?'#7a9c7a':'#aac1a0');for(let i=0;i<4;i++)rect(124+i*7,381,4,3,'#7a8a72');rect(199,367,17,21,night?'#7b7e63':'#d0c9a5');rect(220,367,7,10,'#a99273');rect(174,365,13,9,'#d0cdb3');line(176,368,9,'#737c65');
 // Rear door, latch and small exit light.
 rect(855,445,72,62,night?'#253f34':'#748874');rect(861,449,60,58,night?'#324e3d':'#98a48a');rect(865,455,36,19,night?'#23392f':'#526e5b');rect(912,480,3,10,'#c7bea0');rect(872,439,35,5,night?'#8ab995':'#a7bda0');text(night?'出口':'后门',872,470,night?'#a5bd9d':'#c7d0b9',10);
 // Electrical service box with a red switch.
 rect(370,24,46,20,edge);rect(374,27,34,14,night?'#596756':'#aeb59b');rect(399,30,5,8,state.breakerUsed?'#3d5b46':'#ab7156');text('电',378,38,night?'#bdc4aa':'#4e6050',9);
 // Consignment cases: dusty green glass and paper tags.
 for(const tr of state.treasures){rect(tr.x+4,tr.y+5,tr.w,tr.h,'#0004');rect(tr.x,tr.y,tr.w,tr.h,night?'#4d5e50':'#879680');rect(tr.x+4,tr.y+4,tr.w-8,tr.h-8,night?'#263e37':'#648276');rect(tr.x+6,tr.y+5,2,tr.h-10,'#c4d4b52b');const x=tr.x+tr.w/2,y=tr.y+tr.h/2;
  if(!tr.looted){if(tr.id==='watch'){rect(x-8,y-8,16,16,'#aa9463');rect(x-5,y-5,10,10,'#d8ceb0');rect(x,y-4,1,5,'#455447');rect(x,y,4,1,'#455447');}else if(tr.id==='gem'){rect(x-7,y-4,14,9,'#739d93');rect(x-3,y-7,6,15,'#a5bb9f');}else{rect(x-13,y-11,26,23,'#798879');rect(x-10,y-8,20,17,'#46574e');rect(x+6,y-3,3,8,'#c2b48e');rect(x-6,y-4,7,7,'#ab8e7b');}}
  rect(tr.x+tr.w-23,tr.y+tr.h-3,20,9,night?'#9b9b7e':'#ded4b4');text(tr.looted?'空':String(tr.value),tr.x+tr.w-21,tr.y+tr.h+4,'#4c5948',8);
  if(near(x,y,95))text(tr.looted?'已取走':tr.name,tr.x,tr.y-7,ink,10);
 }
 // Small lived-in details, placed outside walkways.
 rect(702,27,43,24,night?'#60664e':'#c1b892');text('交班记事',705,38,night?'#b6baa1':'#5f6d57',8);line(706,43,30,edge);rect(788,28,23,24,night?'#747660':'#d9d2b5');text('07',792,45,night?'#c0c3a8':'#76816c',11);
 for(const x of [112,834]){rect(x-7,493,14,13,night?'#605448':'#a38364');rect(x-10,481,10,12,night?'#435d43':'#748e5b');rect(x,477,9,18,night?'#4a6748':'#879d63');rect(x-3,487,3,12,'#546846');}
 const person=(who,x,y,color,angle=0,walk=0)=>drawPixelSprite(PIXEL_SPRITES[who],{O:'#202b27',H:'#403d32',S:night?'#a69977':'#d6bc94',E:'#24342c',C:color,A:'#c5c4a7',P:'#3b5047',B:'#27352c',G:'#4f6558',Y:'#b6ad7d',U:'#526e60',V:'#8b9a7e',T:'#b6ac8c',M:'#35443b'},x,y,3,Math.cos(angle)<0,walk);
 for(const c of state.customers){person('clerk',c.x,c.y,['#8d8d69','#8b7562','#647e73'][Math.floor(c.x)%3],c.angle,c.walkPhase);if(c.state==='waiting'){rect(c.x-12,c.y-31,24,3,'#253c30');rect(c.x-12,c.y-31,24*Math.max(0,c.patience/c.maxPatience),3,'#acac78');}}
 if(!night&&state.fence)person('fence',state.fence.x,state.fence.y,'#38473e',state.fence.angle,state.fence.walkPhase);
 storyDraw();
 const beam=(g,c)=>{ctx.beginPath();ctx.moveTo(g.x,g.y);for(let i=0;i<=30;i++){const hit=castRay(g.x,g.y,g.angle-g.fov/2+g.fov*i/30,g.range);ctx.lineTo(hit.x,hit.y);}ctx.closePath();const grad=ctx.createRadialGradient(g.x,g.y,0,g.x,g.y,g.range);grad.addColorStop(0,c);grad.addColorStop(1,'rgba(210,218,160,0)');ctx.fillStyle=grad;ctx.fill();};
 if(night){for(const cam of state.cameras){if(state.blackoutTimer<=0&&Number.isFinite(cam.angle))beam(cam,'rgba(147,175,154,.17)');rect(cam.x-8,cam.y-4,15,8,'#899380');rect(cam.x-9,cam.y-1,2,2,state.blackoutTimer?'#4b5f4b':'#bb8064');}for(const g of state.guards){beam(g,'rgba(232,223,169,.52)');person('guard',g.x,g.y,'#647466',g.angle,g.walkPhase);if(g.confusedTimer>0)text('?',g.x-3,g.y-31,'#c6c8ad');}}
 person(night?'thief':'clerk',p.x,p.y,night?'#3c5045':'#5d7b5d',p.angle,p.walkPhase);
 if(p.carryingCrate){rect(p.x-10,p.y-28,20,14,'#b09b70');rect(p.x-2,p.y-28,4,14,'#d0c29b');}
 if(night){const glow=(x,y,r,c)=>{const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'#0000');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);};glow(p.x,p.y,135,'rgba(156,182,158,.10)');if(state.blackoutTimer<=0){glow(165,365,135,'rgba(224,201,140,.13)');glow(310,42,150,'rgba(169,202,171,.12)');}const v=ctx.createRadialGradient(480,270,170,480,270,550);v.addColorStop(0,'#0000');v.addColorStop(1,'#06120dcc');ctx.fillStyle=v;ctx.fillRect(0,0,960,540);}
 // Interface is separate from scenery: quiet, readable, only when relevant.
 if(p.pickingTarget){rect(p.x-24,p.y+31,48,4,'#26392e');rect(p.x-24,p.y+31,48*Math.min(1,p.pickProgress/p.pickingTarget.pickTime),4,'#c1bc8d');}
 if(night&&state.suspicion>0){rect(370,6,220,8,'#1a2c22');rect(370,6,220*state.suspicion/100,8,state.suspicion>70?'#b07a60':'#a3a17a');text('警觉',337,14,'#c4c8ab',9);}
 const prompt=getContextPrompt();if(prompt){ctx.font='12px "Microsoft YaHei"';const w=ctx.measureText(prompt).width+28;rect((960-w)/2,508,w,25,'#192e28ed');text(prompt,(960-w)/2+14,525,'#d2d7bc',12);}
 for(const f of state.floats){ctx.globalAlpha=Math.min(1,f.life/.4);text(f.text,f.x-24,f.y,'#ded4b0',12);}ctx.globalAlpha=1;
 if(state.bannerTimer>0){rect(284,57,392,43,'#1e352cee');text(state.bannerTitle,300,74,'#cdd4b7',12);text(state.bannerSub,300,91,'#a2b49d',10);}
 if(state.mode==='shutter'){const h=540*Math.min(1,state.shutterProgress);rect(0,0,960,h,'#536356');for(let y=10;y<h;y+=12)line(0,y,960,'#374e40');}
 ctx.restore();
}
