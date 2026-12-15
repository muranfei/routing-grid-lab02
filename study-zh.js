"use strict";
const programs=[
 {name:'轨道计数',file:'count.py',desc:'返回每层的边数',q:'输入正整数 nx、ny，返回列表 [M1 水平边数, M2 垂直边数]。只算完整底图，不含过孔。',hint:'一行有 nx − 1 条边。不要忘记 1 × 1 网格。',code:`def counts(nx, ny):
    horizontal = nx * ny  # 修改这里
    vertical = 0          # 修改这里
    return [horizontal, vertical]

print(counts(12, 8))`,answer:`def counts(nx, ny):
    return [(nx - 1) * ny, nx * (ny - 1)]

print(counts(12, 8))`,tests:[['counts(12, 8)',[88,84]],['counts(1, 1)',[0,0]],['counts(1, 5)',[0,4]],['counts(6, 1)',[5,0]],['counts(3, 7)',[14,18]]]},
 {name:'可达邻点',file:'neighbors.py',desc:'数出可达的邻点',q:'在 12 × 8 网格上检查四个正交方向。blocks 是禁布坐标列表，起点被挡时返回 0。',hint:'先判断起点，随后用 0 <= x < 12 和 0 <= y < 8 检查候选点，再排除障碍。',code:`def neighbors(x, y, blocks):
    count = 0
    for dx, dy in [(1,0), (-1,0), (0,1), (0,-1)]:
        p = [x + dx, y + dy]
        # 补充边界和障碍检查
        count += 1
    return count

print(neighbors(4, 2, [[5, 2]]))`,answer:`def neighbors(x, y, blocks):
    if [x, y] in blocks:
        return 0
    count = 0
    for dx, dy in [(1,0), (-1,0), (0,1), (0,-1)]:
        a, b = x + dx, y + dy
        if 0 <= a < 12 and 0 <= b < 8:
            if [a, b] not in blocks:
                count += 1
    return count

print(neighbors(4, 2, [[5, 2]]))`,tests:[['neighbors(4,2,[[5,2]])',3],['neighbors(0,0,[])',2],['neighbors(11,7,[[11,6]])',1],['neighbors(5,2,[[5,2]])',0],['neighbors(6,4,[])',4]]},
 {name:'总溢出',file:'overflow.py',desc:'计算所有边的溢出之和',q:'usage 列表包含各条边的使用量。每条边的容量都是 cap，请返回总溢出量。',hint:'一条边的剩余容量不能抵消另一条边的溢出。逐条求 max(0, 使用量 − 容量)。',code:`def overflow(usage, cap):
    total = 0
    for u in usage:
        total += u - cap  # 修改这里
    return total

print(overflow([2, 0, 3], 1))`,answer:`def overflow(usage, cap):
    return sum([max(0, u - cap) for u in usage])

print(overflow([2, 0, 3], 1))`,tests:[['overflow([2,0,3],1)',3],['overflow([0,0],2)',0],['overflow([],1)',0],['overflow([4,3,1],2)',3],['overflow([2],2)',0]]},
 {name:'自由练习',file:'my_grid.py',desc:'读取节点工坊的当前布局',q:'全局字典 grid 含 width、height、nodes、nets、blocks 和 capacity。返回工坊修改布局后，重新运行即可读取新数据。',hint:'可以遍历 grid["nodes"].items() 输出每个节点的名字与坐标。下载脚本包含当前布局。',code:`print("Nodes:", grid["nodes"])
print("Nets:", grid["nets"])
print("Capacity:", grid["capacity"])

free = grid["width"] * grid["height"]
free -= len(grid["blocks"])
print("Free points:", free)`,answer:`for name, point in grid["nodes"].items():
    print(name, point)
print("Free:", 96 - len(grid["blocks"]))`,tests:[]}
];
let piTask=0,worker=null,watchdog,pyDone=read('pyDone',[]);
function renderProgram(i){
 piTask=i;let p=programs[i];$('programTabs').innerHTML=programs.map((s,j)=>'<button aria-pressed="'+(j===i)+'">'+s.name+(pyDone.includes(j)?' ✓':'')+'</button>').join('');
 all('#programTabs button').forEach((el,j)=>el.onclick=()=>{if(!worker)renderProgram(j)});
 $('filename').textContent=p.file;$('source').value=read('py'+i,p.code);updateLines();$('source').scrollTop=0;$('source').scrollLeft=0;
 $('problem').innerHTML='<h3>'+p.desc+'</h3><p>'+p.q+'</p>'+(p.tests.length?'<p><code>'+p.tests[0][0]+' = '+JSON.stringify(p.tests[0][1])+'</code></p>':'');
 $('helpPy').hidden=true;$('testResult').textContent='点击运行或按 Ctrl / ⌘ + Enter。';$('execute').textContent=p.tests.length?'运行并测试':'运行代码';
}
function updateLines(){$('lineno').textContent=$('source').value.split('\n').map((s,i)=>i+1).join('\n');$('lineno').scrollTop=$('source').scrollTop}
$('source').oninput=()=>{updateLines();save('py'+piTask,$('source').value);$('testResult').textContent='已修改，请重新运行。'};
$('source').onscroll=()=>$('lineno').scrollTop=$('source').scrollTop;
$('source').onkeydown=e=>{let el=e.target;if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();el.setRangeText('    ',el.selectionStart,el.selectionEnd,'end');el.oninput()}
 if(e.key==='Enter'){e.preventDefault();if(e.ctrlKey||e.metaKey){if(!worker)$('execute').click();return}let line=el.value.slice(0,el.selectionStart).split('\n').at(-1);el.setRangeText('\n'+line.match(/^ */)[0]+(line.trimEnd().endsWith(':')?'    ':''),el.selectionStart,el.selectionEnd,'end');el.oninput()}};
