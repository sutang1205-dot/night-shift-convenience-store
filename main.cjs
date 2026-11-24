const {app,BrowserWindow,Menu,session,protocol,net}=require('electron');
const path=require('path');
const {pathToFileURL}=require('url');
let win;
app.setName('NightShiftSevenNights');
app.setPath('userData',process.env.NIGHT_SHIFT_TEST_PROFILE || path.join(app.getPath('appData'),'NightShiftSevenNights'));
protocol.registerSchemesAsPrivileged([{scheme:'nightshift',privileges:{standard:true,secure:true,supportFetchAPI:true}}]);
const lock=app.requestSingleInstanceLock();
if(!lock)app.quit();
else {
 app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.focus();}});
 app.whenReady().then(()=>{
  Menu.setApplicationMenu(null);
  session.defaultSession.setPermissionRequestHandler((_w,_p,cb)=>cb(false));
  session.defaultSession.webRequest.onBeforeRequest((details,cb)=>cb({cancel:!['file:','devtools:','nightshift:'].some(p=>details.url.startsWith(p))}));
  protocol.handle('nightshift',request=>{
    const url=new URL(request.url);
    if(url.host!=='game'||url.pathname!=='/index.html')return new Response('Not found',{status:404});
    return net.fetch(pathToFileURL(path.join(__dirname,'night_shift_convenience_store.html')).toString());
  });
  win=new BrowserWindow({width:1180,height:820,minWidth:800,minHeight:620,backgroundColor:'#16131c',title:'夜班便利店：七夜',icon:path.join(__dirname,'icon.ico'),show:false,autoHideMenuBar:true,webPreferences:{nodeIntegration:false,contextIsolation:true,sandbox:true,webSecurity:true}});
  win.webContents.setWindowOpenHandler(()=>({action:'deny'}));
  win.webContents.on('will-navigate',e=>e.preventDefault());
  win.once('ready-to-show',()=>{if(!process.env.NIGHT_SHIFT_TEST_PROFILE)win.show();});
  win.webContents.on('before-input-event',(e,input)=>{
    if(input.type==='keyDown'&&input.key==='F11'){e.preventDefault();win.setFullScreen(!win.isFullScreen());}
    if(input.control && ['r','R'].includes(input.key))e.preventDefault();
  });
  win.loadURL('nightshift://game/index.html');
 });
 app.on('window-all-closed',()=>app.quit());
}
