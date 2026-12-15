"use strict";
const blue='#64d9ff',lime='#b7ee83',amber='#ffcc66',red='#ff947c',night='#092231',tau=Math.PI*2;
let C;
function setup(canvas,w,h){let {width,height}=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);if(!width||!height)return false;
 if(canvas.width!==round(width*d)||canvas.height!==round(height*d)){canvas.width=round(width*d);canvas.height=round(height*d)}
 C=canvas.getContext('2d');C.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);C.clearRect(0,0,w,h);C.lineCap='round';C.lineJoin='round';return true}
const seg=(a,b,color,w=1)=>{C.strokeStyle=color;C.lineWidth=w;C.beginPath();C.moveTo(...a);C.lineTo(...b);C.stroke()};
function circle(p,r,color,stroke,w=1){C.fillStyle=color;C.beginPath();C.arc(...p,r,0,tau);C.fill();if(stroke){C.strokeStyle=stroke;C.lineWidth=w;C.stroke()}}
function poly(ps,color,stroke,w=1){C.beginPath();ps.forEach(p=>C.lineTo(...p));C.closePath();C.fillStyle=color;C.fill();if(stroke){C.strokeStyle=stroke;C.lineWidth=w;C.stroke()}}
function label(p,s,color,size=17,align='center'){C.fillStyle=color;C.textAlign=align;C.textBaseline='middle';C.font='bold '+size+'px Consolas,"Microsoft YaHei",monospace';C.fillText(s,...p)}
function glow(p,r,color){let g=C.createRadialGradient(...p,0,...p,r);g.addColorStop(0,color+'99');g.addColorStop(1,color+'00');circle(p,r,g)}
function badge(x,y,s,color,sz=18){C.beginPath();C.roundRect(x-sz*1.7,y-sz,sz*3.4,sz*2,7);C.fillStyle='#092532f7';C.fill();C.strokeStyle=color+'a8';C.lineWidth=1.5;C.stroke();label([x,y+1],s,color,sz)}
const coverCam={yaw:29,pitch:66,gap:188,zoom:100},cam={yaw:29,pitch:62,gap:160,zoom:100};
let show1=true,show2=true,walk=8,walking=false,animId=0,camToken=0,spProgress=read('spProgress',{});
function paintLayers(canvas,opt,cover=false){
 const W=840,H=cover?548:460;if(!setup(canvas,W,H))return;
 let {yaw,pitch,gap,zoom}=opt,rad=Math.PI/180,angle=yaw*rad,cos=Math.cos(angle),sin=Math.sin(angle),co=Math.cos(pitch*rad),si=Math.sin(pitch*rad);
 let height=gap*si,sc=Math.min(60,710/(Math.abs(cos)*12+Math.abs(sin)*8),(H-78-height)/(co*(Math.abs(cos)*8+Math.abs(sin)*12)))*zoom/100;
 const p=(x,y,z=0)=>{x-=5.5;y-=3.5;return [420+sc*(x*cos+y*sin),H/2+(x*sin-y*cos)*sc*co+(.5-z)*height]};
 let a=cover?8:walk,h1=cover||show1,h2=cover||show2;
 function surface(z){
 let color=z?lime:blue,ps=[[-.36,-.36],[11.36,-.36],[11.36,7.36],[-.36,7.36]].map(pt=>p(...pt,z));
 const edge=pt=>[pt[0],pt[1]+si*9];
 if(height>2){for(let i=0;i<4;i++){let l=ps[i],r=ps[(i+1)%4];if(r[0]>l[0])poly([l,r,edge(r),edge(l)],z?'#457563':'#1c5970',color+'90',1.1)}}
 let fill=C.createLinearGradient(...ps[3],...ps[1]);fill.addColorStop(0,z?'#527e5a31':'#277b984d');fill.addColorStop(1,z?'#8dbd7242':'#13547170');
 poly(ps,fill,color+'ba',1.8);
 for(let i=0;i<(z?12:8);i++){
 let start=z?p(i,0,z):p(0,i,z),end=z?p(i,7,z):p(11,i,z);
 seg(start,end,color+(cover?'ab':'91'),cover?2.35:1.85)}
 for(let x=0;x<12;x++)for(let y=0;y<8;y++)circle(p(x,y,z),cover?2.7:2.65,z?'#ccf3ae':'#ade6f6');
 }
 if(h1)surface(0);if(h2)surface(1);
 if(!cover&&window.FlowLab?.enabled){window.FlowLab.paint(p);return}
 function trace(a,b,color){
 seg(a,b,night,14);seg(a,b,color+'44',21);seg(a,b,color,9);seg([a[0],a[1]-1.5],[b[0],b[1]-1.5],'#ffffff91',2);
 for(let q of [a,b])circle(q,8,night,color,3.2)}
 const A=p(1,1),B=p(4,1),V=p(4,1,1),D=p(4,5,1);
 if(h1)trace(A,p(1+Math.min(a,3),1),blue);
 if(h2&&a>=4)trace(V,p(4,1+a-4,1),lime);
 if(h1&&h2&&a>=3){
 let h=Math.min(1,a-3)*height,[x,y]=B;glow(B,37,amber);
 let g=C.createLinearGradient(x-10,y,x+10,y);['#9e590e','#f5ac3b','#fff1ae','#e09928','#98500c'].forEach((s,i)=>g.addColorStop(i/4,s));
 function cap(y){C.beginPath();C.ellipse(x,y,16,16-8*si,0,0,tau);C.fillStyle='#6c410f';C.fill();C.strokeStyle=amber;C.lineWidth=3;C.stroke();circle([x,y],5,amber)}
 cap(y);C.fillStyle=g;C.fillRect(x-9,y-h,18,h);glow([x,y-h],36,amber);cap(y-h);
 if(height>64){let y1=y-h*.48;seg([x+12,y1],[x+49,y1],amber,2);badge(x+75,y1,'VIA',amber,cover?19:15)}
 }
 if(height>30||cover){
 for(let z of [0,1])if(z?h2:h1){let [x,y]=p(10,2,z);let yy=clamp(y+(z?-30:35),25,H-26);badge(clamp(x,48,792),yy,z?'M2':'M1',z?lime:blue,cover?22:17)}
 }else if(Math.abs(yaw)<3){for(let i=0;i<12;i++){let [x,y]=p(i,0);label([x,y+34],''+i,'#bdd6de',16)}for(let i=0;i<8;i++){let [x,y]=p(0,i);label([x-36,y],''+i,'#bdd6de',16)}}
 if(!cover){
 let loc=a<3?p(1+a,1):a<4?p(4,1,a-3):p(4,1+a-4,1);
 if((a<3&&h1)||(a>=3&&a<=4&&h1&&h2)||(a>=4&&h2)){glow(loc,28,amber);circle(loc,5,'white')}
 }
}
const paintCover=()=>paintLayers($('cover'),coverCam,true);
let spec=[['yaw','Rotation',-180,180,'°'],['pitch','Tilt',0,78,'°'],['gap','Layer gap',0,220,''],['zoom','Zoom',70,135,'%']];
$('ranges').innerHTML=spec.map(([k,s,a,b])=>'<div><label for="'+k+'">'+s+'<output id="'+k+'v"></output></label><input type="range" min="'+a+'" max="'+b+'" id="'+k+'"></div>').join('');
function drawSpace(){
 paintLayers($('layers'),cam);
 spec.forEach(([k,s,a,b,u])=>{$(k).value=round(cam[k]);$(k+'v').textContent=round(cam[k])+u});
 $('show1').setAttribute('aria-pressed',show1);$('show2').setAttribute('aria-pressed',show2);$('step').value=walk;
 let i=clamp(Math.floor(walk+.001),0,8),a=i<=3?[i+1,1]:[4,i-3];
 $('pos').textContent=i+' / 8';
 $('stepInfo').innerHTML='<strong>'+(i<4?'M1':'M2')+' ('+a.join(', ')+')</strong><br>'+(i<3?'Move horizontally from (1, 1) to (4, 1).':i<4?'The via changes the layer while x and y stay fixed.':i<8?'Move up on M2 and keep x = 4.':'3 horizontal edges + 4 vertical edges + 1 via.')+(!show1||!show2?'<br>Only one layer is visible.':'');
 all('#steps button').forEach((b,j)=>b.classList.toggle('current',i===j))
}
function tweenCamera(target){
 let start={...cam},id=++camToken,t0=performance.now();function f(t){if(id!==camToken)return;let a=matchMedia('(prefers-reduced-motion: reduce)').matches?1:clamp((t-t0)/920,0,1),v=a*a*(3-2*a);
 for(let k in target)cam[k]=start[k]+(target[k]-start[k])*v;drawSpace();if(a<1)requestAnimationFrame(f)}requestAnimationFrame(f)
}
function orbit(id,ob,fn){
 let d=null,el=$(id);el.onpointerdown=e=>{camToken++;d=[e.clientX,e.clientY,ob.yaw,ob.pitch];el.setPointerCapture(e.pointerId)};
 el.onpointermove=e=>{if(!d)return;ob.yaw=clamp(d[2]+(e.clientX-d[0])*.44,-180,180);ob.pitch=clamp(d[3]-(e.clientY-d[1])*.34,0,78);fn()};el.onlostpointercapture=el.onpointerup=el.onpointercancel=()=>d=null;
 el.onkeydown=e=>{let v={ArrowLeft:[-5,0],ArrowRight:[5,0],ArrowUp:[0,5],ArrowDown:[0,-5]}[e.key];if(v){e.preventDefault();camToken++;ob.yaw=clamp(ob.yaw+v[0],-180,180);ob.pitch=clamp(ob.pitch+v[1],0,78);fn()}}
}
orbit('cover',coverCam,paintCover);orbit('layers',cam,drawSpace);
spec.forEach(([k])=>$(k).oninput=()=>{camToken++;cam[k]=+$(k).value;drawSpace()});
$('flat').onclick=()=>tweenCamera({yaw:0,pitch:0,zoom:100});
$('iso').onclick=()=>tweenCamera({yaw:31,pitch:62,gap:163,zoom:100});
$('side').onclick=()=>tweenCamera({yaw:0,pitch:78,gap:188,zoom:100});
$('homeCam').onclick=()=>{stopWalk();show1=show2=true;walk=8;tweenCamera({yaw:29,pitch:62,gap:160,zoom:100})};
function stopWalk(){walking=false;cancelAnimationFrame(animId);$('tracePlay').innerHTML='<i>'+icon('play')+'</i>Trace path'}
$('show1').onclick=()=>{stopWalk();show1=!show1;if(!show1){show2=true;spProgress.single=true;save('spProgress',spProgress)}drawSpace()};
$('show2').onclick=()=>{stopWalk();show2=!show2;if(!show2)show1=true;drawSpace()};
function played(){if(walk>=8&&show1&&show2&&spProgress.single){spProgress.done=true;save('spProgress',spProgress);$('obsHint').textContent='Observation complete. Check the task to save it.'}}
$('tracePlay').onclick=()=>{if(walking){stopWalk();$('tracePlay').textContent='Resume';return}if(walk>=8)walk=0;
 show1=show2=true;walking=true;$('tracePlay').textContent='Pause';let start=performance.now()-walk*805;
 function tick(t){walk=clamp((t-start)/805,0,8);drawSpace();if(walk>=8){stopWalk();played()}else animId=requestAnimationFrame(tick)}animId=requestAnimationFrame(tick)};
