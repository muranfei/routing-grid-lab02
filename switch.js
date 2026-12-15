$('lang').onclick=()=>{
 const english=document.documentElement.lang==='en';try{localStorage.setItem('grid2.language',english?'zh':'en')}catch{}
 const ui={cam,coverCam,walk,show1,show2,selected,spot,mode,routed:!!result,netPick,piTask,qi,queue,sel,scroll:scrollY,topic:all('#topics button').findIndex(b=>b.getAttribute('aria-pressed')==='true'),historyStack};
 try{sessionStorage.setItem('grid2.switch',JSON.stringify(ui))}catch{}
 location.href=(english?'zh.html':'index.html')+location.hash
};
let transfer=null;try{transfer=JSON.parse(sessionStorage.getItem('grid2.switch'));sessionStorage.removeItem('grid2.switch')}catch{}
if(transfer){let u=transfer;Object.assign(cam,u.cam);Object.assign(coverCam,u.coverCam);walk=u.walk;show1=u.show1;show2=u.show2;spot=u.spot;selected=u.selected;historyStack=u.historyStack;setMode(u.mode);if(u.routed){result=router(grid);netPick=u.netPick}refreshNodes();renderProgram(u.piTask);queue=u.queue;quiz(u.qi);if(u.sel>=0&&!(qi in answers))all('.ans')[u.sel]?.click();concept(Math.max(0,u.topic));requestAnimationFrame(()=>{window.scrollTo(0,u.scroll);drawSpace();drawBoard();paintCover()})}
