const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs'),{spawn}=require('child_process'),{once}=require('events');
process.chdir(__dirname);
const {ff,cues:Q,duration}=require('./time.json'),P=Math.PI,W=1920,H=1080,cv=createCanvas(W,H);
let c=cv.getContext('2d'),t=0,I=0,u=0,before,after;
const B='#62d6ff',G='#b6eb85',Y='#ffcb6f',R='#ff8879',T='#f1f5f4',K='#071722',M='#a7bec6',ink='#18353d',pb='#006e99',pg='#357334',paper='#fbf6e7';
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>(x=clamp(x),x*x*x*(10-15*x+6*x*x)),mix=(a,b,r)=>a+(b-a)*r,S=(s,e)=>ease((t-s)/(e-s)),A=(i,f=0)=>Q[i].t+f*(Q[i].next-Q[i].t),D=(i,f=0,g=.8)=>S(A(i,f),A(i,g)),win=(a,b,l=.5)=>S(a,a+l)*(1-S(b-l,b));
function alpha(a,fn){if(a<=.0001)return;c.save();c.globalAlpha*=Math.min(a,1);fn();c.restore()}
function text(s,x,y,size,col=T,w=600,align='left',font='Arial',max=1200){c.fillStyle=col;c.font=w+' '+size+'px "'+font+'","Microsoft YaHei"';c.textBaseline='middle';c.textAlign=align;c.fillText(String(s),x,y,max)}
function mono(s,x,y,z,col,align='left',mx=1100){text(s,x,y,z,col,600,align,'Consolas',mx)}
function rect(x,y,w,h,col,r=0){c.fillStyle=col;if(!r)c.fillRect(x,y,w,h);else{c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}}
function dot(x,y,r,col,edge,z=1){if(r<.05)return;c.beginPath();c.arc(x,y,r,0,2*P);c.fillStyle=col;c.fill();if(edge){c.strokeStyle=edge;c.lineWidth=z;c.stroke()}}
function line(x,y,X,L,col,z=1){c.strokeStyle=col;c.lineWidth=z;c.beginPath();c.moveTo(x,y);c.lineTo(X,L);c.stroke()}
function ln(p,q,col,z){line(...p,...q,col,z)}
function poly(pts,col,edge,z=1){c.beginPath();for(let p of pts)c.lineTo(...p);c.closePath();c.fillStyle=col;c.fill();if(edge){c.lineWidth=z;c.strokeStyle=edge;c.stroke()}}
function halo(x,y,r,col){if(r<.1)return;let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');rect(x-r,y-r,r*2,r*2,g)}
function pulse(x,y,tm,col=Y,r=38){let f=(t-tm)/.92;if(f>0&&f<1)alpha(1-f,()=>dot(x,y,8+r*(1-(1-f)**2),'#00000000',col,2.4-1.3*f))}
function blend(a,b,f){return a.map((x,i)=>mix(x,b[i],f))}
function path(p,q,f,col,z=7,lit=true){
 if(f<.0001)return;let end=blend(p,q,f);ln(p,end,col+'23',z+9);ln(p,end,col,z);
 if(lit&&f<1){halo(...end,35,col+'8b');dot(...end,5,'white')}}
function node(p,col,r=9){dot(...p,r,K,col,3.5);dot(...p,2.5,col)}
function pad(p,txt,col,w=117){rect(p[0]-w/2,p[1]-19,w,38,'#071923f5',7);mono(txt,...p,22,col,'center',w-6)}
function coords(x,y,scale=60){return [424+(x-5.5)*scale,300+(3.5-y)*scale]}
function deco(light){
let tmp=createCanvas(1280,720),old=c;c=tmp.getContext('2d');
rect(0,0,1280,720,light?paper:'#04121c');
if(!light){halo(326,200,667,'#104d5c88');halo(1091,578,448,'#11374966')}
for(let x=0;x<=1280;x+=30)line(x,0,x,610,light?'#8561280d':'#7ad7e309',1);
for(let y=0;y<=610;y+=30)line(0,y,1280,y,light?'#8561280d':'#7ad7e309',1);
for(let i=0;i<490;i++)dot((i*4493.71)%1280,(i*1729.39)%600,i%3*.42+.25,light?'#a3735311':'#a0dbe622');
c=old;return tmp}
let dark=deco(false),light=deco(true);
function rail(label,lines,items=[],color=B,offset=0){
let x=866,y=115+offset;rect(x,y-12,30,4,color);mono(label,x+46,y-10,20,color,'left',300);
lines.forEach((s,i)=>text(s,x,y+61+i*57,52,T,700,'left','Arial',362));
let base=y+lines.length*57+76;
items.forEach(([a,b,col],i)=>{let yy=base+74*i;line(x,yy-26,x+330,yy-26,'#a2c5d032');mono(a,x,yy+4,26,col||color,'left',152);text(b,x+335,yy+4,23,T,500,'right','Arial',182)})}
function chapter(k,fn){if(I===k)alpha(S(A(k)-.12,A(k)+.44)*(1-S(Q[k].next-.37,Q[k].next)),()=>{c.translate(0,11*(1-S(A(k)-.12,A(k)+.44)));fn()})}
function labels(){
 for(let i=0;i<12;i++)mono(i,coords(i,0)[0],550,18,M,'center');
 for(let j=0;j<8;j++)mono(j,56,coords(0,j)[1],18,M,'center')}
function pins(proj=coords,r=3.2,col='#b1d3da'){
 c.beginPath();for(let i=0;i<12;i++)for(let j=0;j<8;j++){let [x,y]=proj(i,j);c.moveTo(x+r,y);c.arc(x,y,r,0,2*P)}c.fillStyle=col;c.fill()}
function basegrid(f=1){alpha(f,()=>{for(let i=0;i<8;i++)ln(coords(0,i),coords(11,i),'#397a91',1.45);for(let j=0;j<12;j++)ln(coords(j,0),coords(j,7),'#4e7969',1.35);pins();labels()})}
function projection(k,yaw,scale,cx,cy,dx=0,dy=0,gap=184){
 const a=yaw*k,cs=Math.cos(a),sn=Math.sin(a),tilt=k*1.224,z=Math.sin(tilt)*gap,fo=Math.cos(tilt);
 return (x,y,h=0)=>{let X=x-5.5-dx,L=y-3.5-dy;return [cx+(X*cs+L*sn)*scale,cy+(X*sn-L*cs)*scale*fo+(.5-h)*z]}}
function plate(p,z,k,op=1,show=1){
 let top=z>0,co=top?G:B;
 let pts=[[-.32,-.32],[11.32,-.32],[11.32,7.32],[-.32,7.32]].map(q=>p(...q,z));
 let [a,b,r,s]=pts,drop=q=>[q[0],q[1]+7*k];
 alpha(k*op,()=>{
 poly([a,b,drop(b),drop(a)],top?'#426e5c':'#175778');poly([b,r,drop(r),drop(b)],top?'#264f45':'#184565');
 let fill=c.createLinearGradient(...s,...b);fill.addColorStop(0,top?'#487e683d':'#1f718480');fill.addColorStop(1,top?'#58967640':'#10324cb0');
 poly(pts,fill,top?'#acefb2ba':'#7ee5ffcb',1.5);
 ln(a,b,co+'bc',1.6);ln(b,r,co+'80',1.7);
 });
 alpha(op,()=>{
 for(let i=0;i<(top?12:8);i++){
 let f=clamp(show*1.22-.22*i/(top?11:7));if(!f)continue;
 let l=top?p(i,0,z):p(0,i,z),r=top?p(i,f*7,z):p(f*11,i,z);
 ln(l,r,top?'#9bdb997c':'#6bc5ea9e',1.65+k*.38)}
 if(!top||k>.01)alpha((top?k:1)*clamp(show*1.4),()=>pins((x,y)=>p(x,y,z),3.2-k*.68,top?'#c7ffc5b8':'#c9edffbd'))})
}
function via(p,f,k,flash=false){
 if(f<=.001)return;
 let [x,y]=p(4,1,0),h=y-p(4,1,f)[1],r=(14+3*k)*Math.min(1,f*4);
 function oval(Y0,rad,col,stroke){c.beginPath();c.ellipse(x,Y0,rad,rad*(1-k*.54),0,0,2*P);c.fillStyle=col;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=2.5;c.stroke()}}
 halo(x,y,40,Y+'4a');oval(y,r+2,'#5a401a',Y);
 if(h>1){let q=c.createLinearGradient(x-10,y,x+10,y);[[0,'#a86a1e'],[.22,'#f7b548'],[.47,'#fff2b9'],[.75,'#f1ad3f'],[1,'#a15a0d']].forEach(([a,b])=>q.addColorStop(a,b));rect(x-10,y-h,20,h,q);oval(y-h,10,'#fff4bf');}
 halo(x,y-h,flash?64:37,Y+'65');oval(y-h,r,'#322813',Y);oval(y-h,r*.48,Y)}