$('restorePy').onclick=()=>{let p=programs[piTask];if($('source').value!==p.code&&!confirm('恢复本题的初始代码？当前修改会被替换。'))return;$('source').value=p.code;$('source').oninput()};
$('savePy').onclick=()=>{let p=programs[piTask];download(p.file,(piTask===3?'grid = '+JSON.stringify(grid)+'\n\n':'')+$('source').value)};
$('answerPy').onclick=()=>{let el=$('helpPy');el.hidden=false;el.innerHTML='<b>参考解法</b><pre></pre>';el.lastChild.textContent=programs[piTask].answer};
$('hintPy').onclick=()=>{let el=$('helpPy');el.hidden=false;el.textContent=programs[piTask].hint};
function sandbox(){
 self.onmessage=async({data:d})=>{
 let out='',values=[],err='';
 Sk.configure({output:s=>{if(out.length>12000)throw Error('输出过长');out+=s},__future__:Sk.python3,execLimit:2000,read:name=>{if(Sk.builtinFiles.files[name]!=null)return Sk.builtinFiles.files[name];throw Error('练习环境仅支持内置函数。')}});
 try{let pre=d.free?'grid = '+JSON.stringify(d.grid)+'\n':'';
 let body=pre+d.code+'\n\n'+d.calls.map((x,i)=>'lab_result_'+i+' = '+x).join('\n');
 let mod=await Sk.misceval.asyncToPromise(()=>Sk.importMainWithBody('<stdin>',false,body,true));
 for(let i=0;i<d.calls.length;i++){let val=mod.$d['lab_result_'+i];values.push(Sk.ffi.remapToJs(val))}
 }catch(e){err=String(e)}
 self.postMessage({out,values,err})
 }
}
function finishRun(msg){clearTimeout(watchdog);if(worker)worker.terminate();worker=null;$('source').readOnly=false;$('execute').disabled=false;$('restorePy').disabled=false;
 if(msg)$('testResult').textContent=msg}
