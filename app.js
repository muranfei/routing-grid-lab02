"use strict";
const $=id=>document.getElementById(id),all=s=>[...document.querySelectorAll(s)],clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),round=Math.round;
const paths={book:'M3 5Q8 3 12 6Q16 3 21 5V20Q16 18 12 21Q8 18 3 20ZM12 6V21',play:'M6 3L21 12 6 21Z',cube:'M12 2L22 7V17L12 22 2 17V7ZM2 7L12 12 22 7M12 12V22',rotate:'M4 10A8 8 0 1 1 6 18M4 4V10H10',reset:'M4 10A8 8 0 1 1 6 18M4 4V10H10',text:'M5 3H16L20 7V21H5ZM9 10H16M9 14H16M9 18H14',move:'M2 12H22M12 2V22M5 9L2 12 5 15M19 9L22 12 19 15M9 5L12 2 15 5M9 19L12 22 15 19',box:'M3 3H21V21H3ZM3 10L10 3M3 18L18 3M8 21L21 8M16 21L21 16',plus:'M4 12H20M12 4V20',path:'M3 18H12V6H21M3 15V21M21 3V9',code:'M7 6L1 12 7 18M17 6L23 12 17 18M14 3L10 21',quiz:'M3 4H21V20H3ZM7 12L11 16 18 8'};
function icon(k){return '<svg viewBox="0 0 24 24" fill="'+(k==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9" aria-hidden="true"><path d="'+paths[k]+'"/></svg>'}
const read=(k,def)=>{try{return JSON.parse(localStorage.getItem('grid2.'+k))??def}catch{return def}},save=(k,v)=>{try{localStorage.setItem('grid2.'+k,JSON.stringify(v))}catch{}};
function download(name,content,type='text/plain'){let b=document.createElement('a');b.href=URL.createObjectURL(new Blob([content],{type}));b.download=name;b.click();setTimeout(()=>URL.revokeObjectURL(b.href),2000)}
function clock(sec){return [Math.floor(sec/60),Math.floor(sec%60)].map(n=>String(n).padStart(2,'0')).join(':')}
let tasks=read('complete',{}),done=k=>{tasks[k]=true;save('complete',tasks);progress()};
const course=[['learn','Video lesson','Watch 90% of the lesson'],['concept','Key concepts','Read all five topics'],['space','Layers','Isolate M2, then play the full route'],['nodes','Node Workshop','Connect all nets'],['python','Python Lab','Pass all tests for one challenge'],['quiz','Quiz','Answer all ten questions']];
function progress(){let n=course.filter(a=>tasks[a[0]]).length;$('progress').textContent='Progress '+n+' / 6';document.querySelector('.ring').style.setProperty('--val',n/6*100+'%')}
let views=['learn','space','nodes','python','quiz'];
function showView(){
 let v=location.hash.slice(1);if(!views.includes(v))v='learn';
 for(let id of views)$(id).hidden=v!==id;
 all('nav a').forEach(el=>{if(el.hash==='#'+v){el.setAttribute('aria-current','page');el.parentElement.scrollLeft=Math.max(0,el.offsetLeft-el.parentElement.offsetLeft-50)}else el.removeAttribute('aria-current')});
 all('dialog[open]').forEach(el=>el.close());window.scrollTo(0,0);if(v!=='space')stopWalk();
 document.title=({'learn':'Routing Grid Graph','space':'Layers','nodes':'Node Workshop','python':'Python Lab',quiz:'Quiz'})[v]+' · EDA Lab 02';
 requestAnimationFrame(()=>{if(v==='learn')paintCover();if(v==='space')drawSpace();if(v==='nodes')drawBoard()})
}
window.addEventListener('hashchange',showView);
function dialog(title,html){$('popTitle').textContent=title;$('popBody').innerHTML=html;if(!$('pop').open)$('pop').showModal()}
$('stat').onclick=()=>dialog('Your progress',course.map(([id,title,task])=>'<div class="between"><div><b>'+title+'</b><p>'+task+'</p></div><a href="#'+(id==='concept'?'learn':id)+'">'+(tasks[id]?'Done':'Continue')+'</a></div>').join('')+'<p class="tip">This browser stores your progress and experiments locally.</p>');
let player=$('video'),playerDialog=$('player'),resume=read('resume',0),watched=new Set(read('seenVideo',[]));
if(resume>3&&resume<173)$('playLabel').textContent='Resume';
const chapters=[[0,'Why a via?'],[20.15,'Grid coordinates'],[35.84,'From M1 to M2'],[56.79,'Count the edges'],[95.11,'Canonical track keys'],[104.12,'Blockages'],[123.05,'Capacity and overflow'],[140.78,'Node workshop'],[150.25,'Implementation'],[158.15,'Quick check']];
$('chapters').innerHTML=chapters.map(([s,n])=>'<button data-time="'+s+'"><span class="mono">'+clock(s)+'</span>'+n+'</button>').join('');
$('transcript').innerHTML=CUES.map(q=>'<button data-time="'+q.t+'"><div><span class="mono">'+clock(q.t)+'</span> '+q.en+'<p>'+q.zh+'</p></div></button>').join('');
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
 let dest=idx<5?['space','Explore layers']:idx<8?['nodes','Edit nodes']:idx===8?['python','Open Python']:['quiz','Take quiz'];$('follow').href='#'+dest[0];$('follow').textContent=dest[1]
}
player.ontimeupdate=()=>{syncVideo();let n=Math.floor(player.currentTime);resume=n;save('resume',n);if(!player.paused&&!player.seeking&&!watched.has(n)){watched.add(n);save('seenVideo',[...watched]);if(watched.size>=158)done('learn')}};
player.onended=()=>{resume=0;save('resume',0)};
playerDialog.onclose=()=>{player.pause();$('playLabel').textContent=resume>3&&resume<173?'Resume':'Play lesson'};
$('notes').onclick=()=>videoAt(0,false,true);
all('dialog').forEach(d=>d.onclick=e=>{if(e.target===d){let r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}});
document.addEventListener('click',e=>{
 let btn=e.target.closest('button,a');if(!btn)return;
 if(btn.hasAttribute('data-close'))btn.closest('dialog').close();
 if(btn.dataset.video!==undefined){let time=Number(btn.dataset.video);if(!time&&resume>3&&resume<173)time=resume;videoAt(time)}
 if(btn.dataset.time!==undefined)videoAt(+btn.dataset.time,true,!$('transcript').hidden);
 if(btn.closest('dialog')&&btn.hash){btn.closest('dialog').close();if(location.hash===btn.hash)showView()}
 if(btn.dataset.dialog==='library')dialog('Lesson resources','<p>Save these resources for offline study or classroom use.</p><a download href="Lab02.mp4">Lesson video · MP4 · 02:55</a><a download href="Lab02.srt">Bilingual subtitles · SRT · 40 cues</a><a href="notes.html" target="_blank" rel="noopener">Study guide and activities · Print or save as PDF</a><a download href="transcript.md">Bilingual transcript · Markdown</a><a href="starter.json" download>Starter layout · JSON</a><a href="practice.py" download>Exercises and sample tests · Python</a><p class="tip">The video already includes both subtitle languages. The SRT is provided for notes and editing.</p>');
 if(btn.dataset.dialog==='about')dialog('Credits & notes','<p>Adapted from <a href="https://yongfu-li.github.io/eda-learning/courses/learn_routing/labs/routing-grid/index.html" target="_blank">Routing grid graph</a> by the learn_routing contributors under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank">CC BY 4.0</a> .</p><p>This edition adds a new video, diagrams, interactive labs, code challenges and quiz. Our teaching model uses six two-pin nets. Capacity defaults to 1 in the code example and 2 in the workshop.</p><p>Python Lab runs on <a href="skulpt-license.txt" target="_blank">Skulpt 1.2.0 · MIT</a>. Your progress and drafts stay on this device.</p>')
});
const topics=[
 ['Points & edges','Grid graph','How many edges connect 12 points?','An edge joins two adjacent points. The last point has no neighbor to its right, so each row has 11 edges. Eight rows give 88 horizontal edges.','Drag the slider down to a single point. How many gaps remain?',61.46],
 ['Layers & vias','Layers & vias','How does a wire turn?','In this model, M1 runs horizontally and M2 runs vertically. A via connects the layers at the same (x, y) position.','The illustrated route from (1, 1) to (4, 5) uses 7 track edges and 1 via.',35.84],
 ['Count edges','Track edges','Where does 172 come from?','The full grid has 12 × 8 positions. Count 11 × 8 edges on M1 and 12 × 7 on M2. Vias are counted separately.','Store horizontal edges left to right and vertical edges bottom to top. Walking back uses the same edge.',90.6],
 ['Blockages','Blockage','Which direction is blocked?','Ignoring layer changes, an interior point has up to four neighbors. Boundaries and blockages reduce that number.','Toggle the blockage at (5, 2) to see what happens to the neighbors of (4, 2).',104.12],
 ['Overflow','Capacity','Are two uses too many?','Each net using a track adds to its usage. Overflow on that edge equals max(0, usage − capacity).','Keep usage at 2. Compare capacity 1 in the code example with capacity 2 in the workshop.',123.05]
];
$('topics').innerHTML=topics.map((a,i)=>'<button><span class="mono">0'+(i+1)+'</span>'+a[0]+'</button>').join('');
const svgText=(x,y,s,color='#16424a',size=19)=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" font-weight="600" text-anchor="middle" fill="'+color+'">'+s+'</text>';
function concept(i){
 let seen=read('concepts',[]);if(!seen.includes(i)){seen.push(i);save('concepts',seen)}if(seen.length===5)done('concept');
 all('#topics button').forEach((el,j)=>el.setAttribute('aria-pressed',j===i));
 let [_,en,h,a,b,t]=topics[i];$('lesson').innerHTML='<div class="mono">'+en+'</div><h3>'+h+'</h3><p>'+a+'</p><p>'+b+'</p><button class="bare" data-video="'+t+'"><i>'+icon('play')+'</i>'+clock(t)+' Replay</button>';
 let wrap=$('lessonPic');wrap.innerHTML='<svg viewBox="0 0 380 168" role="img" aria-label="'+h+'"></svg><div></div>';
 let svg=wrap.firstChild,controls=wrap.lastChild;let line=(x,y,X,Y,col='#0785b0')=>'<path d="M'+x+' '+y+'L'+X+' '+Y+'" stroke="'+col+'" stroke-width="4" stroke-linecap="round"/>',dot=(x,y,r=6,color='#163b46')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+color+'"/>';
 if(i===0){controls.innerHTML='<label class="row" style="justify-content:center">Points <input type="range" min="1" max="12" value="12" id="points"><b id="npoints"></b></label>';
 let paint=()=>{let n=+$('points').value;$('npoints').textContent=n;let s=svgText(190,36,n+(n===1?' point':' points'), '#12655a');for(let j=0;j<n;j++){let x=190+(j-(n-1)/2)*29;if(j>0)s+=line(x-29,83,x,83)}for(let j=0;j<n;j++)s+=dot(190+(j-(n-1)/2)*29,83);svg.innerHTML=s+svgText(190,141,n+' − 1 = '+(n-1)+(n===2?' edge':' edges'),'#007b9d',22)};$('points').oninput=paint;paint()}
 if(i===1){svg.innerHTML=line(56,125,209,125)+line(209,125,209,21,'#579a30')+dot(56,125)+dot(209,21)+dot(209,125,13,'#da891a')+dot(209,125,5,'white')+svgText(121,101,'M1')+svgText(242,57,'M2')+svgText(277,131,'Via');controls.innerHTML='<a href="#space">Separate the layers</a>'}
 if(i===2){svg.innerHTML=svgText(190,36,'M1 (12 − 1) × 8 = 88','#077599',21)+svgText(190,82,'M2 12 × (8 − 1) = 84','#42792e',21)+line(52,106,327,106,'#b2ccc7')+svgText(190,144,'88 + 84 = 172','#0d544e',27);controls.textContent='Full grid · excluding vias'}
 if(i===3){let block=true;let paint=()=>{svg.innerHTML=line(105,80,190,80)+line(190,15,190,145,'#52882d')+(block?'<rect x="245" y="49" width="62" height="62" fill="#ffbcaa"/>'+svgText(276,90,'×','#862e22',30):line(190,80,275,80)+dot(275,80))+dot(105,80)+dot(190,15)+dot(190,145)+dot(190,80,10,'#d38400')+svgText(132,129,'(4, 2)');controls.innerHTML='<button>'+ (block?'Unblock':'Block')+'</button> '+(block?3:4)+' neighbors';controls.firstChild.onclick=()=>{block=!block;paint()}};paint()}
 if(i===4){let n=1;function paint(){svg.innerHTML=svgText(190,37,'Usage 2 · Capacity '+n)+'<rect x="60" y="65" width="125" height="25" rx="5" fill="#007c98"/><rect x="195" y="65" width="125" height="25" rx="5" fill="'+(n===1?'#df7563':'#007c98')+'"/>'+svgText(190,135,'Overflow = '+(2-n));controls.innerHTML='<button>Set capacity to '+(3-n)+'</button>';controls.firstChild.onclick=()=>{n=3-n;paint()}}paint()}
}
all('#topics button').forEach((el,i)=>el.onclick=()=>concept(i));
$('paths').innerHTML=[['cube','Layers','Follow a via in 3D.'],['move','Node Workshop','Edit pins and run A*.'],['code','Python Lab','Write and test Python functions.'],['quiz','Quiz','Check your understanding in ten questions.']].map(([ic,n,d],j)=>'<a href="#'+views[j+1]+'"><i>'+icon(ic)+'</i><h3>'+n+'</h3><p>'+d+'</p></a>').join('');
all('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i));concept(0);progress();