function titleCards(){
 const cards=[
 [0,4,()=>{rail('LAB 02',['Routing','grid graph'],[['M1','Horizontal',B],['Via','Connection',Y],['M2','Vertical',G]])}],
 [4,7,()=>{rail('GRID POINTS',['12 columns','8 rows'],[['12 × 8','96 points',B],['(x, y)','Coordinates',Y]])}],
 [7,9,()=>rail('METAL 1',['Move right'],[['Start','(1, 1)',T],['End','(4, 1)',B],['M1','3 edges',B]])],
 [9,10,()=>rail('AT THE BEND',['How do we','turn up?'],[['x = 4','y = 1',Y]],Y)],
 [10,11,()=>rail('VIA',['Same point,','new layer'],[['M1','(4, 1)',B],['M2','(4, 1)',G]],Y)],
 [11,12,()=>rail('METAL 2',['Move up'],[['Start','(4, 1)',T],['End','(4, 5)',G],['M2','4 edges',G]],G)],
 [12,14,()=>rail('ROUTE LENGTH',['7 edges','+ 1 via'],[['M1','3 edges',B],['M2','4 edges',G]],Y)]];
 for(let [a,b,fn] of cards){const v=win(a===0?0:A(a)-.2,A(b)-.15,.64);alpha(v,()=>{c.translate(16*(1-v),0);fn()})}}
function route(){
 let k=S(4.6,9.1)-S(15.58,20.3)+S(36.3,40.88)-S(49,53.2);
 let zoom=1-S(.4,4.65),focus=S(38.2,42.7)-S(45.4,49.8);
 let yaw=.45+.25*S(5,15.5)-.27*S(37,43)+.28*S(43.3,51);
 let p=projection(k,yaw,60-6*k+zoom*36+focus*12-12*Math.sin(k*P),424,300,-2.13*zoom-.72*focus,-.74*zoom-.55*focus,179+focus*34);
 let start=1-S(16.3,19.33),h=1-S(18.31,19.92)+D(7,.22,.90),v=1-S(16.3,17.79)+D(11,.19,.92),f=1-S(17.72,18.43)+D(10,.22,.80);
 let plane1=1-.58*win(A(11),A(12)+.3,.58),plane2=1-.68*win(A(7),A(9)+.8,.7);
 let dim=1-S(A(14)-.6,A(14)+1);
 c.save();c.beginPath();c.rect(0,0,840,596);c.clip();
 plate(p,0,k,plane1);plate(p,1,k,plane2);
 if(h>0){let s=p(1,1),m=p(4,1),n=p(4,1,1),e=p(4,5,1);
 path(s,m,h,B,9);alpha(clamp(h*10),()=>node(s,B,10));
 if(v>0){path(n,e,v,G,9);if(v>.98)node(e,G,10)}
 via(p,f,k,I===10);
 if(k>.48){alpha(clamp((k-.48)*2.6),()=>{let [xx,yy]=p(8.9,4,1),[xx2,yy2]=p(9.3,2,0);pad([xx+7,yy-35],'M2',G,65);pad([xx2-12,yy2+27],'M1',B,65)})}
 if(t<4.7){let ft=S(.2,3.82),q=ft<.5?blend(s,m,ft*2):blend(n,e,(ft-.5)*2);halo(...q,36,'#f8fdff99');dot(...q,6,'white')}
 if(t>40&&t<45){let q=p(4,1,f);pulse(...q,A(10,.81),Y,55)}
 alpha(win(A(9)-.6,A(11),.68),()=>{let [xx,yy]=p(4,1,f);line(xx+19,yy,xx+81,yy,Y,1.6);pad([xx+132,yy],'(4, 1)',Y,114)})
 alpha(win(A(12,.63),A(14)-.27,.55),()=>{pad([s[0]+4,s[1]-35],'(1, 1)',B);pad([e[0]+72,e[1]],'(4, 5)',G);pad([m[0]+69,m[1]+32],'Via',Y,79)})
 }
 c.restore();
 alpha(win(19.6,36.95,.83)+win(52.3,56.7,.65),labels);
 if(I===5||I===6){
 let fx=D(5,.03,.44),fy=D(5,.44,.9);
 alpha(win(A(5),A(6)+.28,.43),()=>{
 for(let i=0;i<12;i++)alpha(clamp(12*fx-i),()=>{let x=coords(i,0)[0];line(x,90,x,510,B+'86',3);dot(x,510,5,B)});
 for(let i=0;i<8;i++)alpha(clamp(8*fy-i),()=>{let y=coords(0,i)[1];line(94,y,754,y,G+'aa',3);dot(94,y,5,G)})})
 }
 alpha(win(A(6),A(7)+.95,.69),()=>{let [x,y]=p(1,1);line(x,y,x,534,B,3);line(72,y,x,y,G,3);node([x,y],Y,11);pad([x+44,y-37],'(1, 1)',Y)});
 titleCards();
}

