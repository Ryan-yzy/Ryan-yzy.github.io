'use strict';
// Geometric reconstruction of a single ECEF snapshot, plus one-way path calculations.
function geometryLesson(){
 const R=6378,r=6978,c0=299792.458,rd=Math.PI/180;
 const {cos,sin,atan2,acos,asin,hypot}=Math,clip=u=>Math.max(-1,Math.min(1,u));
 const times=(a,s)=>a.map(v=>s*v),plus=(a,b)=>a.map((v,i)=>v+b[i]),minus=(a,b)=>a.map((v,i)=>v-b[i]);
 const unit=a=>times(a,1/hypot(...a)),dp=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
 const f=(x,n=3)=>(Math.abs(x)<.5*10**(-n)?0:x).toFixed(n).replace('-','−');
 const sign=x=>(x>0?'+':'')+String(x).replace('-','−'),deg=x=>sign(x)+'°',tup=(v,p=3)=>'('+v.map(x=>f(x,p)).join(', ')+')';
 const write=(i,s)=>$(i).innerHTML=s;
 const elev=(b,s)=>asin(clip(dp(unit(minus(s,b)),unit(b))))/rd;
 let state,view='solid',pointMode='origin',i=0,oldScene=-1,minKey='',lastFrame='';
 seg('frameMode',view,v=>{view=v;drawEarth()});
 function drawEarth(){
  if(!state||section!==0)return;
  const box=$('frameDock'),w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;
  const cv=$('frameCanvas'),c=cv.getContext('2d'),scale=Math.min(2,window.devicePixelRatio||1);
  const key=[view,w,h,scale,scene,state.j].join('_');if(key===lastFrame)return;
  lastFrame=key;cv.width=Math.round(w*scale);cv.height=Math.round(h*scale);
  c.setTransform(scale,0,0,scale,0,0);c.lineCap='round';c.lineJoin='round';
  const north=view==='pole',front=view==='front',side=view==='solid',compact=w<390;
  const U=north?[1,0,0]:front?[0,1,0]:[-sin(40*rd),cos(40*rd),0];
  const V=north?[0,1,0]:front?[0,0,1]:[-sin(24*rd)*cos(40*rd),-sin(24*rd)*sin(40*rd),cos(24*rd)];
  const F=north?[0,0,1]:front?[1,0,0]:[cos(24*rd)*cos(40*rd),cos(24*rd)*sin(40*rd),sin(24*rd)];
  const x=w/2-(north?12:0),y=h*.55,sz=Math.min((w-42)/2.35,(h-23)/2.28);
  const project=a=>[x+sz*dp(a,U),y-sz*dp(a,V)],O=[x,y];
  const X='#ffbb77',Y='#5aefd1',Z='#c4a2ff',fg='#ecf7ff';
  function stroke(ps,col,line=1,dash=[]){c.beginPath();ps.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.strokeStyle=col;c.lineWidth=line;c.setLineDash(dash);c.stroke();c.setLineDash([])}
  function circle([a,b],radius,fill,outline,sw=1){c.beginPath();c.arc(a,b,radius,0,2*Math.PI);if(fill){c.fillStyle=fill;c.fill()}if(outline){c.lineWidth=sw;c.strokeStyle=outline;c.stroke()}}
  function tag(pt,t,col=fg,n=13,align='center'){
   c.font='bold '+(compact?n-1:n)+'px Arial, "Noto Sans CJK SC", sans-serif';c.textBaseline='middle';c.textAlign=align;
   c.strokeStyle='#0a1a30';c.lineWidth=3.5;c.strokeText(t,...pt);c.fillStyle=col;c.fillText(t,...pt)
  }
  flights.sphere(w,h,x,y,sz,U,V,F,false,false,scale,c);
  circle(O,sz,null,'#97d3f2a8',1.1);
  function curve(fn,col,width=1){
   let bed=[];
   for(let a=-180;a<=180;a+=2){
    let raw=fn(rd*a);
    if(dp(raw,F)>=-1e-7)bed.push(project(raw));
    else if(bed.length){stroke(bed,col,width);bed=[]}
   }
   if(bed.length)stroke(bed,col,width)
  }
  for(let m=-180;m<180;m+=30)curve(t=>[cos(t/2)*cos(m*rd),cos(t/2)*sin(m*rd),sin(t/2)],m===0?'#fde2b5ae':'#b0daf64a',m===0?1.4:.7);
  for(let a=-60;a<=60;a+=30)curve(t=>[cos(a*rd)*cos(t),cos(a*rd)*sin(t),sin(a*rd)],a?'#b0daf64a':'#7eede9b0',a?.7:1.35);
  const axes=[[1,0,0],[0,1,0],[0,0,1]];
  axes.forEach((b,k)=>{
   let [u,v]=project(b),len=hypot(u-x,v-y);if(len<.01)return;
   let dx=(u-x)/len,dy=(v-y)/len,col=[X,Y,Z][k];
   const depth=side&&k!==2?Math.min(sz*1.09,len+sz*.29):len+sz*(north&&k===0?.175:.085);
   const head=l=>[x+dx*l,y+dy*l],end=head(depth);
   stroke([head(-len),O],col+'9e',1.1,[4,4]);
   stroke([O,end],col,2.15);
   for(let s of [-1,1])stroke([end,[end[0]-8*dx+4*s*dy,end[1]-8*dy-4*s*dx]],col,2);
   tag(head(depth+14),'+'+'XYZ'[k],col,15);
  });
  if(front){
   const pt=S[scene].map(s=>project(times(s,1/R)));
   stroke([1,2,3,4,5,6,1].map(n=>pt[n]),'#cce7ff',1.15,[2,3]);
   pt.forEach((p,n)=>circle(p,scene?2.45:3.3,n===state.j?'#ffbe60':'#fff','#061832'));
   const d=sz*(scene?.09:.18)+6;
   stroke([[x-d,y-d],[x-sz*.52,y-sz*.55],[x-sz*.87,y-sz*.55]],fg,1);
   tag([x-sz*.56,y-sz*.55-12],'O · P · S0',fg,13);
   tag([x,y+sz*.64],'+X 朝向读者',X,13);
  }else{
   circle(O,3.2,fg);tag([x-9,y-11],'O');
   const pp=project([1,0,0]),ss=project([r/R,0,0]);
   const [u,v]=pp,[a,b]=ss;
   circle(pp,3.7,'#65ffdb','#062b3b',1);circle(ss,3.7,'#ffbd64','#462608',1);
   if(side){
    stroke([pp,[u-4,v-25],[u-23,v-25]],fg,1);
    tag([u-26,v-25],'P',Y,14,'right');
    stroke([ss,[a+15,b+26],[a+38,b+26]],fg,1);
    tag([a+43,b+26],'S0',X,14,'left');
    tag([x-sz*.54,y-sz*.69],'0° 经线',fg,12);
    const m=project([cos(70*rd),sin(70*rd),0]);stroke([[x-sz*.54,y-sz*.69+11],project([cos(32*rd),0,sin(32*rd)])],'#fcdbbbaa',1);
    tag([m[0]+sz*.14,m[1]+sz*.29],'赤道','#aaf9ef',13);
    stroke([[m[0]+sz*.12,m[1]+sz*.21],m],'#82e9d1bb',1);
   }else{
    tag([u-3,v-17],'P',Y,14);tag([a,b+18],'S0',X,14);
    tag([x,y+sz*.58],'+Z 朝向读者',Z,13);
    let arc=range(51).map(i=>[x+.56*sz*cos(i*rd*1.8),y-.56*sz*sin(i*rd*1.8)]);
    stroke(arc,'#fff',1.5);stroke([[x+6,y-.56*sz-3],arc[50],[x+6,y-.56*sz+4]],fg,1.6);
    tag([x+sz*.47,y-sz*.5],'90°',fg,14)
   }
  }
  const note=side?'实线标出正方向，虚线延向负方向。P 在赤道上，S0 在同一条半径的延长线上。':north?'正对赤道面看，+X 向右、+Y 向上，+Z 垂直屏幕朝外。':'正对 Y–Z 平面，图心附近是七星。下一幅图把这一小块放大，便于看清各星位置。';
  txt('frameHint',note);cv.setAttribute('aria-label',note)
 }
 if(typeof ResizeObserver!=='undefined')new ResizeObserver(drawEarth).observe($('frameDock'));
 function triangleChart(j,b,g){
  function tri(x,t,glyph,foot,leg,corners,H){
   const y=91,dy=t===0?0:t>0?-58:58,w=124,X=x+w,Y=y+dy,sg=dy>0?1:-1;
   const ink='#0b6775',a='#1964bf',org='#ba540b';
   let s=label(x+70,15,H,navy,14,'middle',620);
   if(dy!==0){
    s+=poly([[x,y],[X,y],[X,Y]],'#e3f6fa',ink,1.7)+line(x,y,X,Y,a,2.6);
    s+='<path d="M '+(X-9)+' '+y+'v'+(sg*9)+'h9" fill="none" stroke="#548399"/>';
    s+='<path d="M '+(x+35)+' '+y+'a35 35 0 0 '+(sg>0?1:0)+' -3.3 '+(sg*14.8)+'" fill="none" stroke="'+org+'" stroke-width="1.6"/>';
    s+=label(x+48,y+sg*10+4,glyph,org,15)+label(x+57,y+sg*43+4,H==='沿轨分解'?'r':'ρ',a,17);
    s+=label(X+13,y+dy/2+5,leg,ink,16)+label(X+14,Y+4,corners[2],navy,13,'middle',650);
    s+=label(X,y-sg*15+4,corners[1],navy,13);
   }else{
    s+=line(x,y,X,y,a,2.3)+label(x+63,y-19,leg+' = 0',org,15)+label(X,y+23,corners[1]+'='+corners[2],navy,13);
   }
   s+=dot(x,y,2.9,ink)+dot(X,y,2.9,ink)+dot(X,Y,2.9,a);
   return s+label(x-9,y+4,'O',navy,13)+label(x+55,y-sg*19+4,foot,ink,16)+label(x+65,177,glyph+' = '+deg(t),org,14,'middle',620)
  }
  svg('triangles',373,186,'两次带符号投影，β 为 '+deg(b)+'，γ 为 '+deg(g),tri(18,b,'β','ρ','y',['O','H','S'+j],'沿轨分解')+tri(205,g,'γ','x','z',['O','K','H'],'面内投影'));
 }
 function computeSlot(){
  const {j,a,b,g,rows}=state,dk=b/a-(g?.5:0),m=g/a;
  const p=m?'p'+sign(m):'p',k=dk?'k'+sign(dk):'k';
  txt('slotId','S'+j+' 取自 '+p+' 面的 '+k+' 星位。每轨 '+(scene?90:45)+' 颗，α = '+a+'°。');
  write('planeValue','γ = mα = ('+sign(m)+') × '+a+'° = '+deg(g));
  write('slotValue','β = (Δk + f) α<br> = ('+sign(dk)+' + '+(m?'½':'0')+') × '+a+'° = '+deg(b));
  txt('projectionLead','沿用 S'+j+'，轨道半径 r = 6,978 km，β = '+deg(b)+'，γ = '+deg(g)+'。先沿轨道走到星位，得到 y 和投影长度 ρ。此时剩下一个长度为 ρ 的向量，再把它拆成 x 和 z。');
  txt('symmetry','以 S3 为起点，换到 S2 只改变 β 的正负，只有 y 变号。换到 S5 只改变 γ 的正负，只有 z 变号。S6 的 y、z 都取负。S1 和 S4 在参考面上，γ = 0°，所以 z = 0。');
  triangleChart(j,b,g);
  if(oldScene!==scene){
   const order=rows.slice().sort((a,b)=>a.row-b.row);
   write('outerStars',order.map(({row,j,m,k,v,d})=>'<tr>'+[row,j<7?'S'+j:'—',sign(m),sign(k),deg(k*a),deg(m*a),...v.map(x=>f(x)),f(d*1000,2)].map(x=>'<td>'+x+'</td>').join('')+'</tr>').join(''));
  }
 }
 function crossSection(j,E,theta,D){
  const y=E<.29?133+60*E/.29:193,h=242,w=424,dx=Math.max(0,cos(E)*D),dy=sin(E)*D;
  const k=Math.min(305/Math.max(dx,.001),142/Math.max(dy,.001)),x=(w-dx*k)/2-4,st=[x+dx*k,y-dy*k];
  const delta=Math.PI/2-E-theta,tip=[x,y];
  const ray=([X,Y],t,z)=>[X+z*cos(t),Y+z*sin(t)];
  const drawPath=(arr,color,sw=1.3)=>'<polyline fill="none" stroke="'+color+'" stroke-width="'+sw+'" points="'+arr.map(pair).join(' ')+'"/>';
  const arc=(pt,a,b,r,c)=>Math.abs(b-a)<.001?'':drawPath(range(42).map(i=>ray(pt,a+(b-a)*i/41,r)),c,2.6);
  const ocean=range(101).map(i=>{let a=w*i/100;return [a,y+R*k-Math.sqrt((R*k)**2-(a-x)**2)]});
  const brown='#ab530a',green='#00736c',sky='#135cab',mid=ray(tip,-E,D*k*.5);
  let s=poly([...ocean,[w,h],[0,h]],'#daf1f1','none',0)+drawPath(ocean,'#559c9f',1.25);
  s+=line(x-42,y,w-8,y,'#7293aa',1.1,'3 3')+line(x,y-66,x,y+31,'#588392',1.4,'4 4');
  s+=line(...st,...ray(st,Math.PI/2+delta,Math.min(106,h-st[1]-11)),'#9b6632',1.6,'4 4');
  s+=line(...st,...tip,E<0?'#a33026':sky,2.65,E<0?'5 3':'')+arc(tip,-E,0,35,green)+arc(st,Math.PI/2+delta,Math.PI-E,37,brown);
  if(E<Math.PI/2-.115){
   const lbl=ray(tip,-E/2,51),lab=ray(st,(1.5*Math.PI+delta-E)/2,53);
   s+=label(lbl[0],E<.39?y-24:lbl[1]+4,'E',green,16,'middle',650)+label(lab[0],lab[1]+4,'θ',brown,16,'middle',650)
  }
  s+=dot(...tip,5.3,green,'white',1.4)+dot(...st,6,brown,'white',1.6);
  s+=label(x-12,y+21,i===0?'P':'b',navy,15,'middle',640)+label(st[0],st[1]-13,'S'+j,navy,16,'middle',650);
  const dLabel=ray(mid,-E-Math.PI/2,16);
  s+=label(dLabel[0],dLabel[1]+5,'D',sky,16,'middle',650);
  s+=label(w-7,y-10,'水平线','#506a7e',13,'end');
  if(dx*k>75){
   s+=label(x,y-74,'天顶',green,14);
   s+=label(st[0]+3,Math.min(st[1]+89,h-14),'天底',brown,14,'start');
  }else s+=label(st[0]+15,st[1]+76,E>Math.PI/2-.0001?'正天顶':'近天顶',green,14,'start');
  if(E<0)s+=label(w/2,42,'低于当地地平线，地球遮挡直达路径','#9e3727',15,'middle',650);
  svg('sightSketch',w,h,'S'+j+' 对地面点的仰角 '+f(E/rd,2)+'°，卫星离轴角 '+f(theta/rd,2)+'°',s);
 }
 function groundGeometry(){
  const {j,v:s}=state,g=sets[scene],factor=+$('factor').value,lim=g.base*factor;
  if(pointMode==='mid'){
   if(j===0)pointMode='origin';
   else{
    const mid=times(unit(plus(unit(s),unit(S[scene][0]))),R);
    let best=Infinity;
    g.pts.forEach((p,n)=>{const d=dist(p,mid);if(d<best){best=d;i=n}})
   }
  }
  if(pointMode==='origin'||i>=g.count){i=0;pointMode='origin'}
  const b=P[i],v=minus(s,b),D=hypot(...v),u=unit(v),n=unit(b),D0=g.d[i][0];
  const E=asin(clip(dp(n,u))),theta=acos(clip(dp(u,unit(s))));
  const east=unit([-n[1],n[0],0]),north=[-n[2]*east[1],n[2]*east[0],n[0]*east[1]-n[1]*east[0]];
  const A=(atan2(dp(east,u),dp(north,u))/rd+360)%360;
  const delta=(D-D0)/c0,dt=(delta>1e-12?'+':'')+f(delta*1000,4);
  $('beamLine').max=g.count+1;$('beamLine').value=i+2;
  $('beamOrigin').setAttribute('aria-pressed',String(i===0));
  $('beamMid').setAttribute('aria-pressed',String(pointMode==='mid'));
  $('beamMid').disabled=j===0;
  txt('pointPosition','第 '+(i+2)+' 行 · '+(i?'波位 '+i:'中心 P')+'。本场景行号可选 2 至 '+num(g.count+1)+'。');
  write('deltaXYZ','s = '+tup(s)+' km<br>b = '+tup(b)+' km<br>v = '+tup(v)+' km');
  crossSection(j,E,theta,D);
  write('pathStats',[['斜距 D',f(D,2)+' km'],['地面仰角 E',f(E/rd,2)+'°'],['卫星离轴角 θ',f(theta/rd,2)+'°'],['单程时延 τ',E<0?'地球遮挡':f(1000*D/c0,4)+' ms']].map(([lab,x])=>'<div><small>'+lab+'</small><b>'+x+'</b></div>').join(''));
  const cand=g.d[i].map((d,m)=>d<=lim?'S'+m:'').filter(Boolean);
  txt('beamStatus',(E<0?'仰角为负，直达路径被遮挡。':'')+'S'+j+(D<=lim?' 通过':' 超出')+' '+f(lim,2)+' km 的斜距门限。'+(cand.length?'候选星为 '+cand.join('、')+'。':'当前波位没有候选星。')+'最近的是 S'+g.idx[i]+'。');
  txt('losCalc','S'+j+' 指向该波位的单位向量为 '+tup(times(u,-1),5)+'，三个分量依次对应 X、Y、Z。');
  txt('elevCalc',(i===0?'P 在正 X 轴上，E = arcsin[(x − 6378)/D]。':'此处的天顶方向为 '+tup(n,5)+'。')+'本例 E = '+f(E/rd,2)+'°，θ = '+f(theta/rd,2)+'°。');
  txt('delayCalc',E<0?'该直线穿过地球，无法用直达信号定义到达时差。':'D₀ = '+f(D0)+' km，D = '+f(D)+' km。换算为毫秒，τ = '+f(1000*D/c0,4)+' ms，Δτ = '+dt+' ms。');
  txt('mapCalc','按表 10 的七星复算，Dₜₕ = '+f(factor,2)+' × '+f(g.base,3)+' ≈ '+f(lim,2)+' km。'+(E<0?'地球遮挡，该波位也超出门限。':D>lim?'卫星可见，当前波位超出门限。':'满足距离条件，是否发射还取决于调度。'));
  txt('nadirXYZ','U ≈ '+tup(times(unit(s),R))+' km');
  txt('azValue',cos(E)<1e-7?'正天顶，方位角无唯一值':'A ≈ '+f(A,2)+'°');
  const key=[scene,factor].join('/');
  if(minKey!==key){
   let allMin=90,oneMin=90,best=[],sel=[];
   g.d.forEach((row,k)=>row.forEach((d,h)=>{
    if(d>lim&&h!==g.idx[k])return;
    const val=elev(P[k],S[scene][h]);
    if(d<=lim&&allMin>val){allMin=val;best=[k+2,h]}
    if(h===g.idx[k]&&oneMin>val){oneMin=val;sel=[k+2,h]}
   }));
   write('minAngle','F = '+f(factor,2)+'，共 '+num(g.count)+' 个地面波位<br>全部通过门限的配对　'+f(allMin,2)+'°（第 '+best[0]+' 行，S'+best[1]+'）<br>各波位只取最近星　'+f(oneMin,2)+'°（第 '+sel[0]+' 行，S'+sel[1]+'）');
   minKey=key;
  }
 }
 $('beamRead').onclick=()=>{
  const t=$('beamLine');if(!t.reportValidity())return;
  pointMode='manual';i=+t.value-2;groundGeometry();
 };
 $('beamLine').onkeydown=e=>{if(e.key==='Enter')$('beamRead').click()};
 $('beamOrigin').onclick=()=>{pointMode='origin';groundGeometry()};
 $('beamMid').onclick=()=>{pointMode='mid';groundGeometry()};
 $('carryBeam').onclick=()=>{spot=i;other=-1;go(2)};
 function update(s){
  state=s;computeSlot();groundGeometry();drawEarth();oldScene=scene;
 }
 return {update};
}
