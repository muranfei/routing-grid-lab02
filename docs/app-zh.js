"use strict";
const $=id=>document.getElementById(id),all=s=>[...document.querySelectorAll(s)],clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),round=Math.round;
const paths={book:'M3 5Q8 3 12 6Q16 3 21 5V20Q16 18 12 21Q8 18 3 20ZM12 6V21',play:'M6 3L21 12 6 21Z',cube:'M12 2L22 7V17L12 22 2 17V7ZM2 7L12 12 22 7M12 12V22',rotate:'M4 10A8 8 0 1 1 6 18M4 4V10H10',reset:'M4 10A8 8 0 1 1 6 18M4 4V10H10',text:'M5 3H16L20 7V21H5ZM9 10H16M9 14H16M9 18H14',move:'M2 12H22M12 2V22M5 9L2 12 5 15M19 9L22 12 19 15M9 5L12 2 15 5M9 19L12 22 15 19',box:'M3 3H21V21H3ZM3 10L10 3M3 18L18 3M8 21L21 8M16 21L21 16',plus:'M4 12H20M12 4V20',path:'M3 18H12V6H21M3 15V21M21 3V9',code:'M7 6L1 12 7 18M17 6L23 12 17 18M14 3L10 21',quiz:'M3 4H21V20H3ZM7 12L11 16 18 8'};
function icon(k){return '<svg viewBox="0 0 24 24" fill="'+(k==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'}
const read=(k,def)=>{try{return JSON.parse(localStorage.getItem('grid2.'+k))??def}catch{return def}},save=(k,v)=>{try{localStorage.setItem('grid2.'+k,JSON.stringify(v))}catch{}};
function download(name,content,type='text/plain'){let b=document.createElement('a');b.href=URL.createObjectURL(new Blob([content],{type}));b.download=name;b.click();setTimeout(()=>URL.revokeObjectURL(b.href),2000)}
function clock(sec){return [Math.floor(sec/60),Math.floor(sec%60)].map(n=>String(n).padStart(2,'0')).join(':')}
let tasks=read('complete',{}),done=k=>{tasks[k]=true;save('complete',tasks);progress()};
const course=[['learn','观看课程视频','累计观看全片的 90%'],['concept','阅读概念图解','浏览全部五个知识点'],['space','空间实验','单独查看 M2，打开两层并播放路径'],['nodes','节点工坊','成功连通所有网络'],['python','Python 实验','通过任意一组全部测试'],['quiz','思考题','完成全部选择题']];
function progress(){let n=course.filter(a=>tasks[a[0]]).length;$('progress').textContent='进度 '+n+' / 6';document.querySelector('.ring').style.setProperty('--val',n/6*100+'%')}
let views=['learn','space','nodes','python','quiz'];
function showView(){
 let v=location.hash.slice(1);if(!views.includes(v))v='learn';
 for(let id of views)$(id).hidden=v!==id;
 all('nav a').forEach(el=>{if(el.hash==='#'+v){el.setAttribute('aria-current','page');el.parentElement.scrollLeft=Math.max(0,el.offsetLeft-el.parentElement.offsetLeft-50)}else el.removeAttribute('aria-current')});
 all('dialog[open]').forEach(el=>el.close());window.scrollTo(0,0);if(v!=='space')stopWalk();
 document.title=({'learn':'布线网格图','space':'空间实验','nodes':'节点工坊','python':'Python 实验',quiz:'思考题'})[v]+' · EDA Lab 02';
 requestAnimationFrame(()=>{if(v==='learn')paintCover();if(v==='space')drawSpace();if(v==='nodes')drawBoard()})
}
window.addEventListener('hashchange',showView);
function dialog(title,html){$('popTitle').textContent=title;$('popBody').innerHTML=html;if(!$('pop').open)$('pop').showModal()}
$('stat').onclick=()=>dialog('本机学习进度',course.map(([id,title,task])=>'<div class="between"><div><b>'+title+'</b><p>'+task+'</p></div><a href="#'+(id==='concept'?'learn':id)+'">'+(tasks[id]?'已完成':'继续')+'</a></div>').join('')+'<p class="tip">进度和实验记录仅保存在当前浏览器中。切换设备不会自动同步。</p>');
let player=$('video'),playerDialog=$('player'),resume=read('resume',0),watched=new Set(read('seenVideo',[]));
if(resume>3&&resume<173)$('playLabel').textContent='继续学习';
const chapters=[[0,'从弯折看换层'],[20.15,'格点与坐标'],[35.84,'从 M1 到 M2'],[56.79,'推导轨道边数'],[95.11,'规范化边键'],[104.12,'障碍与邻点'],[123.05,'容量和溢出'],[140.78,'节点工坊演示'],[150.25,'编程实现'],[158.15,'自测与下一课']];
$('chapters').innerHTML=chapters.map(([s,n])=>'<button data-time="'+s+'"><span class="mono">'+clock(s)+'</span>'+n+'</button>').join('');
$('transcript').innerHTML=CUES.map(q=>'<button data-time="'+q.t+'"><div><span class="mono">'+clock(q.t)+'</span>　'+q.en+'<p>'+q.zh+'</p></div></button>').join('');
function setTranscript(yes){$('chapters').hidden=yes;$('transcript').hidden=!yes;$('chapBtn').setAttribute('aria-pressed',!yes);$('transBtn').setAttribute('aria-pressed',yes);syncVideo(true)}
$('chapBtn').onclick=()=>setTranscript(false);$('transBtn').onclick=()=>setTranscript(true);
$('speed').onchange=()=>{player.playbackRate=+$('speed').value};
function videoAt(s,play=true,trans=false){
 if(!playerDialog.open)playerDialog.showModal();setTranscript(trans);player.currentTime=s;player.playbackRate=+$('speed').value;if(play)player.play().catch(()=>{});syncVideo(true)
}
function syncVideo(force=false){
 let t=player.currentTime,idx=chapters.findLastIndex(([s])=>s<=t+.01),line=Math.max(0,CUES.findLastIndex(x=>x.t<=t+.01));
 for(let [id,n] of [['chapters',idx],['transcript',line]]){
 let el=$(id).children[n];if(!el)continue;let cur=$(id).querySelector('.current');if(el!==cur||force){cur?.classList.remove('current');el.classList.add('current');if(!$(id).hidden&&playerDialog.open){let top=el.offsetTop-$(id).offsetTop;if(top<$(id).scrollTop||top+el.offsetHeight>$(id).scrollTop+$(id).clientHeight)$(id).scrollTop=top-30}}}
 let dest=idx<5?['space','观察图层']:idx<8?['nodes','编辑节点']:idx===8?['python','开始编程']:['quiz','去答题'];$('follow').href='#'+dest[0];$('follow').textContent=dest[1]
}
player.ontimeupdate=()=>{syncVideo();let n=Math.floor(player.currentTime);resume=n;save('resume',n);if(!player.paused&&!player.seeking&&!watched.has(n)){watched.add(n);save('seenVideo',[...watched]);if(watched.size>=158)done('learn')}};
player.onended=()=>{resume=0;save('resume',0)};
playerDialog.onclose=()=>{player.pause();$('playLabel').textContent=resume>3&&resume<173?'继续学习':'播放课程'};
$('notes').onclick=()=>videoAt(0,false,true);
all('dialog').forEach(d=>d.onclick=e=>{if(e.target===d){let r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}});
document.addEventListener('click',e=>{
 let btn=e.target.closest('button,a');if(!btn)return;
 if(btn.hasAttribute('data-close'))btn.closest('dialog').close();
 if(btn.dataset.video!==undefined){let time=Number(btn.dataset.video);if(!time&&resume>3&&resume<173)time=resume;videoAt(time)}
 if(btn.dataset.time!==undefined)videoAt(+btn.dataset.time,true,!$('transcript').hidden);
 if(btn.closest('dialog')&&btn.hash){btn.closest('dialog').close();if(location.hash===btn.hash)showView()}
 if(btn.dataset.dialog==='library')dialog('课程资料库','<p>配套资料可保存在本地，方便复习或课堂演示。</p><a download href="Lab02.mp4">教学视频　MP4 · 02:55</a><a download href="Lab02.srt">双语字幕　SRT · 40 句</a><a href="notes-zh.html" target="_blank" rel="noopener">图文讲义与实验任务　可打印 / 另存 PDF</a><a download href="transcript.md">中英文对照讲稿　Markdown</a><a href="starter.json" download>节点工坊初始布局　JSON</a><a href="practice-zh.py" download>编程练习与基础用例　Python</a><p class="tip">视频已含双语字幕。外置字幕可用于笔记或剪辑，无需重复加载。</p>');
 if(btn.dataset.dialog==='about')dialog('课程来源与说明','<p>本课基于 <a href="https://yongfu-li.github.io/eda-learning/courses/learn_routing/labs/routing-grid/index.html" target="_blank">Routing grid graph</a>，原作者为 learn_routing 课程贡献者，依据 <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank">CC BY 4.0</a> 改编。</p><p>本版重新制作了双语视频、图解、实验、编程题和自测题。工坊使用独立的六个双端网络，与原版多端示例不同。代码练习的默认容量为 1，工坊默认容量为 2。实验属于教学近似。</p><p>Python 实验使用 <a href="skulpt-license.txt" target="_blank">Skulpt 1.2.0 · MIT</a>。学习记录和草稿保存在当前设备。</p>')
});
const topics=[
 ['格点与边','Grid graph','一行 12 个点有几段？','两个相邻的格点用一条边连接。最右边的点没有右邻点，所以每行只有 11 段。8 行共有 88 条水平边。','拖动滑块，试试一行只有 1 个点时的情况。',61.46],
 ['金属层与过孔','Layers & vias','导线怎样在拐角换层？','在本课模型中，M1 沿水平方向，M2 沿垂直方向。过孔把两个金属层的同一平面坐标连接起来。','从 (1, 1) 走到 (4, 5)，需要经过 7 条轨道边和 1 个过孔。',35.84],
 ['轨道计数','Track edges','为什么总共是 172 条？','完整底图有 12 × 8 个平面格点。M1 有 11 × 8 条边，M2 有 12 × 7 条边。过孔另计。','水平边按从左到右、垂直边按从下到上保存。反向走仍是同一条边。',90.6],
 ['障碍与邻点','Blockage','哪一个方向走不通？','暂不考虑换层代价时，一个内部格点至多有四个相邻位置。靠近边界或障碍时，可达邻点会减少。','在 (4, 2) 的右边开启禁布区，观察 (5, 2) 如何影响可达方向。',104.12],
 ['容量与溢出','Capacity','用两次会超出容量吗？','每当一条网络经过某条轨道边，就会增加使用量。单边溢出等于 max(0, 使用量 − 容量)。','本题使用量为 2。比较代码样例的容量 1 和节点工坊的容量 2。',123.05]
];
$('topics').innerHTML=topics.map((a,i)=>'<button><span class="mono">0'+(i+1)+'</span>'+a[0]+'</button>').join('');
const svgText=(x,y,s,color='#16424a',size=19)=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" font-weight="600" text-anchor="middle" fill="'+color+'">'+s+'</text>';
function concept(i){
 let seen=read('concepts',[]);if(!seen.includes(i)){seen.push(i);save('concepts',seen)}if(seen.length===5)done('concept');
 all('#topics button').forEach((el,j)=>el.setAttribute('aria-pressed',j===i));
 let [_,en,h,a,b,t]=topics[i];$('lesson').innerHTML='<div class="mono">'+en+'</div><h3>'+h+'</h3><p>'+a+'</p><p>'+b+'</p><button class="bare" data-video="'+t+'"><i>'+icon('play')+'</i>'+clock(t)+'　回看讲解</button>';
 let wrap=$('lessonPic');wrap.innerHTML='<svg viewBox="0 0 380 168" role="img" aria-label="'+h+'"></svg><div></div>';
 let svg=wrap.firstChild,controls=wrap.lastChild;let line=(x,y,X,Y,col='#0785b0')=>'<path d="M'+x+' '+y+'L'+X+' '+Y+'" stroke="'+col+'" stroke-width="4" stroke-linecap="round"/>',dot=(x,y,r=6,color='#163b46')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+color+'"/>';
 if(i===0){controls.innerHTML='<label class="row" style="justify-content:center">格点数 <input type="range" min="1" max="12" value="12" id="points"><b id="npoints"></b></label>';
 let paint=()=>{let n=+$('points').value;$('npoints').textContent=n;let s=svgText(190,36,n+' 个格点', '#12655a');for(let j=0;j<n;j++){let x=190+(j-(n-1)/2)*29;if(j>0)s+=line(x-29,83,x,83)}for(let j=0;j<n;j++)s+=dot(190+(j-(n-1)/2)*29,83);svg.innerHTML=s+svgText(190,141,n+' − 1 = '+(n-1)+' 条边','#007b9d',22)};$('points').oninput=paint;paint()}
 if(i===1){svg.innerHTML=line(56,125,209,125)+line(209,125,209,21,'#579a30')+dot(56,125)+dot(209,21)+dot(209,125,13,'#da891a')+dot(209,125,5,'white')+svgText(121,101,'M1')+svgText(242,57,'M2')+svgText(277,131,'过孔 Via');controls.innerHTML='<a href="#space">在空间实验中拆开两层</a>'}
 if(i===2){svg.innerHTML=svgText(190,36,'M1　(12 − 1) × 8 = 88','#077599',21)+svgText(190,82,'M2　12 × (8 − 1) = 84','#42792e',21)+line(52,106,327,106,'#b2ccc7')+svgText(190,144,'88 + 84 = 172','#0d544e',27);controls.textContent='完整底图 · 不含过孔'}
 if(i===3){let block=true;let paint=()=>{svg.innerHTML=line(105,80,190,80)+line(190,15,190,145,'#52882d')+(block?'<rect x="245" y="49" width="62" height="62" fill="#ffbcaa"/>'+svgText(276,90,'×','#862e22',30):line(190,80,275,80)+dot(275,80))+dot(105,80)+dot(190,15)+dot(190,145)+dot(190,80,10,'#d38400')+svgText(132,129,'(4, 2)');controls.innerHTML='<button>'+ (block?'关闭障碍':'开启障碍')+'</button>　'+(block?3:4)+' 个可达邻点';controls.firstChild.onclick=()=>{block=!block;paint()}};paint()}
 if(i===4){let n=1;function paint(){svg.innerHTML=svgText(190,37,'使用量 2　容量 '+n)+'<rect x="60" y="65" width="125" height="25" rx="5" fill="#007c98"/><rect x="195" y="65" width="125" height="25" rx="5" fill="'+(n===1?'#df7563':'#007c98')+'"/>'+svgText(190,135,'溢出量 = '+(2-n));controls.innerHTML='<button>将容量改为 '+(3-n)+'</button>';controls.firstChild.onclick=()=>{n=3-n;paint()}}paint()}
}
all('#topics button').forEach((el,i)=>el.onclick=()=>concept(i));
$('paths').innerHTML=[['cube','空间实验','旋转网格，沿过孔换层。'],['move','节点工坊','移动端点，查看布线变化。'],['code','Python 实验','写出自己的轨道枚举函数。'],['quiz','思考题','用十道选择题检查理解。']].map(([ic,n,d],j)=>'<a href="#'+views[j+1]+'"><i>'+icon(ic)+'</i><h3>'+n+'</h3><p>'+d+'</p></a>').join('');
all('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i));concept(0);progress();