// Dimensional drafting table. Camera and the two plates share one coordinate frame.
function tracer(p,v=1,col=Y,size=6){
 alpha(v,()=>{halo(...p,size*4.5,col+'99');dot(...p,size+2,col,'#f8fbda',1);dot(p[0]-size*.2,p[1]-size*.24,size*.48,'white')})}
function sheet(){
 let open=S(56,57.45),close=S(93.74,95.16),show=open*(1-close);
 if(t<57.52)alpha(1-open,route);
 alpha(show,()=>c.drawImage(light,0,0,1280,720));
 let X=S(61.78,63.45)-S(74.05,77.05),V=S(78.75,81.1)-S(86.37,89.18),
     burst=S(89.53,91.24)-S(92.74,94.75),rise=S(57.4,59.52)-S(60.58,62.08),
     k=burst+rise*.95,sc=60-8*k-11*Math.sin(P*k),proj=projection(k,.45+.19*S(89.5,93.52),sc,424,301,0,0,155),
     cn=S(66,70),vn=S(82.9,85.52);
 function plateOutline(z,h,op=1){
  let arr=[[-.4,-.36],[11.4,-.36],[11.4,7.36],[-.4,7.36]].map(q=>proj(...q,z)),[a,b,r,s]=arr,down=p=>[p[0],p[1]+6*k];
  alpha(k*op,()=>{poly([a,b,down(b),down(a)],z?'#59904f':'#5085a0');poly([b,r,down(r),down(b)],z?'#507a46':'#246185');
  poly(arr,z?'#e0efd7da':'#cbe4edfa',h,1.7);ln(a,b,h,2.2);ln(b,r,h,1.8)})}
 alpha(show,()=>{
 let hx=1-S(78.6,80.41)+S(89,90.38),vy=S(82.63,83.54);
 let rot=S(74.07,75.63)-S(75.81,77.53),rot2=S(86.27,87.2)-S(87.66,89.41);
 let gx=1-X,gy=1-V;
 function fold(i,j,layer){
  let pt=proj(i,j,layer);
  if(k>.001&&X<.0001&&V<.0001)return pt;
  let u=i-5.5,v=j-3.5;
  let z1= gx===1?1:gx===0?0:clamp(gx*1.5-(t<70?Math.abs(j-3):4-Math.abs(j-3))*.115);
  let z2= gy===1?1:gy===0?0:clamp(gy*1.5-(t<84?Math.abs(i-5):6-Math.abs(i-5))*.079);
  // Row and column strips separate with staggered depth and settle in the same grid.
  let rx=60*u*z2,ry=-60*v*z1;
  return [424+rx+rot*ry*.26+rot2*ry*.14,301+ry+rot*rx*.115-rot2*rx*.123];
 }
 let filledH=S(74.26,76.88),filledV=S(86.37,89.05);
 for(let z=0;z<=1;z++){
 let n=z?12:8,m=z?8:12,co=z?pg:pb;
 let vis=z?(1-X)*(1-.77*win(74.05,78.55,.35)):(1-V)*hx;
 alpha(vis,()=>{
 plateOutline(z,co);
 for(let l=0;l<n;l++){
 let progress=z?clamp(filledV*1.4-.034*(11-l)):clamp(filledH*1.43-.056*(7-l));
 let original=l===(z?5:3),f=original?(z?vn:cn):progress;
 let opacity=original?1:1-(z?V:X);
 if(!original&&t>(z?85.5:74))opacity=Math.max(opacity,progress);
 let pos=i=>z?fold(l,i,z):fold(i,l,z);
 alpha(opacity,()=>{
 let a=pos(0),b=pos(m-1);
 if(!original&&opacity<.02)return;
 ln(a,b,z?'#9bb6a1':'#92b5c3',1.65);
 let lift=(z?rot2:rot);
 if(lift>.01){alpha(lift*.48,()=>{ln([a[0]+2,a[1]+6],[b[0]+2,b[1]+6],co,12);ln(a,b,co,13)});ln(a,b,paper,9)}
 if(f>.001)ln(a,blend(a,b,f),co,4.5+(z?V:X)*1.4);
 for(let h=0;h<m;h++){
 let q=pos(h);
 if(!z||k>.001||V>.01||!hx||t>78.4){
 let rad=4.5+3*(z?V:X);
 dot(...q,rad,(k>.05?co:ink),paper,1.25)}
 }
 if(f>0&&f<1){let q=blend(a,b,f);tracer(q,1,Y,original?7.6:3.5)}
 })
 }
 if(k>.54){
 alpha(clamp((k-.54)/.4),()=>{
 let p=proj(9.6,2.7,z);
 rect(p[0]-61,p[1]-17,122,34,co,6);
 mono((z?'M2':'M1')+(burst>.2?(z?'  · 84':'  · 88'):''),...p,21,'white','center')
 })} })
 }
 function countMarks(vertical,n,f){
 let a=vertical?V:X;
 alpha(clamp((a-.959)*24.5),()=>{
 for(let i=0;i<n;i++){
 let pos=vertical?[374,511-60*i]:[94+60*i,249];
 alpha(clamp(n*(vertical?S(80.19,82.62):S(62.13,64.85))-i),()=>mono(i+1,...pos,20,ink,'center'));
 if(i>=n-1)continue;
 let g=clamp(f*(n-1)-i),l=vertical?[424,511-60*i]:[94+60*i,301],r=vertical?[424,l[1]-60]:[l[0]+60,301];
 let center=blend(l,r,.5);
 if(g>0)alpha(g,()=>{
 let p=vertical?[488,center[1]]:[center[0],367];
 let z=vertical?pg:pb;
 c.beginPath();c.moveTo(...l);
 if(vertical)c.quadraticCurveTo(center[0]+46,center[1],...r);else c.quadraticCurveTo(center[0],center[1]+47,...r);
 c.lineWidth=2.6;c.strokeStyle=z;c.stroke();
 mono(i+1,...p,23,z,'center')})}
 if(vertical){text('8 points',218,305,29,ink,700,'center');alpha(vn,()=>text('7 gaps',644,305,30,pg,700,'center'))}
 else{text('12 points',424,171,34,ink,700,'center');if(cn>0)text(Math.floor(11*cn+.00001)+' / 11 gaps',424,449,32,pb,700,'center')}
 })
 }
 countMarks(false,12,cn);countMarks(true,8,vn)
 });
 function rule(tag,top,bot,num,col,progress){
 mono(tag,848,114,22,col);text(top,848,195,43,ink,700,'left','Georgia',380);
 text(bot,848,267,44,ink,600,'left','Arial',377);line(848,319,1185,319,col,2.3);
 alpha(progress,()=>{let y=405+(1-progress)*15;text(num,846,y,65,col,700,'left','Arial',373)})}
 alpha(win(57.13,61.41,.57),()=>rule('BEFORE BLOCKAGES','How many','track edges?','12 × 8',pb,1));
 alpha(win(61.25,74.31,.5),()=>{
 mono('ONE ROW',851,133,22,pb);text('Count the',851,211,48,ink,700,'left','Georgia');text('gaps',851,270,50,pb,700,'left','Georgia');
 line(851,316,1145,316,'#eab949',6);alpha(S(69.75,70.81),()=>{text('12 − 1 = 11',851,388,48,ink,700);text('horizontal edges',851,449,28,pb,600)})});
 alpha(win(74.1,79.09,.56),()=>rule('M1    /    HORIZONTAL','11 per row','11 × 8','88 edges',pb,S(76.61,77.24)));
 alpha(win(78.94,86.46,.5),()=>rule('M2    /    VERTICAL','One column','8 − 1','7 edges',pg,S(84.72,85.53)));
 alpha(win(86.3,90.63,.53),()=>rule('M2    /    VERTICAL','7 per column','7 × 12','84 edges',pg,S(88.58,89.27)));
 alpha(win(90.31,94.32,.52),()=>{mono('FULL GRID',851,114,22,pb);text('88  M1 edges',851,201,42,pb,700);text('84  M2 edges',851,270,42,pg,700);line(853,330,1183,330,ink,2);alpha(S(91.18,92.02),()=>{text('172',846,408,96,ink,700);text('track edges',854,485,31,ink,500)})});
}

