'use strict';
// The two metal layers use separate vertices. Only a placed via links them.
window.FlowLab=(()=>{
const en=document.documentElement.lang==='en', t=(a,b)=>en?a:b;
const demo=()=>({pins:[{n:'A',x:1,y:1,z:0},{n:'B',x:8,y:6,z:1}],vias:[[8,1]],hi:'A',lo:'B'});
const branch=()=>({pins:[{n:'A',x:1,y:1,z:0},{n:'B',x:10,y:1,z:0}],vias:[[3,1],[3,6],[8,6],[8,1]],hi:'A',lo:'B'});
const empty=()=>({pins:[],vias:[],hi:'',lo:''});
const id=(x,y,z)=>x+12*y+96*z,xyz=k=>[k%12,Math.floor(k%96/12),Math.floor(k/96)];
const at=p=>id(p.x,p.y,p.z);
function solve(net){
 const pos=new Set(net.pins.map(at)),edges=[],adj=new Map();
 const link=(a,b,r)=>{
   edges.push({a,b,r,i:0});
   for(const [u,v] of [[a,b],[b,a]]){if(!adj.has(u))adj.set(u,[]);adj.get(u).push([v,1/r])}
 };
 for(const [x,y] of net.vias){
   const a=id(x,y,0);pos.add(a);pos.add(a+96);link(a,a+96,1);
 }
 for(const u of pos){
   const [x,y,z]=xyz(u);
   for(let d=1;d<(z?8-y:12-x);d++){
     const v=u+(z?12:1)*d;if(pos.has(v)){link(u,v,d);break}
   }
 }
 const find=n=>net.pins.find(p=>p.n===n),a=find(net.hi),b=find(net.lo);
 const off={edges,total:0,connected:false};
 if(!a||!b||a===b)return off;
 const high=at(a),low=at(b),active=new Set([high]);
 for(const u of active)for(const [v] of adj.get(u)||[])active.add(v);
 if(!active.has(low))return off;
 // Nodal conductance matrix on the connected component, with 1 V and 0 V boundaries.
 const unknown=[...active].filter(k=>k!==high&&k!==low),idx=new Map(unknown.map((k,i)=>[k,i])),N=idx.size;
 const m=unknown.map((u,i)=>{
    const row=new Float64Array(N+1);
    for(const [v,g] of adj.get(u)){row[i]+=g;if(v===high)row[N]+=g;else if(v!==low)row[idx.get(v)]-=g}
    return row
 });
 for(let j=0;j<N;j++){
   for(let k=j+1;k<N;k++){
     const f=m[k][j]/m[j][j];if(!f)continue;
     for(let l=j;l<=N;l++)m[k][l]-=f*m[j][l]
   }
 }
 const voltage=new Map([[high,1],[low,0]]);
 for(let j=N-1;j>=0;j--){
   let v=m[j][N];for(let k=j+1;k<N;k++)v-=m[j][k]*voltage.get(unknown[k]);
   voltage.set(unknown[j],v/m[j][j])
 }
 let total=0;
 for(const e of edges)if(active.has(e.a)){
   e.i=(voltage.get(e.a)-voltage.get(e.b))/e.r;
   if(Math.abs(e.i)<1e-11)e.i=0;
   if(e.a===high||e.b===high)total+=Math.abs(e.i)
 }
 return {edges,total,connected:true}
}
const panel=$('space'),cv=$('layers'),box=panel.querySelector('.dark'),editor=panel.querySelector('.editor'),heading=panel.querySelector('.heading');
const guidedText=heading.querySelector('p').textContent;
const ui=read('layerTools',{});let lab=ui.lab??true,tool=ui.tool||'node',layer=ui.layer||0,paused=ui.paused??matchMedia('(prefers-reduced-motion: reduce)').matches;
let net=read('layerCircuit',demo()),stack=read('layerUndo',[]),model=solve(net),project,hover=null,down=null,raf=0,phase=0,prev=0;
function put(el,where,markup){el.insertAdjacentHTML(where,markup)}
const btn=(id,s)=>'<button id="'+id+'">'+s+'</button>';
put(heading.querySelector('button'),'beforebegin','<div id="flowTabs">'+btn('labTab',t('Current lab','电流实验'))+btn('guideTab',t('Guided path','路径演示'))+'</div>');
put(box,'afterbegin','<div class="flowOnly flowTools row">'+
 btn('addPoint',icon('plus')+t('Node','节点'))+
 btn('addVia','◎ '+t('Via','过孔'))+btn('rubOut',t('Erase','擦除'))+
 '<div id="editPlane">'+btn('plane0','M1')+btn('plane1','M2')+'</div>'+
 btn('flowUndo',t('Undo','撤销'))+btn('blank',t('Clear','清空'))+'</div>');
const tools=box.querySelector('.topTools');
put(tools,'beforeend','<span class="flowOnly mono" id="probe"></span>');
put(cv,'afterend','<div class="flowOnly flowBottom"><div class="row"><div id="amps" aria-live="polite"></div>'+btn('flowPause','')+btn('reverse',t('Reverse','反向'))+'</div><div id="flowHint" role="status"></div></div>');
const numeric=(axis,max,v)=>'<label>'+axis+' <input type="number" id="flow'+axis+'" min="0" max="'+max+'" value="'+v+'"></label>';
put(editor,'afterbegin','<div class="flowOnly flowOptions"><div class="between"><h3>'+t('Circuit','电路')+'</h3><div class="row">'+btn('single',t('Single path','单路径'))+btn('split',t('Parallel','并联'))+'</div></div>'+
 '<div class="flowEnds"><label>'+t('Source','电源正端')+' · 1 V<select id="high"></select></label><label>'+t('Return','回流端')+' · 0 V<select id="low"></select></label></div>'+
 '<div class="flowCoords">'+numeric('X',11,8)+numeric('Y',7,1)+btn('applyPoint','')+'</div></div>');
put(panel.querySelector('.strip'),'afterend','<div class="panel flowOnly flowNotes"><div><h3>'+t('Build a path','动手连通电路')+'</h3><p>'+
 t('Clear the grid. Place A at (1, 1) on M1 and B at (8, 6) on M2. Add a via at (8, 1). Try removing it, then reverse the terminals.','清空后，在 M1 的 (1, 1) 放 A，在 M2 的 (8, 6) 放 B。给 (8, 1) 加过孔，观察接通与移除过孔的区别。重新接通后试试反向。')+
 '</p><p>'+t('Points on the same M1 row or M2 column connect automatically. A crossing only conducts between layers if it has a via. Drag to rotate.','M1 同行、M2 同列的节点和过孔会自动连线。交叉处需要过孔才能换层。拖动画布可旋转。')+
 '</p></div><div><h3>'+t('Reading the arrows','看懂电流箭头')+'</h3><p>'+
 t('An external 1 V supply drives conventional current from 1 V to 0 V through the grid. Each grid step and each via has a teaching resistance of 1 kΩ. Arrow speed is illustrative.','外接 1 V 电源，箭头表示网格内从 1 V 到 0 V 的约定电流方向。每段单位轨道、每个过孔均设为 1 kΩ，动画速度仅作示意。')+
 '</p><p>'+t('Choose Parallel and compare the two branches. Changing the camera or hiding a layer only changes the view.','选择并联，比较两条支路的电流。改变视角、隐藏图层只影响显示。')+'</p></div><div><h3>'+t('Branch currents','各段电流')+'</h3><div id="flowReadings"></div></div></div>');
const editButtons={node:'addPoint',via:'addVia',erase:'rubOut'};
const ma=n=>n===0?'0 mA':(n<.001?n.toPrecision(2):n.toFixed(4))+' mA';
function mode(){
 panel.classList.toggle('circuit',lab);$('labTab').setAttribute('aria-pressed',lab);$('guideTab').setAttribute('aria-pressed',!lab);
 heading.querySelector('p').textContent=lab?t('Place nodes and vias, then follow current through the layers.','放置节点和过孔，观察电流如何在两层之间流动。'):guidedText;
 cv.ariaLabel=lab?t('Tap a grid point to edit or use X and Y. Drag to rotate.','点击格点或输入坐标编辑，拖动旋转。'):guidedText;
 for(const k in editButtons)$(editButtons[k]).setAttribute('aria-pressed',k===tool);
 for(const z of [0,1])$('plane'+z).setAttribute('aria-pressed',z===layer);
 $('applyPoint').textContent=tool==='node'?t('Add on M','加到 M')+(layer+1):tool==='via'?t('Toggle via','切换过孔'):t('Erase','擦除');
 $('flowPause').textContent=paused?t('Play','播放'):t('Pause','暂停');
 $('flowHint').textContent=tool==='node'?t('Click an M','点击 M')+(layer+1)+t(' point to add a node. Drag to rotate.',' 的格点添加节点。拖动旋转。'):tool==='via'?t('Click a point to add a via. Click again to remove it.','点击格点打通过孔，再点一次可单独删除过孔。'):t('Click a node on M','点击 M')+(layer+1)+t(' or a via to remove it.',' 上的节点或过孔将其移除。');
 $('probe').textContent='';hover=null;
 save('layerTools',{lab,tool,layer,paused});drawSpace()
}
function refresh(){
 model=solve(net);model.edges.sort((a,b)=>(a.a+a.b)-(b.a+b.b));save('layerCircuit',net);save('layerUndo',stack);
 $('flowUndo').disabled=!stack.length;$('flowPause').disabled=!model.connected;$('reverse').disabled=net.pins.length<2;
 for(const [k,sel] of [['hi','high'],['lo','low']]){
    const el=$(sel);el.replaceChildren();
    for(const p of net.pins)el.add(new Option(p.n+' · M'+(p.z+1)+' ('+p.x+','+p.y+')',p.n));
    if(!net[k])el.add(new Option('—',''));el.value=net[k];el.disabled=net.pins.length<2
 }
 $('amps').classList.toggle('off',!model.connected);
 $('amps').textContent=net.pins.length<2?t('Add two terminals','需要两个端点'):model.connected?net.hi+' → '+net.lo+'   '+ma(model.total):t('Open circuit · 0 mA','断路 · 0 mA');
 const rows=$('flowReadings');rows.replaceChildren();
 if(!model.connected)rows.textContent=net.pins.length<2?t('Place two nodes to set the terminals.','先放两个节点作为两端。'):t('Check the rows, columns and vias.','请检查同行、同列的连线与换层过孔。');
 else for(const {a,b,i} of model.edges){
   const [x,y,z]=xyz(i<0?b:a),[X,Y,Z]=xyz(i<0?a:b),row=document.createElement('div');
   row.textContent=(z!==Z?'M'+(z+1)+'→M'+(Z+1)+' ('+x+','+y+')':'M'+(z+1)+' ('+x+','+y+')'+(i?'→':'–')+'('+X+','+Y+')')+'  '+ma(Math.abs(i));
   if(!i&&z!==Z)row.textContent='M1–M2 ('+x+','+y+')  0 mA';
   rows.appendChild(row)
 }
 mode()
}
function update(fn){
 stack.push(cp(net));if(stack.length>50)stack.shift();fn();refresh()
}
function swap(){[net.hi,net.lo]=[net.lo,net.hi]}
$('reverse').onclick=()=>update(swap);
for(const [k,k2,sel] of [['hi','lo','high'],['lo','hi','low']])$(sel).onchange=e=>update(()=>{const n=e.target.value;if(net[k2]===n)swap();else net[k]=n});
$('flowPause').onclick=()=>{paused=!paused;mode()};
$('flowUndo').onclick=()=>{net=stack.pop();refresh()};
for(const [name,preset] of [['blank',empty],['single',demo],['split',branch]])$(name).onclick=()=>update(()=>{net=preset();show1=show2=true;tool='node';layer=0});
for(const [k,b] of Object.entries(editButtons))$(b).onclick=()=>{tool=k;mode()};
for(const z of [0,1])$('plane'+z).onclick=()=>{layer=z;if(z)show2=true;else show1=true;mode()};
for(const b of ['labTab','guideTab'])$(b).onclick=()=>{stopWalk();lab=b==='labTab';show1=show2=true;mode()};
function act(x,y,z=layer){
 const say=s=>$('flowHint').textContent=s;
 if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||x>11||y<0||y>7)return say(t('Use whole numbers. X 0–11, Y 0–7.','请输入整数，X 取 0–11，Y 取 0–7。'));
 $('flowX').value=x;$('flowY').value=y;
 const pin=net.pins.findIndex(p=>p.x===x&&p.y===y&&p.z===z),via=net.vias.findIndex(v=>v[0]===x&&v[1]===y);
 if(tool==='node'){
   if(pin>=0)return say(t('A node already occupies this point.','此格点已有节点。'));
   let j=0,n;do{n=j<26?String.fromCharCode(65+j):'N'+(j+1);j++}while(net.pins.some(p=>p.n===n));
   update(()=>{net.pins.push({n,x,y,z});if(!net.hi)net.hi=n;else if(!net.lo)net.lo=n});
 }else if(tool==='via'){
   if(via>=0)return update(()=>net.vias.splice(via,1));
   update(()=>net.vias.push([x,y]))
 }else{
   if(pin<0&&via<0)return say(t('No node or via here.','这个格点上没有节点或过孔。'));
   update(()=>{
    if(pin<0)net.vias.splice(via,1);
    else{
     const old=net.pins.splice(pin,1)[0];
     for(const k of ['hi','lo'])if(net[k]===old.n)net[k]=net.pins.find(p=>p.n!==net.hi&&p.n!==net.lo)?.n||'';
     if(!net.hi)swap()
    }
   })
 }
}
$('applyPoint').onclick=()=>act($('flowX').valueAsNumber,$('flowY').valueAsNumber);

function pick(e){
 if(!project)return null;
 const r=cv.getBoundingClientRect(),px=e.clientX-r.left,py=e.clientY-r.top;
 if(tool==='erase'&&show1&&show2){
   for(const [x,y] of net.vias){
     const [u,v]=project(x,y,0),w=project(x,y,1)[1];
     if(Math.abs(u*r.width/840-px)<Math.max(5,r.width*.011)&&py>w*r.height/460+12&&py<v*r.height/460-12)return [x,y,2]
   }
 }
 let best=null,dist=Math.max(16,r.width*.035);
 for(const z of [layer,1-layer]){
   if(!(z?show2:show1)||z!==layer&&tool==='node')continue;
   for(let y=0;y<8;y++)for(let x=0;x<12;x++){
     const [a,b]=project(x,y,z),d=Math.hypot(px-a*r.width/840,py-b*r.height/460);
     if(d<dist-.05){best=[x,y,z];dist=d}
   }
 }
 return best
}
function updateCursor(e){
 hover=e?pick(e):null;
 $('probe').textContent=hover?(hover[2]===2?t('Via','过孔'):'M'+(hover[2]+1))+' ('+hover[0]+', '+hover[1]+')':'';
 drawSpace()
}
cv.addEventListener('pointerdown',e=>{if(lab&&e.isPrimary)down=[e.clientX,e.clientY,e.pointerId,cam.yaw,cam.pitch]});
cv.addEventListener('pointermove',e=>{
 if(!lab)return;
 if(down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)down=null;
 if(!e.buttons)updateCursor(e);else if(hover)updateCursor(null)
});
cv.addEventListener('pointerup',e=>{
 if(!lab||!down||down[2]!==e.pointerId||e.button!==0)return;
 if(Math.hypot(e.clientX-down[0],e.clientY-down[1])>5){down=null;return}
 cam.yaw=down[3];cam.pitch=down[4];drawSpace();const hit=pick(e);down=null;
 if(hit)act(...hit)
});
cv.addEventListener('pointerleave',()=>{if(lab)updateCursor(null)});
cv.addEventListener('pointercancel',()=>{down=null});
for(const b of ['show1','show2','homeCam'])$(b).addEventListener('click',()=>{if(lab){if(!show1)layer=1;if(!show2)layer=0;mode()}});
function frame(ms){
 raf=0;
 if(!lab||paused||!model.connected||panel.hidden||document.hidden)return;
 phase+=Math.min(ms-prev,80)*.001;prev=ms;
 paintLayers(cv,cam)
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!panel.hidden)drawSpace()});
function paint(p){
 project=p;
 const visible=z=>z?show2:show1;
 const unit=Math.min(1.65,Math.max(1,680/cv.clientWidth));
 const point=k=>p(...xyz(k));
 const active=[];
 for(const {a,b,i} of model.edges){
   const z=xyz(a)[2],Z=xyz(b)[2],via=z!==Z,from=point(a),to=point(b),color=via?amber:z?lime:blue;
   if(via){
     for(const k of [a,b])if(visible(xyz(k)[2]))circle(point(k),10*unit,night,amber,3*unit)
   }
   if(!visible(z)||!visible(Z))continue;
   const w=via?15:9;
   seg(from,to,'#061821',w+5);seg(from,to,i?color:'#77929c',w);
   if(via&&i){
     const g=C.createLinearGradient(from[0]-7,0,from[0]+7,0);
     ['#c57919','#fff0a0','#e99821'].forEach((s,j)=>g.addColorStop(j/2,s));seg(from,to,g,w)
   }
   if(i)active.push([i<0?to:from,i<0?from:to,color])
 }
 for(const [a,b,col] of active){
    const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy);
    if(d<6)continue;
    const n=Math.max(1,Math.round(d/(64*unit))),r=Math.min(7*unit,d*.22);
    C.save();C.translate(...a);C.rotate(Math.atan2(dy,dx));
    for(let j=0;j<n;j++){
      const pos=n===1&&d<45*unit?d*.5:((paused ? .5 :phase*62*n/d%1)+j)*d/n;
      if(pos<r||pos>d-r)continue;
      const q=[[pos-r,r*.76],[pos+r,0],[pos-r,-r*.76]];
      for(const [color,w] of [[night,4.5*unit],['#ffffff',2.15*unit]]){
        seg(q[0],q[1],color,w);seg(q[1],q[2],color,w)
      }
    }
    C.restore()
 }
 for(const [x,y] of net.vias)for(const z of [0,1])if(visible(z)){
   const q=p(x,y,z);circle(q,9*unit,'#56380e',amber,3*unit);circle(q,3.5*unit,'#ffe39a')
 }
 for(const node of net.pins){
   const {x,y,z,n}=node;if(!visible(z))continue;
   const [u,v]=p(x,y,z),src=n===net.hi,sink=n===net.lo,col=src?'#ffcb65':sink?'#f7ffff':z?lime:blue;
   const r=(n.length===1?13:19)*unit;
   if(src||sink)glow([u,v],31*unit,col);
   if(net.vias.some(a=>a[0]===x&&a[1]===y))circle([u,v],r+5*unit,night,amber,2.5*unit);
   circle([u,v],r,night,col,2.8*unit);
   label([u,v+.6],n,col,(n.length===1?16:13)*unit);
   if(src||sink){
    const yy=v+(v<58*unit?1:-1)*(r+18*unit);
    const xx=clamp(u,30*unit,840-30*unit);
    badge(xx,yy,src?'1 V':'0 V',col,14*unit)
   }
 }
 if(hover){
   const [x,y,z]=hover,q=p(x,y,z===2 ? .5 : z),color=tool==='erase'?red:tool==='via'?amber:z?lime:blue;
   if(z===2)seg(p(x,y),p(x,y,1),red+'aa',13);
   if(tool==='via'&&show1&&show2){C.setLineDash([5,6]);seg(p(x,y),p(x,y,1),amber,3);C.setLineDash([])}
   circle(q,16*unit,color+'31',color,2.5*unit);circle(q,3*unit,'#ffffff')
 }
 for(const z of [0,1])if(visible(z)){
   let [x,y]=p(11.45,0,z);
   if(show1&&show2&&Math.abs(p(0,0,1)[1]-p(0,0)[1])<50){x+=z?32:-32}
   label([clamp(x+33*unit,25,816),clamp(y+16*unit,20,438)],'M'+(z+1),z?lime:blue,17*unit)
 }
 if(!raf&&model.connected&&!paused&&!document.hidden)raf=requestAnimationFrame(frame)
}
refresh();
return {get enabled(){return lab},paint};
})();


drawSpace();