$('step').oninput=()=>{stopWalk();walk=+$('step').value;drawSpace()};
$('steps').innerHTML=['Start','Right 1','Right 2','Right 3','Via','Up 1','Up 2','Up 3','Up 4'].map(x=>'<button>'+x+'</button>').join('');
all('#steps button').forEach((b,i)=>b.onclick=()=>{stopWalk();show1=show2=true;walk=i;drawSpace()});
$('spaceTask').onclick=()=>{if(spProgress.done){done('space');$('obsHint').textContent='Completed. The via connects the layers at (4, 1).'}else $('obsHint').textContent=spProgress.single?'Play the route until the marker reaches (4, 5).':'Hide M1 to see the vertical tracks on M2 alone.'};

const starter={width:12,height:8,capacity:2,nodes:{A:[1,1],B:[8,1],C:[1,5],D:[8,5],E:[4,3],F:[7,3]},blocks:[[5,2],[6,2],[5,3],[6,3]],nets:['AB','CD','AC','BD','AD','EF']};
const cp=x=>JSON.parse(JSON.stringify(x)),key=a=>a.join(','),eq=(a,b)=>a&&b&&key(a)===key(b);
function validGrid(g){
 try{let names=Object.keys(g.nodes),pts=[...Object.values(g.nodes),...g.blocks];
 return g.width===12&&g.height===8&&names.length>=1&&names.length<=12&&names.every(s=>/^[A-L]$/.test(s))&&[1,2,3].includes(g.capacity)&&Array.isArray(g.blocks)&&pts.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isInteger)&&p[0]>=0&&p[0]<12&&p[1]>=0&&p[1]<8)&&new Set(pts.map(key)).size===pts.length&&Array.isArray(g.nets)&&g.nets.length<=66&&g.nets.every(s=>typeof s==='string'&&s.length===2&&s[0]!==s[1]&&[...s].every(n=>names.includes(n)))&&new Set(g.nets.map(s=>[...s].sort().join(''))).size===g.nets.length}catch{return false}}