function flight(){
 let k=S(106.95,110.87)-S(113.69,117.1),fly=S(104.6,108.94)-S(113.85,118.64),recede=S(121.47,123.01);
 let turn=fly*(.46-.21*S(110,115.74)),sn=Math.sin(turn),cs=Math.cos(turn),co=Math.cos(k*1.0245),s=60+55*fly;
 let px=334-fly*18,py=390-96*fly;
 function gp(x,y,h=0){
  let u=x-4,v=y-2,dep=(u*sn-v*cs)*s,r=1/(1-dep*k/1490);
  return [px+(u*cs+v*sn)*s*r,py+(dep*co-h*Math.sin(1.0245*k))*r]
 }
 let big=S(122.74,125.21),probe=gp(4,2),cube=S(108.93,110.85),flash=S(109.27,110.92),un=S(114.98,116.55);
 c.save();c.beginPath();c.rect(0,0,829,598);c.clip();
 if(t<122.74){
 for(let i=0;i<12;i++)ln(gp(i,0),gp(i,7),'#4e7969',1.35+.8*fly);
 for(let j=0;j<8;j++)ln(gp(0,j),gp(11,j),'#397a91',1.5+.88*fly);
 pins(gp,3.2+1.65*fly);alpha(1-clamp(fly*7),labels);
 alpha(fly,()=>{
 let grad=c.createRadialGradient(381,314,145,381,314,443);grad.addColorStop(0,'#07172200');grad.addColorStop(.8,'#07172288');grad.addColorStop(1,'#071722ee');rect(0,0,829,598,grad);
 for(let j=1;j<6;j++){
 let rad=120*((t*.37+j*.2)%1);if(rad>106)continue;
 alpha(.35*(1-rad/106)*S(105.77,107.2),()=>{c.beginPath();c.ellipse(...probe,rad,rad*co,0,0,P*2);c.strokeStyle='#ffcc70';c.lineWidth=1.5;c.stroke()})}
 })}
 c.restore();
 alpha(win(103.67,123.08,.7),()=>{
 let ready=S(104.64,105.72),on=S(105.76,107.6);
 let dirs=[[3,2],[4,3],[4,1],[5,2]];
 for(let [i,dst] of dirs.entries()){
 let r=clamp(on*1.34-.11*i),tip=gp(...dst),v=blend(probe,tip,r);
 if(i===3)v=blend(probe,v,1-.54*flash);
 alpha((i===3?1-flash:1)*r,()=>{
 let yes=S(118.64+i*.36,119.22+i*.36);
 path(probe,v,1,Y,5+fly*1.4,false);alpha(yes,()=>{ln(probe,v,G,5);pulse(...v,118.75+i*.36,G,25)});
 node(v,yes>.5?G:Y,8+fly*3);
 let n=clamp((t-106.45-i*.15)/.93);
 if(n>0&&n<1)tracer(blend(probe,tip,ease(n)),1,Y,5.5);
 if(i<3)alpha(yes,()=>{let a=blend(probe,tip,1.57);dot(...a,13,G);mono(i+1,...a,18,K,'center')})})
 }
 if(cube>.001){
 let h=112*cube;
 let corners=z=>[[4.53,1.53],[6.47,1.53],[6.47,3.47],[4.53,3.47]].map(q=>gp(...q,z));
 let [a,b,r,s]=corners(0),[A,B0,C,D0]=corners(h);
 let wall=c.createLinearGradient(...a,...A);wall.addColorStop(0,'#481c2b');wall.addColorStop(.76,'#ae3644');wall.addColorStop(1,'#ec645a');
 let sider=c.createLinearGradient(...a,...b);sider.addColorStop(0,'#9f3c47');sider.addColorStop(1,'#4f202d');
 alpha(cube,()=>{
 alpha(k,()=>{poly([a,b,[b[0]-53,b[1]+18],[a[0]-68,a[1]+22],[s[0]-60,s[1]+16],s],'#030f1aaa');
 poly([a,s,D0,A],wall,'#ff8b83',1.5);poly([a,b,B0,A],sider,'#d26163',1.7);
 for(let w=1;w<=3;w++){let z=h*w/4;ln(gp(4.53,1.53,z),gp(6.47,1.53,z),'#ff978444',1.6);ln(gp(4.53,1.53,z),gp(4.53,3.47,z),'#ffd0a65a',1.5)}
 for(let m of [4.64,6.36]){ln(gp(m,1.529,h*.22),gp(m,1.529,h*.79),'#ff9c7f',3)}
 ln(gp(4.53,2,0),gp(4.53,2,h),'#ffba80',2)});
 let top=c.createLinearGradient(...D0,...B0);top.addColorStop(0,'#852e43');top.addColorStop(1,'#de5f50');
 poly([A,B0,C,D0],top,'#ffb59a',2.2);
 for(let i=-1.85;i<1.95;i+=.21){
 let w=Math.max(0,-i),v=Math.min(1.94,1.94-i);
 ln(gp(4.53+w,1.53+w+i,h),gp(4.53+v,1.53+v+i,h),'#ffb29a5a',2.5)}
 ln(gp(4.53,2.5,h),gp(6.47,2.5,h),'#702033ae',1.8);ln(gp(5.5,1.53,h),gp(5.5,3.47,h),'#702033ae',1.8);
 for(let x of [5,6])for(let y of [2,3]){
 let d=.12;ln(gp(x-d,y-d,h),gp(x+d,y+d,h),'#ffe5ce',3.4);ln(gp(x+d,y-d,h),gp(x-d,y+d,h),'#ffe5ce',3.4)}
 let hit=gp(4.53,2),goal=gp(5,2,h);
 alpha(win(111.04,116.38,.41),()=>{
 let end=S(111.25,112.59)-S(112.63,113.51);
 path(probe,hit,end,Y,4,false);tracer(blend(probe,hit,end),1,Y,7.5);
 let spark=clamp((t-112.5)/.69);if(spark>0&&spark<1){halo(...hit,70*(1-spark),'#ffd088aa');
 for(let j=0;j<13;j++){let angle=(.55+((j*37)%13)/13*.88)*P,r=10+spark*(28+(j%4)*14);let st=[hit[0]+Math.cos(angle)*r,hit[1]+Math.sin(angle)*r+spark*spark*25];ln(st,[st[0]-Math.cos(angle)*9,st[1]-Math.sin(angle)*9],j%2?Y:R,2.5*(1-spark))}}
 pulse(...hit,112.5,R,44);pulse(...goal,112.8,Y,33)});
 alpha(S(111.78,112.75),()=>{let end=gp(6.52,1.7,h);let spot=[Math.min(745,end[0]+112),end[1]+49];ln([goal[0]+15,goal[1]+9],[spot[0]-51,spot[1]],'#ffdfb0',1.6);pad(spot,'(5, 2)',R,108);
 let [aa,bb]=goal;dot(aa,bb,18,'#00000000','#ffdfb0',2.5)})
 })}
 if(ready>.01){node(probe,Y,13*ready+fly*3);pulse(...probe,105.68,Y);let spot=[probe[0]-116-17*fly,probe[1]+74+22*fly];ln([probe[0]-11,probe[1]+13],[spot[0]+18,spot[1]-15],Y,1.4);pad(spot,'(4, 2)',Y,105)}
 })
 alpha(win(103.93,108.91,.58),()=>rail('NEIGHBORS',['Four ways','to move'],[['x','Left / right',B],['y','Up / down',G]],Y));
 alpha(win(108.61,112.26,.5),()=>rail('BLOCKAGE',['2 × 2','blocked area'],[['x','5 and 6',R],['y','2 and 3',R]],R));
 alpha(win(112.06,118.89,.5),()=>{rail('YOUR TURN',['How many','neighbors?'],[['(5, 2)','Blocked',R]],Y);for(let j=0;j<3;j++){let a=clamp((t-116.3-j*.68)/.58);dot(882+j*34,434,6+3*Math.sin(P*a),a>0?Y:'#40525c')}});
 alpha(win(118.64,123.12,.47),()=>rail('FREE NEIGHBORS',['3 directions'],[['Left','(3, 2)',Y],['Up','(4, 3)',Y],['Down','(4, 1)',Y]],G))
}



