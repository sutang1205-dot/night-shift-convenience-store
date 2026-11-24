function decorateUI(){
 document.querySelectorAll('.dpad-btn').forEach(b=>{b.textContent={up:'W',left:'A',down:'S',right:'D'}[b.dataset.dir];b.setAttribute('aria-label',{up:'向上',left:'向左',down:'向下',right:'向右'}[b.dataset.dir]);});
 const banner=document.querySelector('#start-overlay .split-banner');banner.replaceChildren();banner.className='storefront';const cv=document.createElement('canvas');cv.width=320;cv.height=360;banner.append(cv);const c=cv.getContext('2d');c.imageSmoothingEnabled=false;
 const r=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};r(0,0,320,360,'#243b32');r(0,265,320,95,'#1c2d28');
 for(let y=30;y<265;y+=19)for(let x=(y%2)*12;x<320;x+=38){r(x,y,36,17,'#30483b');r(x,y+16,36,1,'#20372e');}
 r(24,90,272,200,'#526c53');r(19,88,282,7,'#91a482');r(29,100,262,43,'#b5be9a');c.fillStyle='#344e3b';c.font='22px SimSun';c.fillText('夜 班 便 利 店',55,128);r(35,153,157,119,'#c1c8a0');r(43,161,141,100,'#758d6d');
 for(let y=175;y<250;y+=28){r(45,y+18,137,4,'#afba8d');for(let x=49;x<180;x+=15)r(x,y,8,17,['#b4a269','#809673','#a98c64'][x%3]);}
 r(109,155,5,116,'#4e6953');r(203,151,78,139,'#364e3f');r(210,159,64,88,'#718a6e');r(240,161,3,126,'#a2b293');r(263,255,4,13,'#c4b992');r(36,272,156,18,'#879a78');r(15,291,290,6,'#75866a');r(9,298,302,5,'#465e49');
 r(54,42,1,40,'#a7b18d');r(49,77,12,5,'#bcc59c');r(257,43,1,39,'#a7b18d');r(252,77,12,5,'#bcc59c');
 for(let i=0;i<27;i++){let x=(i*79)%320,y=(i*47)%350;r(x,y,1,7,'#acbea11f');}
 c.fillStyle='#98ab90';c.font='10px monospace';c.fillText('OPEN  23:00 — 06:00',32,327);c.fillStyle='#6e8974';c.fillText('SOMEONE IS STILL HERE.',32,344);
 document.querySelector('#start-overlay .modal-title').textContent='夜班便利店';
 document.querySelector('#start-overlay .modal-sub').textContent='七夜 · 留灯的人';
}
decorateUI();
