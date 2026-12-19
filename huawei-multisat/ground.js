'use strict';
// The reference layer is 1. Each later ring owns each start vertex exactly once.
function groundLesson(){
 const {sqrt,sin,cos,acos,PI,hypot}=Math,E=6378,deg=180/PI;
 const dp=(a,b)=>a.reduce((s,v,j)=>s+v*b[j],0),mul=(v,r)=>v.map(x=>r*x);
 const combine=(a,b,s,t)=>a.map((v,k)=>v*s+b[k]*t),fp=(x,d=3)=>x.toFixed(d);
 const xyz=a=>'('+a.map(v=>fp(v)).join(', ')+')';
 const corner=(angle,j)=>[cos(angle),sin(angle)*cos(j*PI/3),sin(angle)*sin(j*PI/3)];
 const angle=(a,b)=>acos(Math.min(1,Math.max(-1,dp(a,b)/(hypot(...a)*hypot(...b)))));
 function edge(a,b){
  const theta=angle(a,b),den=sin(theta);
  const weights=u=>theta<1e-9?[1-u,u]:[sin((1-u)*theta)/den,sin(u*theta)/den];
  return {theta,weights,at:u=>combine(a,b,...weights(u))};
 }
 function geometry(r,i,k){
  const D=sqrt(3)*r,m=i-1,s=m*D,delta=s/E,vertices=range(6).map(j=>mul(corner(delta,j),E));
  const [a,b]=vertices,ab=edge(a,b),theta=ab.theta,L=theta*E,u=k/m;
  const I=ab.at(u),J=combine(a,b,1-u,u);
  return {r,i,m,k,u,D,s,delta,vertices,a,b,ab,theta,L,I,J};
 }
 const ink='#edf7ff',sky='#7dc9ff',sea='#63e6c7',gold='#ffcf6b',mute='#a4bed5';
 const mark=(p,color,r=5)=>dot(...p,r,color,'#061c31',1.6);
 const path=(pts,color,sw=1,dash='')=>'<polyline points="'+pts.map(pair).join(' ')+'" stroke="'+color+'" stroke-width="'+sw+'" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="'+dash+'" fill="none"/>';
 const tag=(x,y,t,color=ink,f=18)=>label(x,y,t,color,f,'middle',680);
 const samples=(fn,n=64)=>range(n+1).map(l=>fn(l/n));
 const line2=(p,q,c,t=1,d='')=>line(...p,...q,c,t,d);
 function radius({r,D}){
  const y=146,h=118,d=h*sqrt(3)/2,x=264,C=[x-d,y],Q=[x+d,y],M=[x,y],V=[x,y-h/2];
  const color='#175a9e',teal='#006961',brown='#a15806';
  let s=poly(hex(...C,h),'#e6f2ff','#508ac3',2)+poly(hex(...Q,h),'#e4f7f2','#479f96',2);
  s+='<circle cx="'+C[0]+'" cy="'+y+'" r="'+h+'" fill="none" stroke="#477eb4" stroke-width="1.6" stroke-dasharray="6 6"/>';
  s+=poly([C,M,V],'#acd7ff',color,2.4)+line2(C,Q,color,2.4)+line(x,V[1],x,y+h/2,teal,2.5);
  s+=path([[x-11,y],[x-11,y-11],[x,y-11]],teal,2);
  s+=path(samples(t=>[C[0]+42*cos(PI*t/6),y-42*sin(PI*t/6)]),color,2);
  s+=tag(C[0]+69,y-8,'30°',color,17)+tag(C[0]+34,y-39,'R<tspan dy="5" font-size="14">b</tspan>',color,22);
  for(const [p,t,c,dx,dy] of [[C,'C',color,-10,27],[Q,'Q',teal,11,27],[M,'M',teal,-15,29],[V,'V',brown,0,-14]]){
   s+=dot(...p,5.5,c,'white',1.7)+tag(p[0]+dx,p[1]+dy,t,c,21)
  }
  for(const p of [C,Q])s+=line(p[0],y+35,p[0],300,'#527792',1.5,'5 4');
  s+=line(C[0],289,Q[0],289,teal,2);
  for(const side of [1,-1]){const a=x-side*d;s+=poly([[a,289],[a+side*11,284],[a+side*11,294]],teal,teal)}
  s+=tag(x,321,'D ≈ '+fp(D)+' km',teal,21);
  svg('radViz',528,342,'相邻六边形与直角三角形 CMV。CV 等于 '+r+' 千米，CQ 约为 '+fp(D)+' 千米。',s);
  txt('radiusValue',r+' km'+(r===25?' · 华为示例':' · 自选示例'));
  $('radiusWork').innerHTML='CV = '+r+' km　 CM ≈ '+fp(D/2)+' km<br>D = CQ = 2 CM ≈ '+fp(D)+' km';
  txt('radiusHint','只改变下方推导，顶部总图和后续仿真保留 25 km。');
 }
 // A fixed third-layer example. The map is an orthographic +X view and
 // the cross-section always contains O and both ends of the selected arc.
 const stages=all('#turnSteps button');
 let stageNo=0;
 function walkthrough(step){
  stageNo=step;
  const g=geometry(25,3,1),mid=[E,0,0],q=mul(corner(g.delta/2,0),E);
  const {a,b,I,D,s,L,delta,theta}=g,last=step===3;
  const route=[[mid,q],[mid,a],[mid,b],[a,b]][step],start=last?'A':'P',end=['Q','A','B','B'][step];
  const arc=edge(...route),d=arc.theta,km=E*d,c=last?sea:sky;
  const name=last?'θ':'δ',angleName='∠'+start+'O'+end;
  const tab=['走一步','向外再走一步','换一个出发方向','沿边取中点'];
  const extent=166/g.a[1],pos=v=>[206+extent*v[1],161-extent*v[2]];
  const P=pos(mid),Q=pos(q),A=pos(a),B=pos(b),M=pos(I);
  const halo=(p,color)=>dot(...p,12,color+'30')+mark(p,color,6.5);
  stages.forEach((btn,n)=>btn.setAttribute('aria-pressed',String(n===step)));
  let top='';
  for(const r of [83,166])top+=dot(...P,r,'none','#284964',1.2);
  for(let j=0;j<6;j++){
   const v=g.vertices[j],w=g.vertices[(j+1)%6];
   const full=step>=2;
   top+=line2(P,pos(v),'#6584a2',1.15,'4 6');
   if(step>0)top+=line2(pos(v),pos(w),full?'#5c96c1':'#39556f',1.35,'5 4');
   if(full||j===0)top+=mark(pos(mul(corner(delta*.5,j),E)),'#6992b1',4);
   if(full)top+=mark(pos(v),'#659aca',4.7)
  }
  if(step>=2){
   top+=line2(P,A,step===2?'#8cb3d3':'#547999',2.3)+line2(P,B,'#547999',2.3);
   if(step===2)top+=path(samples(t=>[P[0]+41*cos(t*PI/3),P[1]-41*sin(t*PI/3)]),gold,2.8)+tag(265,135,'60°',gold,20)
  }
  top+=path(samples(t=>pos(arc.at(t))),c,4.2);
  top+=mark(P,ink,6)+tag(P[0]-13,P[1]+24,'P',ink,20);
  if(step<=1)top+=halo(Q,step?sky:gold)+tag(Q[0],Q[1]+25,'Q',step?sky:gold,20);
  if(step>=1)top+=halo(A,step===1?gold:sky)+tag(A[0]+22,A[1]+6,'A',step===1?gold:sky,20);
  if(step>=2)top+=halo(B,step===2?gold:sky)+tag(B[0]+20,B[1]-2,'B',step===2?gold:sky,20);
  if(last)top+=halo(M,gold)+tag(M[0]+22,M[1]-6,'I',gold,21);
  if(step<2){
   top+=tag(248,145,'D',sky,19);
   if(step===1)top+=tag(330,145,'D',sky,19);
  }
  top+=tag(447,167,'+Y',mute,16)+tag(206,32,'+Z',mute,16);
  svg('routeMap',486,322,'从正 X 方向看。'+tab[step]+'，当前高亮路线从 '+start+' 到 '+end+'。',top);
  // Use the same angular magnification for both types of arc.
  const O=[243,256],R=210,span=d*(80/deg)/delta;
  const at=(v,r=R)=>[O[0]+r*sin(v),O[1]-r*cos(v)];
  const arcPoint=(t,r=R)=>at((t-.5)*span,r);
  const left=arcPoint(0),right=arcPoint(1),centre=arcPoint(.5);
  const lineArc=(r,lo,hi)=>samples(t=>at((lo+t*(hi-lo))/deg,r));
  let cut=poly([O,...lineArc(R,-78,78)],'#0d304b','none',0);
  cut+=path(lineArc(R,-78,78),'#497b99',2.1);
  for(const r of [R*.57,R*.8])cut+=path(lineArc(r,-78,78),'#1b4964',1.2);
  cut+=poly([O,...samples(t=>arcPoint(t))],last?'#164a52':'#12466b','none',0);
  cut+=path([left,O,right],c,2.8)+path(samples(t=>arcPoint(t)),c,5);
  if(step===1||last){
   cut+=line2(O,centre,last?gold:'#91bad7',last?2.7:1.5,last?'':'5 5')+halo(centre,last?gold:sky);
   cut+=tag(centre[0],centre[1]-18,last?'I':'Q',last?gold:sky,20);
   if(last)cut+=path(samples(t=>arcPoint(t*.5)),gold,4.1);
  }
  cut+=path(samples(t=>arcPoint(t,64)),ink,2);
  cut+=tag(...arcPoint((step===1||last) ? .25 : .50,95),last?'θ/2':step===1?'δ/2':'δ',ink,20);
  if(step===1||last)cut+=tag(...arcPoint(.75,95),last?'θ/2':'δ/2',ink,20);
  cut+=tag(91,210,'6,378 km',mute,16);
  cut+=line2([118,201],arcPoint(0,89),mute,1.1,'3 4');
  cut+=halo(left,last?sky:ink)+halo(right,last?sky:gold)+mark(O,ink,6.4);
  cut+=tag(left[0]-18,left[1]-11,start,last?sky:ink,21)+tag(right[0]+18,right[1]-11,end,last?sky:gold,21);
  cut+=tag(O[0],O[1]+28,'O',ink,21);
  svg('routeCut',486,322,'正看地球截面，O 是地心。'+angleName+' 约为 '+fp(d*deg,5)+' 度，对应弧长约 '+fp(km)+' 千米。',cut);
  txt('routeTitle',start+' → '+end+'　'+fp(km)+' km');
  txt('cutTitle','正看 O'+start+end+' 截面');
  txt('routeHint',[
   '站在地面 P，朝 +Y 方向走一个间距 D，到达第 2 层的 Q。',
   '继续沿同一方向走一个 D。第 3 层的 A 距 P 两步，Q 正好在这条路的中间。',
   '回到 P，出发方向转 60°，仍走两步到 B。60° 量在 P 处。',
   '这次从 A 出发，沿绿色的边走到 B。金色点 I 是这条边的中点。'
  ][step]);
  txt('cutHint','固定地心 O。'+(last?'OA 转到 OB 的一半，OI 的末端就是 I。':'把 OP 转到 O'+end+'，杆尖走过高亮的地表弧。'));
  txt('turnEq',name+' = '+angleName+' ≈ '+fp(d*deg,5)+'°　·　弧 '+start+end+' ≈ '+fp(km)+' km');
  txt('turnWhy',[
   '同一次移动，从地面量是 '+fp(D)+' km，从地心量是 '+fp(D/E*deg,5)+'°。把 OP 转过这个角，长度保持不变，就能定位 Q。',
   '弧长加倍，地心角也加倍。第 3 层的 A 离 P 约 '+fp(s)+' km，两步都沿同一条大圆走。',
   '出发方向变了，距离不变，所以 ∠POB = ∠POA。方位差 60° 决定往哪走，地心角 δ 决定走多远。',
   '原来量的是 OP 和 OA，现在量 OA 和 OB。把 θ 平分，∠AOI = ∠IOB ≈ '+fp(theta*deg/2,5)+'°，两段弧各长约 '+fp(L/2)+' km。'
  ][step]);
  txt('turnNext',['再走一步 →','换方向找 B →','在边上补点 →','从头看 ↺'][step]);
 }
 stages.forEach((el,i)=>el.onclick=()=>walkthrough(i));
 $('turnNext').onclick=()=>walkthrough((stageNo+1)%4);
 walkthrough(0);

 function globe({delta,i}){
  const cv=$('cornerGlobe'),c=cv.getContext('2d'),w=560,h=368;
  const dpr=Math.min(2,window.devicePixelRatio||1),real=$('cornerReal').checked;
  cv.width=w*dpr;cv.height=h*dpr;
  c.setTransform(dpr,0,0,dpr,0,0);c.lineJoin='round';c.lineCap='round';
  const az=-36/deg,el=-32/deg,U=[-sin(az),cos(az),0],V=[-sin(el)*cos(az),-sin(el)*sin(az),cos(el)],F=[cos(el)*cos(az),cos(el)*sin(az),sin(el)];
  const R=301,ox=193,oy=263,O=[ox,oy],proj=a=>[ox+R*dp(a,U),oy-R*dp(a,V)];
  const d=real?delta:28/deg,pp=proj([1,0,0]),vs=range(6).map(j=>corner(d,j)),[a,b]=vs;
  const A=proj(a),B=proj(b);
  function stroke(ps,color,sw=1,dash=[],fill=''){
   c.beginPath();c.moveTo(...ps[0]);for(const p of ps.slice(1))c.lineTo(...p);
   if(fill){c.closePath();c.fillStyle=fill;c.fill()}
   c.strokeStyle=color;c.lineWidth=sw;c.setLineDash(dash);c.stroke();c.setLineDash([])
  }
  function pin(p,t,col,x,y,r=5){
   c.beginPath();c.arc(...p,r,0,PI*2);c.fillStyle=col;c.fill();c.strokeStyle='#06172d';c.lineWidth=1.8;c.stroke();
   if(!t)return;
   c.font='bold 20px Arial, sans-serif';c.textAlign='center';c.textBaseline='middle';
   c.strokeStyle='#06172d';c.lineWidth=4;c.strokeText(t,...[p[0]+x,p[1]+y]);c.fillStyle=col;c.fillText(t,p[0]+x,p[1]+y)
  }
  c.fillStyle='#06182e';c.fillRect(0,0,w,h);
  flights.sphere(w,h,ox,oy,R,U,V,F,false,true,dpr,c);
  c.beginPath();c.arc(...O,R,0,PI*2);c.strokeStyle='#65c9ff80';c.lineWidth=1.3;c.stroke();
  for(let j=0;j<6;j++){
   const ray=samples(t=>proj(corner(t*.95,j)));
   stroke(ray,'#83c4ed65',1.2,[4,5]);
   stroke(samples(t=>proj(corner(t*d,j))),'#74b9efaa',1.8);
   const rim=edge(vs[j],vs[(j+1)%6]);
   stroke(samples(t=>proj(rim.at(t)),28),'#9ddaf36e',1.4,[3,4])
  }
  const sector=samples(t=>proj(corner(d*t,0)));
  stroke([O,...sector,O],'#78c1ff',2.3,[],'#258ee344');
  stroke([O,pp],gold,2.6);stroke([O,B],'#7db7e9',1.7,[5,5]);
  stroke(samples(t=>proj(corner(d*t,1))),sky,2.8);
  stroke(sector,sky,3.4);
  const rim=edge(a,b);stroke(samples(t=>proj(rim.at(t))),sea,4);
  if(!real||delta>.26){
   stroke(samples(t=>proj(mul(corner(d*t,0),.215))),ink,2);
   const dp=proj(mul(corner(d*.46,0),.315));pin(dp,'δ',ink,0,0,0);
  }
  pin(O,'O',ink,-17,17,6);
  for(let j=2;j<6;j++)pin(proj(vs[j]),'',sky,0,0,real?3:5);
  if(real&&delta<.055){
   pin(A,'',sky,0,0,2);pin(B,'',sky,0,0,2);pin(pp,'P',gold,-1,-25,3);
  }else{
   pin(A,'A',sky,18,8);pin(B,'B',sky,4,-19);pin(pp,'P',gold,-21,7,6);
  }
  txt('cornerNote',real?'第 '+i+' 层实际比例。'+(delta<.055?'A、B 非常靠近 P，放大角度可分辨六个点。':'看从 P 出发的六个方向。'):'示意角放大到 28°。蓝色扇形给出 δ，绿色弧 AB 是下一步要分的边。');
 }
 function plan({m,vertices,I,u,k}){
  const P0=[243,150],z=136/vertices[0][1],p=v=>[P0[0]+v[1]*z,P0[1]-v[2]*z];
  const vs=vertices.map(p),[A,B]=vs;
  let bg='',s='';
  for(const rad of [34,68,102,136])bg+=dot(...P0,rad,'none','#204360',1);
  const small=m>13;
  for(let j=0;j<6;j++){
   const t=edge(vertices[j],vertices[(j+1)%6]);
   const extend=p(mul(vertices[j],1.15));
   bg+=line2(P0,extend,'#6995b679',1.25,'4 5');
   bg+=path(samples(v=>p(t.at(v)),28),j?'#5789b3':sea,j?1.7:4);
   for(let l=1;l<m;l++){
    const v=p(t.at(l/m));s+=mark(v,j?'#62a1c1':sea,small?1.2:4.2)
   }

   for(let l=1;l<m&&m<=12;l++)bg+=dot(...p(mul(vertices[j],l/m)),2.5,'#6c9aba');
  }
  s+=path(samples(t=>[P0[0]+37*cos(t*PI/3),P0[1]-37*sin(t*PI/3)]),'#81c1f3',1.6)+tag(295,124,'60°',sky,15);
  for(const v of vs)s+=mark(v,sky,5.7);
  s+=mark(P0,ink,5.7)+tag(P0[0]-12,P0[1]+23,'P')+tag(A[0]+21,A[1]+7,'A',sky)+tag(B[0]+3,B[1]-14,'B',sky);
  const T=p(I);
  s+=dot(...T,11,'#ffd67536')+mark(T,gold,6.4);
  if(u>0&&u<1)s+=tag(T[0]+19,T[1]-7,'I',gold,20);
  s+=tag(53,151,'−Y',mute,15)+tag(446,151,'+Y',mute,15)+tag(243,21,'+Z',mute,15);
  svg('ringViz',486,300,'当前圈的六个中心和它们之间的分点。高亮第一条边 AB 的第 '+k+' 个分点。',bg+s);
 }
 function slice({u,k,m,theta}){
  const real=$('arcReal').checked,th=real?theta:96/deg;
  const O=[243,260],R=222,at=(t,r=R)=>[O[0]+r*sin((t-.5)*th),O[1]-r*cos((t-.5)*th)];
  const A=at(0),B=at(1),I=at(u),J=combine(A,B,1-u,u);
  let s=poly([O,...samples(t=>at(t))],'#103455','none',0);
  if(u>0)s+=poly([O,...samples(t=>at(t*u))],'#165768','none',0);
  for(const r of [80,158,222])s+=path(samples(v=>[243+r*sin((v-.5)*2.35),260-r*cos((v-.5)*2.35)]),'#468baa55',1);
  s+=path([A,O,B],sky,2.2)+line2(A,B,mute,1.8,'5 5')+path(samples(t=>at(t)),sea,3.4);
  if(!real){
   for(let l=1;l<m;l++){
    const d=at(l/m);
    s+=line2(O,d,'#68a1b586',.95,'3 5')+mark(d,sea,m<15?3.6:2.1);
   }
   s+=path(samples(t=>at(t,51)),sky,1.55);
   if(u>0)s+=path(samples(t=>at(t*u,64)),gold,2);
   s+=tag(108,229,'Rₑ',sky,18)+tag(372,229,'Rₑ',sky,18);
   if(u>0&&u<1&&m<7)s+=tag(...at(u/2,95),u===.5?'θ/2':'uθ',gold,17);
   s+=tag(243,284,'O',ink,19)+tag(56,112,'A',sky,19)+tag(430,112,'B',sky,19);
  }else{
   s+=tag(243,284,'O',ink,19);
   for(const [pt,name,x] of [[A,'A',118],[B,'B',368]])s+=line2(pt,[x,65],sky,1.15)+tag(x,84,name,sky,19);
   s+=tag(155,197,'Rₑ',sky,18)+tag(331,197,'Rₑ',sky,18);
  }
  s+=line2(O,I,gold,2.5)+mark(O,ink,5)+mark(A,sky,5.3)+mark(B,sky,5.3);
  if(!real){
   s+=tag(336,276,'θ = ∠AOB',sky,14);
   if(u>0&&u<1&&m<7)s+=tag(...at((1+u)/2,98),u===.5?'θ/2':'(1−u)θ',ink,16)
  }
  if(u>0&&u<1){
   if(!real){
    const lab=at(u,R+22);
    s+=line2(I,J,'#fbab91',1.7,'3 3')+mark(J,'#ffab91',4.6)+tag(lab[0],lab[1]+5,'I',gold,20);
    const side=u<.5?-1:1;
    s+=tag(J[0]+side*13,J[1]+23,'J','#ffb8a3',17);
   }else s+=tag(I[0],I[1]-13,'I',gold,18)
  }
  s+=mark(I,gold,real?4:6.4);
  svg('arcViz',486,300,'以 O 为圆心，短弧 AB 等分成 '+m+' 段。金色半径 OI 指向第 '+k+' 个分点。虚线是直线弦。',s);
 }
 let timer=null,lastGlobe='',current,resume=false;
 const play=$('walkArc'),layer=$('groundLayer'),index=$('arcIndex'),radiusBar=$('demoRadius');
 const pickers=[...all('#arcPicks button'),...all('#cornerPicks button')];
 function stop(save=false){
  resume=save===true;
  if(timer!==null)clearInterval(timer);timer=null;
  play.textContent=resume?'▶ 继续播放':'▶ 逐点播放';play.setAttribute('aria-pressed','false')
 }
 function render(){
  if(section!==1)return;
  const g=geometry(+radiusBar.value,+layer.value,+index.value);current=g;
  const {r,i,k,m,u,a,b,s,D,L,delta,theta,ab,I,J}=g,[wa,wb]=ab.weights(u),h=E-hypot(...J);
  const id=[i,r,$('cornerReal').checked,window.devicePixelRatio].join();
  if(id!==lastGlobe){
   radius(g);globe(g);lastGlobe=id;
   txt('layerLabel','第 '+i+' 层 · 第 '+m+' 圈');
   $('cornerEq').innerHTML='D ≈ '+fp(D)+' km　 m = '+m+'<br>s = mD ≈ '+fp(s)+' km<br>δ = s / R<sub>E</sub> ≈ '+fp(delta,7)+' rad ≈ '+fp(delta*deg,4)+'°';
   txt('cornerExplain','这一圈先放 6 个中心。每边还要补 '+(m-1)+' 个，六条边共补 '+6*(m-1)+' 个。');
   $('cornerXYZ').innerHTML='A = V₀ ≈ '+xyz(a)+' km<br>B = V₁ ≈ '+xyz(b)+' km';
   pickers.forEach(e=>e.setAttribute('aria-pressed',String(+e.dataset.i===i)));
  }
  plan(g);slice(g);tint(index);
  const reason=m===1?'A 和 B 已相隔约一个 D，直接保留端点，不需要补点。':'只保留 A、B 会留下约 '+m+' 个 D 的空档。把 θ 分成 '+m+' 份，内部补 '+(m-1)+' 个点。';
  $('arcMission').innerHTML='<strong>第 '+i+' 层怎样补？</strong> '+reason+' 每段对应 '+fp(theta*deg/m,5)+'°，地表上约 '+fp(L/m,3)+' km。';
  txt('arcInputs','第 '+i+' 层　半径 '+r+' km　'+m+' 等分');
  txt('ringNote','P 处相邻出发方向相差 60°。第 '+i+' 层绿色弧 AB 上要补 '+(m-1)+' 个点。');
  txt('arcNote',($('arcReal').checked?'实际角度。':'夹角放大示意。')+'∠AOB ≈ '+fp(theta*deg,5)+'°，当前 ∠AOI ≈ '+fp(theta*u*deg,5)+'°。');
  txt('arcCounter','k = '+k+' / '+m);index.setAttribute('aria-valuetext','第 '+k+' 个分点，共 '+m+' 段');
  $('arcPrev').disabled=k===0;$('arcNext').disabled=k===m;
  const status=k===0?'起点 A':k===m?'终点 B':u===.5?'弧中点 I':'分点 I';
  $('arcStatus').innerHTML='<b>'+status+'　u = '+k+'/'+m+' = '+fp(u,4)+'</b><span>从 A 沿弧走 '+fp(u*L)+' km。'+(k===0||k===m?'这里已经有一个波位，不再新增。':'同一比例的弦上点 J 低于球面 '+fp(h*1000,1)+' m。')+'</span>';
  $('thetaLive').innerHTML='θ ≈ '+fp(theta,8)+' rad ≈ '+fp(theta*deg,5)+'°<br>L ≈ '+fp(L,4)+' km';
  $('uLive').innerHTML='u = '+k+' / '+m+'　 L / m ≈ '+fp(L/m,4)+' km<br>uθ ≈ '+fp(theta*u*deg,5)+'°　 uL ≈ '+fp(u*L,4)+' km';
  $('weightsLive').innerHTML='I ≈ '+fp(wa,8)+' A + '+fp(wb,8)+' B<br>I ≈ '+xyz(I)+' km　 ‖I‖ = 6,378 km';
  txt('chordLive','当前第 '+i+' 层，弦中点低于球面约 '+fp(1e3*E*(1-cos(theta/2)),2)+' m。'+(m%2?'此边分为奇数段，弧中点本身不在分点中。':'取 k = '+m/2+' 就是弧中点。'));
  txt('layerTotal','铺到第 '+i+' 层，共有 '+num(N(i))+' 个中心。最外圈比上一层累计数多 '+6*m+' 个。');
  const row=N(m)+k+2,over=scene===1&&i>20;
  $('carryGrid').disabled=r!==25;
  txt('transferInfo',r!==25?'自选半径用于几何演示。将半径恢复到 25 km 后，便可使用华为附件中的波位映射。':'当前选中第 '+i+' 层的'+status+'，对应附件第 '+row+' 行。'+(over?'将切换至覆盖该层的稀疏 40 层场景。':'后续映射采用附件精度。'));
  $('carryGrid').textContent=over?'用稀疏星座查看候选星 →':'查看这个波位的候选星 →';
 }
 function chooseLayer(){
  stop();index.max=+layer.value-1;index.value=Math.floor(+index.max/2);tint(layer);render();
 }
 for(const el of pickers)el.onclick=()=>{layer.value=el.dataset.i;chooseLayer()};
 slider('groundLayer',chooseLayer);
 slider('demoRadius',()=>{stop();render()});
 slider('arcIndex',()=>{stop();render()});
 $('radReset').onclick=()=>setSlider('demoRadius',25);
 $('arcNext').onclick=()=>setSlider('arcIndex',Math.min(+index.max,+index.value+1));
 $('arcPrev').onclick=()=>setSlider('arcIndex',Math.max(0,+index.value-1));
 $('arcReal').onchange=render;$('cornerReal').onchange=render;
 $('carryGrid').onclick=()=>{
  if(!current||current.r!==25)return;
  if(current.i>20&&scene===1)changeScene(0,false);
  spot=N(current.m)+current.k;other=-1;go(2)
 };
 play.onclick=()=>{
  if(timer!==null){stop(true);return}
  const m=+index.max;if(!resume||+index.value===m)index.value=0;resume=false;render();
  play.textContent='Ⅱ 暂停';play.setAttribute('aria-pressed','true');
  timer=setInterval(()=>{
   if(section!==1||document.hidden){stop();return}
   index.value=+index.value+1;render();if(+index.value===m)stop()
  },Math.min(1400,Math.max(280,5800/m)))
 };
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 return {render,stop,geometry,edge};
}