function bridge(){
 let z=S(94.89,96.96)-S(102.1,104.6),q=1+4.38*z;
 c.save();c.beginPath();c.rect(0,0,820,598);c.clip();
 c.translate(mix(184,420,z),mix(450,300,z));c.scale(q,q);c.translate(-184,-450);
 alpha(1-.84*z,()=>basegrid(1));c.restore();
 let l=blend(coords(1,1),[258.6,300],z),r=blend(coords(2,1),[581.4,300],z);
 alpha(win(94.86,103.98,.64),()=>{
 let a=S(95.77,97.12)-S(97.26,98.79),up=S(96.72,97.45)-S(98.1,98.9);
 ln(l,r,B+'47',16);ln(l,r,B,6);node(l,B);node(r,B);alpha(z,()=>{pad([l[0],l[1]+47],'(1, 1)',B);pad([r[0],r[1]+47],'(2, 1)',B)});
 for(let i=0;i<16;i++){
 let s=t-.014*i,j=ease((s-95.77)/1.35)-ease((s-97.26)/1.53);
 alpha(.58-i*.035,()=>dot(...blend(l,r,j),6-i*.27,Y))}
 tracer(blend(l,r,a),1,Y,7);pulse(...r,97.07,Y);pulse(...l,98.76,Y);
 alpha(z,()=>{
 let turn=S(97.1,97.6),joined=S(99.29,100.86);
 text('M1',420,178,34,B,700,'center');
 for(let i=0;i<2;i++){
 let x=mix(i?555:285,420,joined),y=231;
 alpha((1-i*joined)*S(96.32+i*.65,96.9+i*.65),()=>{
 c.save();c.translate(x,y);c.scale(i?-1:1,1);
 let g=i?turn:1-turn,co=joined>.55?G:g>.5?Y:'#64838c';
 line(-49,0,49,0,co,4);line(36,-12,49,0,co,4);line(36,12,49,0,co,4);c.restore()})}
 alpha((1-joined)*S(96.94,97.44),()=>mono('=',420,231,28,M,'center'));
 alpha(joined,()=>{mono('1 track key',420,436,27,G,'center');pulse(420,231,100.82,G,55)})
 })});
 alpha(win(95.02,99,.5),()=>rail('TRACK KEY',['One edge,','two ways'],[['→','Forward',B],['←','Reverse',Y]]));
 alpha(win(98.93,104.08,.55),()=>{rail('CANONICAL KEY',['Store once'],[['M1','Left to right',B],['M2','Bottom to top',G]]);mono('M1  (1,1)  (2,1)',865,467,26,Y)})}
