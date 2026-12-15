"use strict";
const programs=[
 {name:'Count edges',file:'count.py',desc:'Count edges by layer',q:'Given positive integers nx and ny, return [horizontal edges, vertical edges] on the full grid. Exclude vias.',hint:'A row has nx − 1 edges. Check the 1 × 1 case.',code:`def counts(nx, ny):
    horizontal = nx * ny  # edit this line
    vertical = 0          # edit this line
    return [horizontal, vertical]

print(counts(12, 8))`,answer:`def counts(nx, ny):
    return [(nx - 1) * ny, nx * (ny - 1)]

print(counts(12, 8))`,tests:[['counts(12, 8)',[88,84]],['counts(1, 1)',[0,0]],['counts(1, 5)',[0,4]],['counts(6, 1)',[5,0]],['counts(3, 7)',[14,18]]]},
 {name:'Neighbors',file:'neighbors.py',desc:'Count reachable neighbors',q:'Check all four directions on a 12 × 8 grid. The list blocks contains blocked coordinates. Return 0 for a blocked starting point.',hint:'Check the start first. Keep points within 0 ≤ x < 12 and 0 ≤ y < 8, then exclude blockages.',code:`def neighbors(x, y, blocks):
    count = 0
    for dx, dy in [(1,0), (-1,0), (0,1), (0,-1)]:
        p = [x + dx, y + dy]
        # check bounds and blockages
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
 {name:'Overflow',file:'overflow.py',desc:'Sum the overflow',q:'The list usage holds the demand on each edge. All edges have capacity cap. Return total overflow.',hint:'Spare capacity on one edge cannot offset overflow elsewhere. Add max(0, usage − capacity) for each edge.',code:`def overflow(usage, cap):
    total = 0
    for u in usage:
        total += u - cap  # edit this line
    return total

print(overflow([2, 0, 3], 1))`,answer:`def overflow(usage, cap):
    return sum([max(0, u - cap) for u in usage])

print(overflow([2, 0, 3], 1))`,tests:[['overflow([2,0,3],1)',3],['overflow([0,0],2)',0],['overflow([],1)',0],['overflow([4,3,1],2)',3],['overflow([2],2)',0]]},
 {name:'Sandbox',file:'my_grid.py',desc:'Explore your own grid',q:'The dictionary grid contains width, height, nodes, nets, blocks and capacity. Edit your layout in the workshop and run again to load the changes.',hint:'Loop over grid["nodes"].items() to print node names and positions. The downloaded script includes your layout.',code:`print("Nodes:", grid["nodes"])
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
 $('helpPy').hidden=true;$('testResult').textContent='Run your code or press Ctrl / ⌘ + Enter.';$('execute').textContent=p.tests.length?'Run tests':'Run code';
}
function updateLines(){$('lineno').textContent=$('source').value.split('\n').map((s,i)=>i+1).join('\n');$('lineno').scrollTop=$('source').scrollTop}
$('source').oninput=()=>{updateLines();save('py'+piTask,$('source').value);$('testResult').textContent='Modified. Run again to update the results.'};
$('source').onscroll=()=>$('lineno').scrollTop=$('source').scrollTop;
$('source').onkeydown=e=>{let el=e.target;if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();el.setRangeText('    ',el.selectionStart,el.selectionEnd,'end');el.oninput()}
 if(e.key==='Enter'){e.preventDefault();if(e.ctrlKey||e.metaKey){if(!worker)$('execute').click();return}let line=el.value.slice(0,el.selectionStart).split('\n').at(-1);el.setRangeText('\n'+line.match(/^ */)[0]+(line.trimEnd().endsWith(':')?'    ':''),el.selectionStart,el.selectionEnd,'end');el.oninput()}};