$('execute').onclick=()=>{
 let p=programs[piTask],res=$('testResult');res.textContent='正在运行…';$('source').readOnly=true;$('execute').disabled=true;$('restorePy').disabled=true;
 try{
 let url=URL.createObjectURL(new Blob([PY_ENGINE,'\n;('+sandbox.toString()+')();'],{type:'application/javascript'}));worker=new Worker(url);URL.revokeObjectURL(url);
 watchdog=setTimeout(()=>finishRun('运行超时，已停止。检查循环是否有退出条件。'),3000);
 worker.onerror=e=>{finishRun('运行失败。'+(e.message||'请重新载入页面。'))};
 worker.onmessage=({data:r})=>{
 finishRun();res.innerHTML='';if(r.out){let box=document.createElement('pre');box.textContent=r.out;res.append(box)}
 if(r.err){let p=document.createElement('div');p.className='fail';p.textContent=r.err;res.append(p);return}
 if(!p.tests.length){res.append('运行完成。');return}
 let count=0;p.tests.forEach(([expr,val],i)=>{let ok=JSON.stringify(val)===JSON.stringify(r.values[i]);count+=+ok;
 let item=document.createElement('div');item.className=ok?'pass':'fail';item.textContent=(ok?'✓ ':'× ')+expr+(ok?'':'　预期 '+JSON.stringify(val)+'，得到 '+JSON.stringify(r.values[i]));res.append(item)});
 let h=document.createElement('b');h.textContent='通过 '+count+' / '+p.tests.length+' 组测试';res.prepend(h);
 if(count===p.tests.length&&!pyDone.includes(piTask)){pyDone.push(piTask);save('pyDone',pyDone);all('#programTabs button')[piTask].textContent+=' ✓';done('python')}
 };
 worker.postMessage({code:$('source').value,free:piTask===3,calls:p.tests.map(test=>test[0]),grid})
 }catch(e){finishRun('无法启动本地运行器。'+e.message)}
};
renderProgram(0);
const questions=[
 ['在本课的双层模型中，M1 允许沿哪个方向走？',['只沿 y 轴','只沿 x 轴','沿对角线','任意方向'],1,'M1 是水平层，移动改变 x，y 保持不变。',32.22,'space'],
 ['从 (1, 1) 沿 M1 到 (4, 1)，再沿 M2 到 (4, 5)，中途经过几个过孔？',['0 个','2 个','1 个','7 个'],2,'转向时只切换一次金属层，过孔位于 (4, 1)。7 是经过的轨道边数。',40.47,'space'],
 ['完整的 12 × 8 网格有多少条 M1 水平边？',['96','84','77','88'],3,'每行 12 个点之间有 11 段。11 × 8 = 88。96 是平面格点数。',61.46,'python'],
 ['同一张完整网格中，两层的轨道边总数是多少？不计过孔。',['172','192','176','168'],0,'M1 有 88 条，M2 有 12 × 7 = 84 条，合计 172 条。',86.48,'python'],
 ['沿同一段 M1 边走过去再返回，应该记录几个不同的轨道键？',['2 个','1 个','0 个','由容量决定'],1,'规范化时总把左端点放在前面。两次使用仍对应同一个键。',95.11,'python'],
 ['开启课中 2 × 2 障碍后，(4, 2) 有几个自由邻点？',['1 个','4 个','3 个','2 个'],2,'(5, 2) 被挡，仍可以向左、上、下走。这里暂不考虑换层代价。',104.12,'nodes'],
 ['在网格右上角 (11, 7)，按向右、向上枚举的规则应新增几条边？',['0 条','1 条','2 条','4 条'],0,'x + 1 和 y + 1 都越界。来自左侧和下方的边已经被枚举过。',154.27,'python'],
 ['两个网络在同一条容量为 1 的轨道边上各占用一次。这条边的溢出量是多少？',['0','2','3','1'],3,'使用量是 2，故溢出量为 max(0, 2 − 1) = 1。',130.05,'nodes'],
 ['三条边的使用量分别是 3、0、2，每条容量是 2。总溢出量是多少？',['0','1','2','5'],1,'逐条计算得到 1、0、0。空闲边的资源无法抵消其他边的溢出。',135.69,'python'],
 ['如果把网格缩为 1 列 6 行，完整底图有多少条水平边、垂直边？',['1 条、6 条','5 条、0 条','0 条、5 条','0 条、6 条'],2,'只有一列，水平方向没有相邻点。6 个点之间有 5 个纵向间隔。',158.15,'python']
];
let answers=read('answers',{}),sel=-1,qi=0,queue=questions.map((x,i)=>i);
function quiz(i){
 qi=i;let [q,opts,ans,exp,tm,page]=questions[i],sent=i in answers;
 sel=sent?answers[i]:-1;let idx=queue.indexOf(i),right=Object.keys(answers).filter(j=>answers[j]===questions[j][2]).length,total=Object.keys(answers).length,wrong=total-right;
 $('question').innerHTML='<div class="eyebrow">单选题　'+(i+1)+' / 10</div><h2>'+q+'</h2>'+
 opts.map((o,j)=>'<button class="ans '+(sent?(j===ans?'good':sel===j?'bad':''):'')+'" aria-pressed="'+(sel===j)+'" aria-disabled="'+sent+'"><b>'+('ABCD'[j])+'</b>'+o+'</button>').join('')+
 (sent?'<div class="feedback" role="status"><b>'+(sel===ans?'回答正确。':'正确答案是 '+('ABCD'[ans])+'。')+'</b>'+exp+'</div>':'')+
 '<div class="row">'+(sent?'<button class="bare" data-video="'+tm+'">回看 '+clock(tm)+'</button><a class="button" href="#'+page+'">做实验</a><button id="qnext" class="main push">'+(idx===queue.length-1?'查看结果':'下一题')+'</button>':'<button class="main push" id="submit" disabled>提交答案</button>')+'</div>';
 if(!sent){all('.ans').forEach((el,j)=>el.onclick=()=>{sel=j;all('.ans').forEach(a=>a.setAttribute('aria-pressed',a===el));$('submit').disabled=false});$('submit').onclick=()=>{answers[i]=sel;save('answers',answers);quiz(i)}}
 else $('qnext').onclick=()=>{if(idx<queue.length-1)quiz(queue[idx+1]);else if(total<questions.length){queue=questions.map((x,i)=>i);quiz(queue.find(j=>!(j in answers)))}else{queue=questions.map((x,i)=>i);dialog('本次成绩　'+right+' / 10','<p>'+(wrong?'错题为第 '+queue.filter(j=>answers[j]!==questions[j][2]).map(j=>j+1).join('、')+' 题。关闭后可选择“重练错题”。':'全部答对。可以在节点工坊中给自己设计一个新布局。')+'</p>')}};
 $('qindex').innerHTML=questions.map((x,j)=>'<button class="'+(j===i?'activeQ ':'')+(j in answers?(answers[j]===x[2]?'okQ':'noQ'):'')+'" aria-label="第 '+(j+1)+' 题">'+(j+1)+'</button>').join('');
 all('#qindex button').forEach((el,j)=>el.onclick=()=>{if(!queue.includes(j))queue=questions.map((x,i)=>i);quiz(j)});
 $('qsummary').textContent='已答 '+total+' 题　正确 '+right+' 题　错误 '+wrong+' 题';$('retry').disabled=!wrong;
 if(total===10)done('quiz')
}
$('retry').onclick=()=>{queue=questions.map((x,j)=>j).filter(j=>j in answers&&answers[j]!==questions[j][2]);queue.forEach(j=>delete answers[j]);save('answers',answers);quiz(queue[0])};
$('quizReset').onclick=()=>{if(Object.keys(answers).length&&!confirm('清空本轮答案并重新练习？'))return;answers={};save('answers',answers);queue=questions.map((x,j)=>j);quiz(0)};
quiz(Math.max(0,queue.findIndex(j=>!(j in answers))));showView();