function prism(x,y,w,h,z,clr,side,roof,stroke){
 let dx=z,dy=-z*.67;
 poly([[x,y],[x+dx,y+dy],[x+w+dx,y+dy],[x+w,y]],roof,stroke,1.25);
 poly([[x+w,y],[x+w+dx,y+dy],[x+w+dx,y+h+dy],[x+w,y+h]],side,stroke,1.35);
 let fill=c.createLinearGradient(x,y,x+w,y+h);fill.addColorStop(0,clr);fill.addColorStop(1,side);
 poly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],fill,stroke,1.6)
}
function capacity(){
 let z=S(122.74,125.22),shift=S(125.07,126.88),cap=S(135.77,137.54),see=S(129.5,130.72);
 let l=blend(coords(3,2),[204,300-155*shift],z),r=blend(coords(4,2),[636,300-155*shift],z);
 c.save();c.beginPath();c.rect(0,0,829,598);c.clip();
 let o=blend(l,r,.5);c.translate(...o);c.scale(1+6.2*z,1+6.2*z);c.translate(-304,-390);alpha(1-z*.95,basegrid.bind(null,1));c.restore();
 alpha(S(122.74,123.77),()=>{
 ln(l,r,B+'26',18);ln(l,r,B,7);node(l,B,11);node(r,B,11);
 alpha(z,()=>{text('One M1 edge',420,l[1]-62,32,T,600,'center')});
 alpha(shift,()=>{
 for(let [x,m] of [[204,139],[636,702]]){
 c.save();c.setLineDash([6,9]);ln([x,160],[m,392],'#8ebacc80',2.2);c.restore()}
 let useA=S(127.07,128.72),useB=S(128.04,129.72),raised=see*(1-cap);
 // Two allocation units, with the limit marked below the same physical edge.
 let tx=148,ty=367,sz=254,depth=34;
 prism(tx-8,ty,534,30,depth,'#375c74','#122b3d','#72909d','#5295a4');
 let sw=257+260*cap;
 ln([tx,427],[tx+sw,427],B,2.4);line(tx,416,tx,437,B,2.4);line(tx+sw,416,tx+sw,437,B,2.4);
 alpha(see,()=>{
 text('Capacity  '+(cap<.62?'1':'2'),tx+sw/2,469,27,B,600,'center');
 alpha(1-clamp(cap*2.5),()=>{
 line(tx+260,427,tx+517,427,R,2.4);line(tx+515,417,tx+515,437,R,2.4);
 text('+1 overflow',tx+388,469,26,R,600,'center')})});
 for(let i=0;i<2;i++){
 let f=i?useB:useA,col=i?Y:B;
 if(f<=0)continue;
 let x=mix(420,tx+127+i*260,f),y=mix(145,323,f)-i*raised*72;
 let w=mix(7,sz-6,f),h=mix(8,87,f),e=34*f;
 if(i)alpha(raised,()=>{for(let j=0;j<9;j++){
 let xx=tx+274+j*27;line(xx,362,xx+16,362-17*raised,'#dc6c51',4)}});
 let warn=i?raised:0;
 prism(x-w/2,y-h/2,w,h,e,i?'#e19f35':'#1287ba',i?'#98551e':'#16597a',i?'#ffe39a':'#9ae9ff',col);
 if(i)alpha(warn,()=>prism(x-w/2,y-h/2,w,h,e,'#db5e51','#742b3c','#ffad89',R));
 alpha(clamp((f-.54)*2.18),()=>{text(i?'Net B':'Net A',x,y,30,'white',700,'center')});
 if(f<1)tracer([x,y],1-f,col,10);
 }
 alpha(S(129.18,129.98),()=>{mono('2 uses',281,207,25,T,'center')});
 alpha(S(137.22,138.13),()=>{text('Both fit',420,525,27,G,600,'center');pulse(420,525,137.5,G,42)})
 })
 });
 alpha(win(122.97,130.21,.57),()=>rail('CAPACITY',['How much','can fit?'],[['Usage','Demand',B],['Capacity','Limit',Y]]));
 alpha(win(129.96,140.71,.55),()=>{
 let two=cap>=.62;mono(two?'BROWSER LAB':'CODE EXAMPLE',851,103,23,two?G:Y);text('Overflow',851,176,53,T,700);
 mono('max(0, usage − capacity)',853,248,23,M,'left',360);mono('max(0, 2 − '+(two?2:1)+')',853,307,32,T);
 line(853,355,1184,355,'#537480',1.5);
 text(two?'0':'1',850,440,95,two?G:R,700);text(two?'within limit':'over limit',938,451,29,two?G:R,600)})
}
function later(){
 if(t<95.39)sheet();
 if(t>=93.6&&t<104.6)alpha(S(93.6,94.95),bridge);
 if(t>=104.6&&t<123.09)flight();
 if(t>122.74&&t<141.74)capacity();
 if(t>=139.88)finish()
}