$('restorePy').onclick=()=>{let p=programs[piTask];if($('source').value!==p.code&&!confirm('Replace your edits with the starter code for this challenge?'))return;$('source').value=p.code;$('source').oninput()};
$('savePy').onclick=()=>{let p=programs[piTask];download(p.file,(piTask===3?'grid = '+JSON.stringify(grid)+'\n\n':'')+$('source').value)};
$('answerPy').onclick=()=>{let el=$('helpPy');el.hidden=false;el.innerHTML='<b>Solution</b><pre></pre>';el.lastChild.textContent=programs[piTask].answer};
$('hintPy').onclick=()=>{let el=$('helpPy');el.hidden=false;el.textContent=programs[piTask].hint};
function sandbox(){
 self.onmessage=async({data:d})=>{
 let out='',values=[],err='';
 Sk.configure({output:s=>{if(out.length>12000)throw Error('Output limit exceeded');out+=s},__future__:Sk.python3,execLimit:2000,read:name=>{if(Sk.builtinFiles.files[name]!=null)return Sk.builtinFiles.files[name];throw Error('Only built-in functions are supported.')}});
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
 let p=programs[piTask],res=$('testResult');res.textContent='Running…';$('source').readOnly=true;$('execute').disabled=true;$('restorePy').disabled=true;
 try{
 let url=URL.createObjectURL(new Blob([PY_ENGINE,'\n;('+sandbox.toString()+')();'],{type:'application/javascript'}));worker=new Worker(url);URL.revokeObjectURL(url);
 watchdog=setTimeout(()=>finishRun('Timed out. Check the stopping condition in your loop.'),3000);
 worker.onerror=e=>{finishRun('Run failed. '+(e.message||'Reload the page.'))};
 worker.onmessage=({data:r})=>{
 finishRun();res.innerHTML='';if(r.out){let box=document.createElement('pre');box.textContent=r.out;res.append(box)}
 if(r.err){let p=document.createElement('div');p.className='fail';p.textContent=r.err;res.append(p);return}
 if(!p.tests.length){res.append('Finished.');return}
 let count=0;p.tests.forEach(([expr,val],i)=>{let ok=JSON.stringify(val)===JSON.stringify(r.values[i]);count+=+ok;
 let item=document.createElement('div');item.className=ok?'pass':'fail';item.textContent=(ok?'✓ ':'× ')+expr+(ok?'':'  expected '+JSON.stringify(val)+'  got '+JSON.stringify(r.values[i]));res.append(item)});
 let h=document.createElement('b');h.textContent='Passed '+count+' / '+p.tests.length+' tests';res.prepend(h);
 if(count===p.tests.length&&!pyDone.includes(piTask)){pyDone.push(piTask);save('pyDone',pyDone);all('#programTabs button')[piTask].textContent+=' ✓';done('python')}
 };
 worker.postMessage({code:$('source').value,free:piTask===3,calls:p.tests.map(test=>test[0]),grid})
 }catch(e){finishRun('Could not start Python. '+e.message)}
};
renderProgram(0);
const questions=[
 ['Which direction does M1 follow in this model?',['Along the y-axis','Along the x-axis','Diagonally','Any direction'],1,'M1 is horizontal. The x coordinate changes while y stays fixed.',32.22,'space'],
 ['How many vias do you use from (1, 1) to (4, 1) on M1, then to (4, 5) on M2?',['0','2','1','7'],2,'The only layer change is at (4, 1). Seven counts the track edges, not the vias.',40.47,'space'],
 ['How many horizontal M1 edges are in the full 12 × 8 grid?',['96','84','77','88'],3,'Each row of 12 points has 11 gaps. That gives 11 × 8 = 88 edges across 96 points.',61.46,'python'],
 ['How many track edges are on both layers of that full grid, excluding vias?',['172','192','176','168'],0,'M1 has 88 edges and M2 has 12 × 7 = 84. Together they give 172.',86.48,'python'],
 ['How many distinct track keys represent a trip along one M1 edge and back?',['2','1','0','It depends on the capacity'],1,'The left endpoint always comes first in the canonical key. Both directions use the same key.',95.11,'python'],
 ['How many free neighbors does (4, 2) have with the original 2 × 2 blockage?',['1','4','3','2'],2,'(5, 2) is blocked. Left, up and down are available. Ignore via costs for this count.',104.12,'nodes'],
 ['At the top right (11, 7), how many new edges does right-and-up enumeration add?',['0','1','2','4'],0,'Both candidates are out of bounds. The edges from the left and below have already been added.',154.27,'python'],
 ['Two nets each use an edge with capacity 1. What is its overflow?',['0','2','3','1'],3,'Usage is 2. Overflow is max(0, 2 − 1) = 1.',130.05,'nodes'],
 ['Three edges have usage 3, 0 and 2. Each has capacity 2. What is the total overflow?',['0','1','2','5'],1,'The individual overflows are 1, 0 and 0. Spare capacity on an idle edge cannot cancel overflow elsewhere.',135.69,'python'],
 ['On a grid with 1 column and 6 rows, how many horizontal and vertical edges are there?',['1 and 6','5 and 0','0 and 5','0 and 6'],2,'There are no horizontal neighbors. Six points have five vertical gaps.',158.15,'python']
];
let answers=read('answers',{}),sel=-1,qi=0,queue=questions.map((x,i)=>i);
function quiz(i){
 qi=i;let [q,opts,ans,exp,tm,page]=questions[i],sent=i in answers;
 sel=sent?answers[i]:-1;let idx=queue.indexOf(i),right=Object.keys(answers).filter(j=>answers[j]===questions[j][2]).length,total=Object.keys(answers).length,wrong=total-right;
 $('question').innerHTML='<div class="eyebrow">QUESTION '+(i+1)+' / 10</div><h2>'+q+'</h2>'+
 opts.map((o,j)=>'<button class="ans '+(sent?(j===ans?'good':sel===j?'bad':''):'')+'" aria-pressed="'+(sel===j)+'" aria-disabled="'+sent+'"><b>'+('ABCD'[j])+'</b>'+o+'</button>').join('')+
 (sent?'<div class="feedback" role="status"><b>'+(sel===ans?'Correct. ':'Answer '+('ABCD'[ans])+'. ')+'</b>'+exp+'</div>':'')+
 '<div class="row">'+(sent?'<button class="bare" data-video="'+tm+'">Review '+clock(tm)+'</button><a class="button" href="#'+page+'">Practice</a><button id="qnext" class="main push">'+(idx===queue.length-1?'Results':'Next')+'</button>':'<button class="main push" id="submit" disabled>Check answer</button>')+'</div>';
 if(!sent){all('.ans').forEach((el,j)=>el.onclick=()=>{sel=j;all('.ans').forEach(a=>a.setAttribute('aria-pressed',a===el));$('submit').disabled=false});$('submit').onclick=()=>{answers[i]=sel;save('answers',answers);quiz(i)}}
 else $('qnext').onclick=()=>{if(idx<queue.length-1)quiz(queue[idx+1]);else if(total<questions.length){queue=questions.map((x,i)=>i);quiz(queue.find(j=>!(j in answers)))}else{queue=questions.map((x,i)=>i);dialog('Your score '+right+' / 10','<p>'+(wrong?'Review questions '+queue.filter(j=>answers[j]!==questions[j][2]).map(j=>j+1).join(', ')+'. Choose Retry missed to practice again.':'All correct. Try designing a new layout in the workshop.')+'</p>')}};
 $('qindex').innerHTML=questions.map((x,j)=>'<button class="'+(j===i?'activeQ ':'')+(j in answers?(answers[j]===x[2]?'okQ':'noQ'):'')+'" aria-label="Question '+(j+1)+'">'+(j+1)+'</button>').join('');
 all('#qindex button').forEach((el,j)=>el.onclick=()=>{if(!queue.includes(j))queue=questions.map((x,i)=>i);quiz(j)});
 $('qsummary').textContent=''+total+' answered · '+right+' correct · '+wrong+' missed';$('retry').disabled=!wrong;
 if(total===10)done('quiz')
}
$('retry').onclick=()=>{queue=questions.map((x,j)=>j).filter(j=>j in answers&&answers[j]!==questions[j][2]);queue.forEach(j=>delete answers[j]);save('answers',answers);quiz(queue[0])};
$('quizReset').onclick=()=>{if(Object.keys(answers).length&&!confirm('Clear all answers and start again?'))return;answers={};save('answers',answers);queue=questions.map((x,j)=>j);quiz(0)};
quiz(Math.max(0,queue.findIndex(j=>!(j in answers))));showView();