let grid=read('board',starter);if(!validGrid(grid))grid=cp(starter);else grid=cp(grid);
let mode='move',selected=Object.keys(grid.nodes)[0],spot=grid.nodes[selected],historyStack=[],result=null,netPick='',grab=null;
const pinAt=p=>Object.keys(grid.nodes).find(k=>eq(grid.nodes[k],p)),blocked=p=>grid.blocks.some(b=>eq(p,b)),inside=([x,y])=>x>=0&&x<12&&y>=0&&y<8;
const neighbors=([x,y])=>blocked([x,y])?[]:[[x+1,y],[x-1,y],[x,y+1],[x,y-1]].filter(a=>inside(a)&&!blocked(a));
const edge=(a,b)=>a[1]===b[1]?'M1:'+Math.min(a[0],b[0])+','+a[1]:'M2:'+a[0]+','+Math.min(a[1],b[1]);
function router(g){
 let usage={},routes=[],failed=[],vias=0;
 for(let name of g.nets){
 let a=g.nodes[name[0]],b=g.nodes[name[1]],front=[{p:a,g:0,f:0,layer:-1,seq:[a]}],dist=new Map(),sol=null;
 while(front.length){
 front.sort((a,b)=>a.f-b.f||b.g-a.g);let n=front.shift();
 if(eq(n.p,b)){sol=n.seq;break}
 for(let p of neighbors(n.p)){
 let layer=n.p[1]===p[1]?0:1,e=edge(n.p,p),used=usage[e]||0,
 cost=n.g+10+((n.layer!==-1&&n.layer!==layer)?4:0)+(used>=g.capacity?40:0),id=key(p)+'/'+layer;
 if((dist.get(id)??Infinity)<=cost)continue;dist.set(id,cost);front.push({p,layer,g:cost,f:cost+10*(Math.abs(p[0]-b[0])+Math.abs(p[1]-b[1])),seq:[...n.seq,p]})
 }}
 if(!sol){failed.push(name);continue}
 let turns=[];for(let i=1;i<sol.length;i++){let e=edge(sol[i-1],sol[i]);usage[e]=(usage[e]||0)+1;
 if(i>=2&&edge(sol[i-2],sol[i-1])[1]!==e[1])turns.push(sol[i-1])}
 vias+=turns.length;routes.push({name,seq:sol,turns})}
 return {usage,routes,failed,vias,over:Object.values(usage).reduce((n,v)=>n+Math.max(0,v-g.capacity),0)}
}
let board=$('board'),Wg=820,Hg=445;
function loc([x,y]){return [71+x*62,(Hg-86)*(1-y/7)+36]}
function hit(e){let r=board.getBoundingClientRect(),x=round(((e.clientX-r.left)*Wg/r.width-71)/62),y=round((1-((e.clientY-r.top)*Hg/r.height-36)/(Hg-86))*7);return inside([x,y])?[x,y]:null}
function drawBoard(){
 let small=board.clientWidth<580;Hg=small?590:445;if(!setup(board,Wg,Hg))return;
 let s=small?1.43:1;
 for(let x=0;x<12;x++){seg(loc([x,7]),loc([x,0]),'#457965',1.6);label([loc([x,0])[0],Hg-17*s],x,'#a7c5ce',16*s)}
 for(let y=0;y<8;y++){seg(loc([0,y]),loc([11,y]),'#337487',1.6);label([30,loc([0,y])[1]],y,'#a7c5ce',16*s)}
 for(let i=0;i<96;i++)circle(loc([i%12,Math.floor(i/12)]),3.5*s,'#aecfd5');
 for(let p of grid.blocks){let [x,y]=loc(p),w=28,h=(Hg-86)/14-2;
 C.save();C.beginPath();C.roundRect(x-w,y-h,2*w,2*h,5);C.fillStyle='#632e35';C.fill();C.strokeStyle=red;C.stroke();C.clip();
 for(let i=-65;i<=65;i+=12)seg([x+i-30,y+h],[x+i+30,y-h],'#c46458',2);C.restore();label([x,y],'×','#ffd3c8',25*s)}
 if(!result&&!blocked(spot)){
 for(let q of neighbors(spot)){seg(loc(spot),loc(q),amber,4.8);circle(loc(q),8*s,night,amber,3)}
 }
 if(result)for(let r of result.routes){if(netPick&&r.name!==netPick)continue;
 for(let i=1;i<r.seq.length;i++){
 let p=r.seq[i-1],q=r.seq[i],e=edge(p,q),w=result.usage[e];
 seg(loc(p),loc(q),night,10*s);seg(loc(p),loc(q),w>grid.capacity?red:e.startsWith('M1')?blue:lime,(5.4+Math.min(w,3))*s)}
 for(let p of r.turns){circle(loc(p),9*s,night,amber,3);circle(loc(p),3.6*s,amber)}
 }
 for(let [letter,p] of Object.entries(grid.nodes)){
 let v=selected===letter,q=loc(p);
 if(v){glow(q,38*s,amber);circle(q,22*s,'#0000',amber,2)}
 circle(q,16*s,v?amber:'#e3f7f8',night,2.5);label(q,letter,night,19*s);if(result?.routes.some(r=>(!netPick||r.name===netPick)&&r.turns.some(t=>eq(t,p)))){let u=[q[0]+13*s,q[1]-13*s];circle(u,6.5*s,night,amber,2);circle(u,2.2*s,amber)}
 }
 if(!selected)circle(loc(spot),16*s,'#0000',amber,3);
 if(grab?.over){let p=loc(grab.over);circle(p,18*s,'#ffca68a0',amber,2);label(p,grab.name,night,18*s)}
}
function msg(t){$('nodeMsg').textContent=t}
function choose(p){spot=p;selected=pinAt(p)||'';refreshNodes()}
function mutate(fn,text){
 historyStack.push(cp(grid));if(historyStack.length>40)historyStack.shift();
 fn();netPick='';result=null;save('board',grid);refreshNodes();msg(text||'Layout changed. Run A* again.')
}
function movePin(n,p){
 if(!n||!p||!inside(p)||!p.every(Number.isInteger))return msg('Use integer coordinates. Range: x = 0–11, y = 0–7.');
 if(eq(p,grid.nodes[n]))return choose(p);
 if(pinAt(p)||blocked(p))return msg('Occupied. Choose an empty point.');
 mutate(()=>{grid.nodes[n]=p;selected=n;spot=p})
}
function handlePoint(p){
 let n=pinAt(p);
 if(mode==='block'){if(n)return msg('Move this node before blocking the point.');mutate(()=>{grid.blocks=blocked(p)?grid.blocks.filter(q=>!eq(p,q)):[...grid.blocks,p];spot=p;selected=''});return}
 if(mode==='add'){
 let id=[...'ABCDEFGHIJKL'].find(l=>!grid.nodes[l]);if(!id)return msg('The grid supports up to 12 nodes.');
 if(n||blocked(p))return msg('Select an empty point.');
 mutate(()=>{grid.nodes[id]=p;selected=id;spot=p},'Added '+id+'. Add a net below.');return}
 choose(p);msg(n?'Drag '+n+', enter coordinates, or use the arrow keys.':'Selected ('+key(p)+'). Select a letter to edit its position.')
}
board.onpointerdown=e=>{let p=hit(e);if(!p)return;let n=pinAt(p);board.focus({preventScroll:true});if(mode==='move'&&n){grab={name:n,over:null};board.setPointerCapture(e.pointerId);choose(p)}else handlePoint(p)};
board.onpointermove=e=>{let p=hit(e);$('hoverpos').textContent=p?'('+key(p)+')':'';if(grab){grab.over=p;drawBoard()}};
board.onpointerup=e=>{if(!grab)return;let n=grab.name,p=hit(e);grab=null;if(p)movePin(n,p);drawBoard()};board.onpointercancel=()=>{grab=null;drawBoard()};
board.onkeydown=e=>{let d={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.key];if(d){e.preventDefault();let p=[spot[0]+d[0],spot[1]+d[1]];if(selected&&mode==='move')movePin(selected,p);else if(inside(p))choose(p)}else if(e.key==='Enter')handlePoint(spot)};
function setMode(m){mode=m;all('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===m));msg({move:'Drag a pin or select a point to see its neighbors.',block:'Click a point to toggle a blockage.',add:'Select an empty point, then add a net below.'}[m])}
all('[data-mode]').forEach(b=>b.onclick=()=>setMode(b.dataset.mode));
$('apply').onclick=()=>movePin(selected,[$('xx').valueAsNumber,$('yy').valueAsNumber]);
$('remove').onclick=()=>{let n=selected;if(n)mutate(()=>{delete grid.nodes[n];grid.nets=grid.nets.filter(l=>!l.includes(n));selected=''},'Node and attached nets removed. Undo is available.')};
function loadGrid(g){grid=cp(g);selected=Object.keys(grid.nodes)[0];spot=grid.nodes[selected];setMode('move');result=null;netPick=''}
$('undo').onclick=()=>{if(historyStack.length){loadGrid(historyStack.pop());save('board',grid);refreshNodes();msg('Last change undone.')}};
$('resetNodes').onclick=()=>mutate(()=>loadGrid(starter),'Starter layout restored. Undo is available.');
$('capacity').onchange=e=>mutate(()=>grid.capacity=+e.target.value);
$('route').onclick=()=>{if(!grid.nets.length)return msg('Add a net below first.');result=router(grid);netPick='';refreshNodes();if(!result.failed.length)done('nodes');msg(result.failed.length?'No route for '+result.failed.join(', ')+'. Adjust the blockages.':result.over?'Red tracks are over capacity. Move pins or raise the limit.':'All nets connected with no overflow.')};
$('addNet').onclick=()=>{let a=$('from').value,b=$('to').value;if(!a||!b||a===b||grid.nets.includes(a+b)||grid.nets.includes(b+a)){$('netInfo').textContent='Choose two distinct pins without an existing direct net.';return}mutate(()=>grid.nets.push(a+b))};
$('export').onclick=()=>download('my-grid.json',JSON.stringify(grid,null,2),'application/json');
$('import').onclick=()=>$('file').click();$('file').onchange=async e=>{let f=e.target.files[0];if(!f)return;try{if(f.size>65536)throw Error();let g=JSON.parse(await f.text());if(!validGrid(g))throw Error();mutate(()=>loadGrid(g),'Layout loaded.')}catch{$('netInfo').textContent='Use a valid 12 × 8 workshop JSON file. Check coordinates and nets.'}e.target.value=''};
function refreshNodes(){
 let names=Object.keys(grid.nodes).sort();
 $('pins').innerHTML=names.map(n=>'<button class="'+(n===selected?'current':'')+'">'+n+'</button>').join('');
 all('#pins button').forEach(b=>b.onclick=()=>{setMode('move');choose(grid.nodes[b.textContent])});
 $('xx').value=spot[0];$('yy').value=spot[1];for(let id of ['xx','yy','apply','remove'])$(id).disabled=!selected;
 $('remove').disabled=!selected||names.length===1;$('undo').disabled=!historyStack.length;$('capacity').value=grid.capacity;
 let nb=neighbors(spot);$('neighbours').innerHTML='<div class="between"><b>'+(selected||'Point')+' ('+key(spot)+')</b><strong>'+(blocked(spot)?'Blocked':nb.length+' neighbors')+'</strong></div><div class="mono">'+(nb.map(p=>'('+key(p)+')').join(' ')||'No reachable neighbors')+'</div>';
 $('metrics').innerHTML=[['Routed',result?result.routes.length+'/'+grid.nets.length:'—'],['Vias',result?result.vias:'—'],['Overflow',result?result.over:'—']].map(([s,n],i)=>'<div>'+s+'<strong class="'+(i===2&&n>0?'warn':'')+'">'+n+'</strong></div>').join('');
 let opts=names.map(a=>'<option>'+a+'</option>').join('');$('from').innerHTML=$('to').innerHTML=opts;$('from').value=selected||names[0];$('to').value=names.find(n=>n!==$('from').value&&!grid.nets.some(z=>z.includes(n)&&z.includes($('from').value)))||names.at(-1);
 $('netlist').innerHTML=grid.nets.map(z=>'<span><button title="Isolate this net" class="'+(z===netPick?'current':'')+'">'+z[0]+' — '+z[1]+'</button><button aria-label="Remove net '+z+'">×</button></span>').join('');
 all('#netlist span').forEach((el,i)=>{let z=grid.nets[i];el.firstChild.onclick=()=>{if(!result)$('route').click();netPick=netPick===z?'':z;refreshNodes()};el.lastChild.onclick=()=>mutate(()=>grid.nets.splice(i,1))});
 let h=0,v=0;for(let x=0;x<12;x++)for(let y=0;y<8;y++){if(blocked([x,y]))continue;if(x<11&&!blocked([x+1,y]))h++;if(y<7&&!blocked([x,y+1]))v++}
 let r=result?.routes.find(a=>a.name===netPick);
 $('netInfo').textContent=netPick?(r?netPick+' · '+(r.seq.length-1)+' edges · '+r.turns.length+' vias. '+r.seq.map(a=>'('+key(a)+')').join(' · ')+'. Select again to show all nets.':netPick+' could not be routed.'):'Usable edges · M1 '+h+' · M2 '+v+' · Total '+(h+v)+'. Select a net to isolate its path. Use × to delete it.';
 drawBoard()
}
setMode('move');refreshNodes();window.addEventListener('resize',()=>{paintCover();drawSpace();drawBoard()});