function finish(){
 if(t<150.11){
 let appear=S(139.9,141.16)*(1-S(149.12,150.11)),g=S(142.36,144.04)-S(145.04,146.48),route=S(145.39,146.05);
 alpha(appear,()=>{
 c.drawImage(dark,0,0,1280,720);
 const bw=1227.594,bh=583.28,s=.85+.046*g+.036*S(147,148.64);
 c.save();c.translate(640-bw*s*.5-43*g,327-bh*s*.5+12*(1-appear));
 c.scale(s,s);c.save();c.beginPath();c.roundRect(0,0,bw,bh,19);c.clip();c.drawImage(before,0,0,bw,bh);alpha(S(146.82,147.05),()=>c.drawImage(after,0,0,bw,bh));c.restore();
 function mark(x,y,w,h,a){alpha(a,()=>{c.lineWidth=4;c.strokeStyle='#e39b24';c.beginPath();c.roundRect(x-5,y-5,w+10,h+10,12);c.stroke()})}
 mark(879,80,49,37,win(141.47,143.33,.35));mark(1098,199,92,26,win(143.26,145.64,.33));mark(879,332,324,42,win(145.74,147.29,.29));mark(1099,401,100,54,win(147.23,149.46,.31));
 let f=S(141,142.08),j=S(142.55,143.63),k=S(145.25,146.52),u=S(147.16,147.89);
 let x=724+191*f+227*j-76*k+80*u,y=277-170*f+107*j+145*k+78*u;
 pulse(x,y,142.08,'#db920e');pulse(x,y,146.82,'#f7be46');
 poly([[x,y],[x+2,y+25],[x+9,y+20],[x+16,y+30],[x+21,y+26],[x+15,y+17],[x+26,y+16]],'#0a2430','white',1.65);
 c.restore();
 alpha(1-route,()=>{mono('NODE WORKSHOP',116,39,22,B);text('Select A',626,39,25,T,600,'center');alpha(S(143.25,143.72),()=>text('4 neighbors',1163,39,24,Y,600,'right'))});
 alpha(route,()=>{mono('NODE WORKSHOP',116,39,22,B);text('Run A*',626,39,25,T,600,'center');alpha(S(146.93,147.69),()=>text('6 nets    ·    Overflow  0',1163,39,24,G,600,'right'))})
 })
 }

 if(t>=149&&t<159.6){
 let f=win(149.05,158.82,.83),extract=S(157.62,159.18),scan=S(153.75,156.91),step=scan*96;
 alpha(f,()=>{
 basegrid(.59);
 if(scan>0){
 for(let y=0;y<8;y++){
 const q=clamp((step-y*12)/12);
 alpha(clamp(q*6),()=>{
 for(let x=0;x<12;x++){
 let d=clamp(step-12*y-x);
 if(d>0){let p=coords(x,y);if(x<11)ln(p,coords(x+d,y),B,3.1);if(y<7)ln(p,coords(x,y+d),G,3.1);dot(...p,3,'white')}
 }
 })
 }
 let j=Math.min(95,Math.floor(step)),p=coords(j%12,Math.floor(j/12));
 if(step<95){const ay=510-420*step/96;tracer([75,ay],1,Y,4);line(80,ay,766,ay,'#ffcf754a',1.8)}
 let r=Math.floor(step/12),h=Math.floor(step)-r*12;
 mono('M1   '+(11*r+Math.min(h,11)),148,42,26,B);
 mono('M2   '+Math.min(84,Math.floor(step)),352,42,26,G)
 }
 let pt=coords(4,2),q=coords(5,2),r=coords(4,3);
 alpha(1-S(153.72,154.24),()=>{
 path(pt,q,S(150.54,152.12),B,6);path(pt,r,S(152.17,153.66),G,6);node(pt,Y,11)});
 let bound=S(156.34,156.94);
 alpha(bound,()=>{
 let tip=coords(11,7);node(tip,Y,11);pulse(...tip,156.82,Y,21);
 for(let [a,b] of [coords(12,7),coords(11,8)]){line(a-7,b-7,a+7,b+7,R,4);line(a-7,b+7,a+7,b-7,R,4)}
 pad([637,48],'(11, 7)',Y,117)});
 mono('IMPLEMENTATION',842,108,21,B);text('Build the graph',840,184,43,T,700,'left','Arial',394);
 const cmd=(s,y,col)=>mono(s,840,y,25,col,'left',397);
 let pen=win(150.25,152.21,.46),pen2=win(152.19,154.05,.39);
 alpha(pen,()=>{rect(853,298,376,84,'#174056',8);rect(853,298,4,84,B)});
 alpha(pen2,()=>{rect(853,400,376,84,'#234334',8);rect(853,400,4,84,G)});
 cmd('for each (x, y)',265,T);cmd('  if x + 1 < 12',322,bound>.7?R:B);cmd('    add M1 to (x+1, y)',361,B);
 cmd('  if y + 1 < 8',424,bound>.7?R:G);cmd('    add M2 to (x, y+1)',463,G);
 }) }
 if(t>157.25){
 let f=S(157.8,159.11),out=S(168.34,169.67),blink=S(157.29,157.75);
 alpha(f*(1-out),()=>{
 c.drawImage(light,0,0,1280,720);
 alpha(S(158.67,159.21),()=>text('How many edges?',640,107,55,ink,700,'center','Georgia'));
 alpha(S(161.28,161.83)*(1-S(164.63,165.5)),()=>{
 let k=clamp((t-161.82)/2.74);
 c.beginPath();c.arc(640,471,40,-.5*P,1.5*P);c.strokeStyle='#d7d8c8';c.lineWidth=5;c.stroke();
 c.beginPath();c.arc(640,471,40,-.5*P,-.5*P+2*P*(1-k));c.strokeStyle=pb;c.lineWidth=5;c.stroke();
 mono(k>=1?'?':Math.ceil(3-3*k),640,471,31,pb,'center')
 })
 });
 alpha(out,()=>{
 basegrid(.8);
 rail('NEXT    /    LAB 03',['Pin access','points'],[['Grid','12 × 8',B],['Edges','88 + 84',G]],Y);
 text('Adapted from learn_routing contributors    /    CC BY 4.0',640,576,16,M,400,'center')
 });
 let row=[];
 for(let i=0;i<6;i++){
 let origin=coords(i+3,3),delay=i*.075,k=S(157.63+delay,159.34+delay),back=S(168.25+delay,169.89+delay);
 let pos=blend(origin,[265+i*150,324],k-back);
 pos[1]-=Math.sin(P*k)*70+Math.sin(P*back)*57;
 row.push(pos)}
 alpha(blink*(1-S(169.44,170.39)),()=>{
 for(let i=0;i<5;i++){
 let a=row[i],b=row[i+1],p=S(164.51+.3*i,164.87+.3*i);
 ln(a,b,'#a3ac9b',1.9);
 let q=blend(a,b,p);
 if(p>0){ln(a,q,pb,7);if(p<1)tracer(q,1,Y,7)}
 alpha(p*(1-out),()=>{mono(i+1,340+i*150,383,25,pb,'center')})}
 for(let [j,p] of row.entries()){
 dot(...p,7+6*(f-out),ink,f>.8?paper:Y,3);
 alpha(clamp((t-159.02-j*.22)*4)*(1-out),()=>mono(j+1,p[0],p[1]-52,24,ink,'center'))}
 alpha(S(165.99,166.87)*(1-out),()=>{rect(430,445,420,76,'#ffe3a2',7);text('6 − 1 = 5 edges',640,486,42,ink,700,'center')})
 });
 alpha(out,()=>{
 let g=S(169.36,172.11),p=blend([494,282],coords(7,4),g);
 let x=mix(514,p[0],g),y=mix(223,p[1],g);
 rect(415,207,138,90,'#184a5b',9);
 for(let j=0;j<4;j++){rect(432+29*j,198,14,9,'#78a8b3',2);rect(432+29*j,297,14,12,'#78a8b3',2)}
 text('Pin',483,245,26,T,600,'center');
 ln([498,294],p,Y,2.4);tracer(p,1,Y,8);pulse(...p,171.81,Y,45);
 alpha(g,()=>{pad([605,322],'(7, 4)',Y,106);ln([523,278],[568,305],Y,1.4)})
 })
 }
}


function frame(time){
 t=time;I=Q.findIndex(q=>q.next>t);if(I<0)I=39;
 c.setTransform(1.5,0,0,1.5,0,0);c.globalAlpha=1;c.lineJoin='round';c.lineCap='round';
 c.drawImage(dark,0,0,1280,720);
 c.save();c.beginPath();c.rect(0,0,1280,598);c.clip();
 if(t<56)route();else later();
 c.restore();
 let cue=Q[I];
 rect(0,598,1280,122,'#051117');line(0,598,1280,598,'#abc4c536',1.2);
 alpha(win(cue.t-.14,Math.min(cue.e+1.4,cue.next-.04),.115),()=>{
 text(cue.en,640,636,28,T,600,'center','Arial',1196);
 text(cue.zh,640,680,24,'#d4e6ea',500,'center','Microsoft YaHei',1190)});
 alpha(1-S(0,.66)+S(duration-1.18,duration-.03),()=>rect(0,0,1280,720,'#020a0e'));
}
async function main(){
 const [arg,lower,upper,out,rate]=process.argv.slice(2);
 before=await loadImage('workshop-a.png');after=await loadImage('workshop-b.png');
 if(arg==='check'){let list=lower.split(',').map(Number),n=+upper||3,w=480,h=270;let sheet=createCanvas(w*n,h*Math.ceil(list.length/n)),ctx=sheet.getContext('2d');for(let [i,time] of list.entries()){frame(time);ctx.drawImage(cv,(i%n)*w,Math.floor(i/n)*h,w,h)}fs.writeFileSync(out+'.jpg',sheet.toBuffer('image/jpeg',92));return}
 if(arg==='still'){frame(+lower);fs.writeFileSync(upper,cv.toBuffer('image/png'));return}
 let fps=+rate||60,start=Math.round(+lower*fps),end=Math.round(+upper*fps);
 const proc=spawn(ff,['-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgba','-s','1920x1080','-r',String(fps),'-i','pipe:0','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-c:v','libx264','-threads','6','-crf','16','-preset','veryfast','-g',String(2*fps),'-an',out+'.mp4'],{stdio:['pipe','inherit','inherit']});
 let st=Date.now();
 const finish=once(proc,'exit');
 for(let i=start;i<end;i++){frame(i/fps);let raw=cv.data();if(!proc.stdin.write(raw))await once(proc.stdin,'drain');if((i-start)%240===0){let msg=[i,end,((Date.now()-st)/1000).toFixed(1),Math.round(process.memoryUsage().rss/1000000)];console.log(...msg);fs.appendFileSync(out+'.log',msg.join(' ')+'\n')}}
 proc.stdin.end();let [rc]=await finish;if(rc!==0)throw Error('encoder '+rc);
 console.log('done',out,(Date.now()-st)/1000);
}
main().catch(e=>{console.error(e);process.exitCode=1});



