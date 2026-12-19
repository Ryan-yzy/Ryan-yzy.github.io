// Geometry lesson for the two position snapshots in R1-2609325.
// The two-angle parameterization is fitted to the workbook, not an orbit propagator.
function constellationLesson() {
 const R=6378, r=6978, rad=Math.PI/180, sin=Math.sin,cos=Math.cos;
 const rows=[[2,3,5,6,4,8,7],[2,4,6,5,3,7,8]], signs=[[0,0],[-1,0],[-.5,1],[.5,1],[1,0],[.5,-1],[-.5,-1]];
 const pos=(b,g,R0=r)=>[R0*cos(b*rad)*cos(g*rad),R0*sin(b*rad),R0*cos(b*rad)*sin(g*rad)];
 const fmt=(x,p=3)=>(Math.abs(x)<1e-8?0:x).toFixed(p).replace('-','−'), deg=x=>String(x).replace('-','−')+'°', xyz=a=>'('+a.map(x=>fmt(x)).join(', ')+')';
 const psi=v=>Math.acos(Math.min(1,Math.max(-1,v[0]/Math.hypot(...v))));
 const node=$('orbitSpace'),cv=$('orbCanvas'),ctx=cv.getContext('2d');
 let star=3,view='local',az=8,el=42,drag=null,hits=[],frame=0;
 const cases=[0,1].map(i=>{
  const a=i?4:8,J=i?4:2,pts=S[i].concat(DATA.extra[i]),seen=new Set();let max=0;
  for(let m=-J;m<=J;m++)for(let k=-J+Math.abs(m)/2;k<=J-Math.abs(m)/2;k++){
   const v=pos(a*k,a*m),ds=pts.map(p=>dist(p,v)),d=Math.min(...ds);
   seen.add(ds.indexOf(d));max=Math.max(max,d);
  }
  return {a,J,pts,max,matched:seen.size,q:i?90:45,m:i?45:22,n:i?20:40};
 });
 const mark=(id,s)=>$(id).innerHTML=s;
 const skyColors={sun:'#ffc269',blue:'#68c4ff',earth:'#52efd0'};
 for (let id of ['starId','starInverse','starCalc','starLength']){
   mark(id,range(7).map(j=>'<button data-star="'+j+'" aria-label="选择卫星 S'+j+'">S'+j+'</button>').join(''));
   $(id).onclick=e=>{if(e.target.dataset.star!=null)pick(+e.target.dataset.star)};
 }
 function pick(j){star=j;update()}
 $('satTable').onclick=e=>{let row=e.target.closest('[data-j]');if(row)pick(+row.dataset.j)};
 function resizeCanvas(){
  const w=Math.max(260,node.clientWidth),h=node.clientHeight||370,dpr=Math.min(2,window.devicePixelRatio||1);
  if(cv.width!==Math.round(w*dpr)||cv.height!==Math.round(h*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr)}
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);return [w,h];
 }
 function paint(){
  const [w,h]=resizeCanvas(),{a,n,pts}=cases[scene],globe=view==='earth',flat=view==='flat',small=w<460;
  const ca=cos(az*rad),sa=sin(az*rad),ce=cos(el*rad),se=sin(el*rad),cx=w/2,cy=h/2;
  const k=globe?Math.min(w-42,h-42)/2/r:flat?Math.min(w-38,h-38)/4200:
   Math.min((w-28)/(scene?1910:3610),(h-47)/((scene?1740:3220)*se+(scene?785:990)*ce));
  let xc=flat||globe?0:scene?6635:6550;
  const project=([x,y,z])=>{
   const U=y*ca+z*sa,V=z*ca-y*sa;
   return flat?[cx+y*k,cy-z*k,x]:[cx+U*k,cy-((x-xc)*ce+V*se)*k,x*se-V*ce];
  };
  const drawPath=(ps,col,wd=1,fill='',dash=[])=>{
   if(!ps.length)return;
   ctx.beginPath();ctx.moveTo(ps[0][0],ps[0][1]);for(let i=1;i<ps.length;i++)ctx.lineTo(ps[i][0],ps[i][1]);
   if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
   if(col){ctx.lineWidth=wd;ctx.strokeStyle=col;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([])}
  };
  function disk([u,v],radius,color){ctx.beginPath();ctx.arc(u,v,radius,0,Math.PI*2);ctx.fillStyle=color;ctx.fill()}
  function textAt([u,v],str,col='#d8f4ff',size=12,align='center'){
   ctx.save();ctx.font='600 '+size+'px Arial,sans-serif';ctx.textAlign=align;ctx.textBaseline='middle';ctx.lineJoin='round';ctx.strokeStyle='#07182e';ctx.lineWidth=3;ctx.strokeText(str,u,v);ctx.fillStyle=col;ctx.fillText(str,u,v);ctx.restore();
  }
  let coords=S[scene].map(project),gp=S[scene].map(s=>project(s.map(q=>q*R/Math.hypot(...s))));
  // Finite set of stars on the night sky, constant during rotation.
  for(let i=1;i<=96;i++)disk([(i*7717.43)%w,(i*929.7163)%h],i%7?.55:1,'#9bcaff4d');
  const earth=project([0,0,0]),radius=R*k;
  if(!flat){
   let grad=ctx.createRadialGradient(earth[0]-.21*radius,earth[1]-.52*radius,0,earth[0],earth[1],radius);
   grad.addColorStop(0,'#164d79');grad.addColorStop(.75,'#103557');grad.addColorStop(.987,'#10365c');grad.addColorStop(1,'#26759d');
   ctx.save();ctx.shadowBlur=13;ctx.shadowColor='#3191ce88';disk(earth,radius,grad);ctx.restore();
   function curve(fn,start,end,step,c,width){
    let path=[];for(let t=start;t<end+.00001;t+=step){
     let p=project(fn(t));if(p[2]>=0)path.push(p);else if(path.length){drawPath(path,c,width);path=[]}
    }drawPath(path,c,width);
   }
   const surface=(lon,lat)=>[R*cos(lon*rad)*cos(lat*rad),R*sin(lon*rad)*cos(lat*rad),R*sin(lat*rad)];
   const lim=globe?180:28,stride=globe?15:scene?2:4;
   for(let i=-lim;i<lim+.001;i+=stride){
    const c=i===0?'#65b2db69':'#6eadd237',d=globe?3:1;
    curve(t=>surface(i,t),globe?-90:-30,globe?90:30,d,c,.85);
    if(Math.abs(i)<90)curve(t=>surface(t,i),-lim,lim,d,c,.85);
   }
  }else{
   for(let i=-4;i<=4;i++){
    let x=cx+i*500*k,y=cy-i*500*k;
    drawPath([[x,5],[x,h-5]],i?'#31516b':'#6890a8',.7);
    drawPath([[6,y],[w-6,y]],i?'#31516b':'#6890a8',.7);
   }textAt([w-16,cy-12],'+Y');textAt([cx+15,12],'+Z');
  }
  // Ground ROI is the actual perimeter through the outer row of beam centres.
  let outline=P.slice(N(n-1),N(n)).map(project);
  drawPath(outline,'#4cdec8',1.35,'#1cdac624',[4,3]);
  if(!globe){
   for(let i=3;i<n;i+=n/5)drawPath(P.slice(N(i-1),N(i)).map(project),'#4cdec844',.8,'#1cdac605');
   for(let i=0;i<6;i++)drawPath([gp[0],outline[i*(n-1)]],'#60f4df55',.8);
  }
  if(globe){let path=[];for(let t=0;t<=360;t+=2){
   const p=project(pos(t,0));if(p[2]>=0||Math.hypot(p[0]-cx,p[1]-cy)>radius)path.push(p);
   else if(path.length){drawPath(path,'#a2d4ff88',1);path=[]}
  }drawPath(path,'#a2d4ff88',1)}
  if(!globe){
   const spread=scene?1.88:1.85;
   for(let m=-1;m<=1;m++)drawPath(range(61).map(i=>project(pos((i/30-1)*a*spread,m*a))),'#7fc5ff87',1.1,'',[4,4]);
  }
  if($('extras').checked)for(let p of pts.slice(7)){
   let pt=project(p);if(pt[2]>0||flat)disk(pt,globe?1.4:2.7,'#93a7bfbb');
  }
  let hilite=skyColors.sun;
  if($('traces').checked&&!flat)for(let j=0;j<7;j++){
   drawPath([gp[j],coords[j]],j===star?'#ffcd808a':'#68cae277',j===star?1.45:1,'',[3,3]);
   disk(gp[j],globe?1.4:3,j===star?hilite:skyColors.earth);
  }
  if(!flat){
   disk(gp[0],globe?1.8:3.5,skyColors.earth);
   if(!globe)textAt([gp[0][0]+11,gp[0][1]+11],'P',skyColors.earth,12);
  }
  if(star!==0)drawPath([coords[0],coords[star]],hilite,2);
  if(!globe&&!flat)drawPath([gp[0],coords[star]],'#ffdca3',1.35,'',[6,4]);
  if(globe){
   const s0=coords[0];drawPath([earth,s0],'#54e6dd88',1,'',[5,4]);disk(earth,3,'#daedff');
   textAt([cx-12,cy+4],'O');textAt([cx-10,(cy+s0[1])/2],'Rᴇ','#94d8fa',11,'right');
  }
  hits=[];
  let order=range(7).sort((i,j)=>coords[i][2]-coords[j][2]).filter(j=>j!==star).concat(star);
  const shown=[];for(let j of order){
    let [x,y]=coords[j],sel=star===j,color=sel?hilite:skyColors.blue;
    if(x<0||x>w||y<0||y>h)continue;
    hits.push({x,y,j});
    if(globe){disk([x,y],sel?4:2,color);continue}
    let z=small?.72:1;
    ctx.save();ctx.translate(x,y);ctx.scale(z,z);ctx.rotate(-.32);
    disk([0,0],19,sel?'#ffb13c25':'#43adff19');
    ctx.strokeStyle=color;ctx.lineWidth=1;ctx.fillStyle='#122c49';
    for(let a of [-12,5]){ctx.fillRect(a,-3,7,6);ctx.strokeRect(a,-3,7,6);ctx.fillStyle=color;ctx.fillRect(a+3,-3,.7,6);ctx.fillStyle='#122c49'}
    ctx.fillStyle=color;ctx.fillRect(-4,-5,8,10);ctx.fillRect(-1,4,2,4);ctx.restore();
    const d=small?14:17;
    const opts=[[0,-d],[0,d+2],[d+6,0],[-d-6,0],[d,-d],[-d,-d],[-d,d],[d,d]];
    const target=opts.map(([dx,dy])=>[x+dx,y+dy]).find(([u,v])=>u>11&&u<w-11&&v>9&&v<h-9&&
      coords.every(([x0,y0],l)=>j===l||Math.abs(x0-u)>20||Math.abs(y0-v)>13)&&
      (!flat?gp.every(([x0,y0])=>Math.abs(x0-u)>11||Math.abs(y0-v)>9):true)&&
      shown.every(([x0,y0])=>Math.abs(x0-u)>21||Math.abs(y0-v)>13))||[x,y-d];
    shown.push(target);textAt(target,'S'+j,sel?hilite:'#eefaff',small?11:13);
  }
  if(globe){let [x,y]=coords[star];textAt([x+16,Math.max(11,y-8)],'S'+star,hilite,12)}
  if(!flat){
   const origin=[42,h-43],d=24,off=project([0,0,0]),axisLabels=[];
   for(let j=0;j<3;j++){
    const v=project([+(j===0),+(j===1),+(j===2)]),dx=(v[0]-off[0])/k,dy=(v[1]-off[1])/k,c=['#ffb785','#80dfce','#8cc3ff'][j];
    const a=Math.atan2(dy,dx),len=Math.hypot(dx,dy);
    const where=[0,.49,-.49,.98,-.98].map(t=>[origin[0]+33*cos(a+t),origin[1]+33*sin(a+t)]).find(([x,y])=>axisLabels.every(([s,t])=>Math.hypot(s-x,t-y)>14));
    const end=[origin[0]+dx*d,origin[1]+dy*d];
    drawPath([origin,end],c,1.65);
    if(where){axisLabels.push(where);if(len<.4||Math.hypot(where[0]-end[0],where[1]-end[1])>17)drawPath([end,where],c,.7,'',[1.5,2]);textAt(where,'XYZ'[j],c,11)}
   }
   disk(origin,2,'#d2e4f9');
  }
  let unit=globe?2000:scene&&!flat?250:500;
  drawPath([[w-15-unit*k,h-17],[w-15,h-17]],'#b2cde2',1.6);
  textAt([w-14,h-29],unit+' km','#cde7f7',11,'right');
  let detail=flat?'沿 +X 向地心观察，S0 与 P 重合。横轴为 Y，纵轴为 Z。':globe?'地球和卫星按真实半径比例绘制。O 是地心，虚线沿中央星半径，浅蓝弧为参考圆截线。':'拖动旋转，点选卫星。橙色实线连接 S0 与所选星，浅黄虚线连向地面中心 P。蓝色弧线辅助辨认三行位置。';
  if(star===0&&!globe&&!flat)detail='S0 位于 P 正上方，连线长 600 km。拖动旋转，选择其他卫星对比斜距。';
  if(!globe&&!flat&&star!==0&&!$('traces').checked)detail='拖动旋转，点选卫星。橙色实线为星间距离，浅黄虚线为所选星到地面中心 P 的斜距。';
  txt('viewHelp',detail);
  txt('orbScale',flat?'Y–Z 平面':'视角 '+Math.round(el)+'°');
  cv.setAttribute('aria-label',(scene?'稠密':'稀疏')+'星座，已选 S'+star+'。'+detail);
 }
 function refresh(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;if(section===0)paint()})}
 function moveTo(x,y){az=x;el=Math.min(85,Math.max(18,y));refresh()}
 node.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  drag={x:e.clientX,y:e.clientY,a:az,b:el,id:e.pointerId};node.setPointerCapture(e.pointerId);
 });
 node.addEventListener('pointermove',e=>{
   if(!drag||drag.id!==e.pointerId||view==='flat')return;
   let dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>4)moveTo(drag.a+dx*.46,drag.b-dy*.37)
 });
 node.addEventListener('pointerup',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6){
   let b=node.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;
   let ds=hits.map(p=>Math.hypot(p.x-x,p.y-y)),d=Math.min(...ds);if(d<24)pick(hits[ds.indexOf(d)].j);
  }drag=null;
 });
 node.addEventListener('pointercancel',()=>drag=null);node.addEventListener('lostpointercapture',()=>drag=null);
 node.onkeydown=e=>{if(/^[0-6]$/.test(e.key))pick(+e.key);if(e.key.startsWith('Arrow')&&view!=='flat'){e.preventDefault();moveTo(az+({'ArrowLeft':-10,'ArrowRight':10}[e.key]||0),el+({'ArrowUp':5,'ArrowDown':-5}[e.key]||0))}};
 function reset(){az=view==='earth'?24:8;el=view==='earth'?43:42;refresh()}
 seg('perspective','local',v=>{view=v;node.classList.toggle('flatMode',view==='flat');$('traces').disabled=view==='flat';reset()});
 $('homeCamera').onclick=()=>{view='local';$('perspective').querySelector('button').click()};
 $('extras').onchange=()=>{refresh();projection()};
 $('traces').onchange=refresh;
 function projection(){
  const {a,pts,n}=cases[scene],w=460,h=350,cx=240,cy=166,k=.073;
  const at=p=>[cx+k*p[1],cy-k*p[2]];
  let s='';
  for(let i=-2;i<=2;i++){
   let x=cx+i*73,y=cy-i*73;
   s+=line(x,13,x,320,i?'#dae7ee':'#94b1c7')+line(cx-153,y,cx+153,y,i?'#dae7ee':'#94b1c7');
   s+=label(x,340,i*1000,'#50677c',14)+label(cx-160,y+5,i*1000,'#50677c',14,'end');
  }
  s+=label(cx+165,cy-9,'Y',navy,15)+label(cx+15,16,'Z',navy,15);
  s+=poly(P.slice(N(n-1),N(n)).map(at),'#91dfd824','#13968a',1.6,'5 4');
  if($('extras').checked)for(let p of pts.slice(7))s+=dot(...at(p),3.4,'#91a6be');
  for(let i of [-1,0,1])s+='<polyline points="'+range(41).map(j=>pair(at(pos((j-20)*a/13,i*a)))).join(' ')+'" fill="none" stroke="#3784cb" stroke-width="1.4" stroke-dasharray="5,4"/>';
  S[scene].forEach((p,j)=>{let [x,y]=at(p);s+=dot(x,y,12.3,star===j?'#c2600d':blue,'#fff',1.6)+label(x,y+4.5,'S'+j,'#fff',13,'middle',650)});
  svg('satViz',w,h,'附件坐标投影，沿 Y 和 Z 的距离，单位千米',s);
  txt('yzNote','坐标单位为 km。绿色虚线圈出 '+n+' 层地面区域。蓝色虚线连接几何上同一行的位置，灰点为其余候选星。两种场景共用比例尺。')
 }
 function ringFig(){
  const {q,a}=cases[scene],C=[176,154],D=126,angle=t=>[C[0]+D*Math.cos(t*rad),C[1]-D*Math.sin(t*rad)],p=angle(0),z=angle(a);
  let s=dot(...C,D,'#eff8fd','#428cc8',1.5)+dot(...C,D*R/r,'#d4eaf5','#8fc4dd',1);
  s+=line(...C,...p,'#105d8d',1.3)+line(...C,...z,'#105d8d',1.3);
  s+='<path d="M '+pair(p)+' A126 126 0 0 0 '+pair(z)+'" fill="none" stroke="#f39332" stroke-width="5"/>';
  for(let i=0;i<q;i++)s+=dot(...angle(i*a),i<2?4.4:q===90?2.5:3.2,i<2?'#c75e0c':blue,'#fff',.8);
  s+=dot(...C,3,navy)+label(166,169,'O',navy,13)+label(160,90,'地球','#557993',15)+label(236,174,'轨道半径',navy,14);
  let pt=angle(a/2);
  s+=line(...pt,337,99,'#cc6a19',1.2)+label(336,89,'α = '+a+'°','#ad5104',17,'middle',650);
  s+=label(204,306,'一圈 '+q+' 颗  ·  '+q+' 段间隔',navy,15);
  svg('orbitRing',400,320,'单个轨道面有 '+q+' 颗卫星，角间隔 '+a+' 度',s);
 }
 function triangles(){
  function tri(x,y,hyp,below,right,t){
   const u=x+135,v=y-77;
   return poly([[x,y],[u,y],[u,v]],'#e8f8f7','#168886',1.7)+line(x,y,u,v,blue,2.4)+
    '<path d="M '+(u-9)+' '+y+'v-9 h9" fill="none" stroke="#56808a"/>'+
    '<path d="M '+(x+35)+' '+y+' a 35 35 0 0 0 -4.6 -17.4" fill="none" stroke="#b65f22" stroke-width="1.5"/>'+
    label(x+56,y-10,t,'#ac570c',16)+label(x+62,y-52,hyp,blue,18)+label(x+71,y+21,below,'#10645f',17)+label(x+151,y-32,right,'#10645f',17);
  }
  svg('triangles',380,137,'先把 r 分成 y 和投影长度 ρ，再把 ρ 分成 x 和 z',tri(8,102,'r','ρ','|y|','|β|')+tri(207,102,'ρ','x','|z|','|γ|'));
 }
 function update(){
  const {a,m,q,pts,n,max,matched}=cases[scene],arr=S[scene],v=arr[star],b=signs[star][0]*a,g=signs[star][1]*a,ideal=pos(b,g),rho=r*cos(b*rad);
  const p=psi(v),angle=fmt(p/rad),D=dist(P[0],v),L=dist(v,arr[0]),j=star;
  txt('satTotal',num(m*q));txt('satAngle',a+'°');txt('satTier',n+' 层');
  txt('deployHint',m+' 个轨道面，每轨 '+q+' 颗。附件列出 '+pts.length+' 颗局部候选星，表 10 从中标出 7 颗。S0 到 S4 的直线距离约 '+fmt(dist(arr[0],arr[4]),1)+' km。');
  txt('countFormula','T = M × Q = '+m+' × '+q+' = '+num(m*q)+' 颗');
  txt('angleFormula','α = 360° / Q = 360° / '+q+' = '+a+'°');
  txt('psiNow',angle+'°');txt('chordNow',fmt(L,1)+' km');txt('slantNow',fmt(D,1)+' km');
  all('button[data-star]').forEach(el=>el.setAttribute('aria-pressed',String(+el.dataset.star===star)));
  mark('angleRows','<div class="angleRow"><span>上行</span><b>S2、S3</b><span>β = −'+a/2+'°、+'+a/2+'°</span><span>γ = +'+a+'°</span></div><div class="angleRow"><span>中行</span><b>S1、S0、S4</b><span>β = −'+a+'°、0°、+'+a+'°</span><span>γ = 0°</span></div><div class="angleRow"><span>下行</span><b>S6、S5</b><span>β = −'+a/2+'°、+'+a/2+'°</span><span>γ = −'+a+'°</span></div>');
  const rs=rows[scene][star],actualRho=Math.hypot(v[0],v[2]);
  const betaRead=Math.atan2(v[1],actualRho)/rad,gammaRead=Math.atan2(v[2],v[0])/rad;
  const where=j===0?'中央星位于正 X 轴上，两个角都为零。':(g?'它在'+(g>0?'上':'下')+'方一行，沿 Y 的方向相对中央星错开半个标称角间隔。':'它与中央星在同一行，沿 Y 的方向相差一个标称角间隔。');
  mark('inverseValues','<p><strong>S'+j+' · 附件第 '+rs+' 行</strong>　(x, y, z) = '+xyz(v)+' km</p><div class="math">ρ = √[('+fmt(v[0])+')² + ('+fmt(v[2])+')²] ≈ '+fmt(actualRho)+' km<br>β = atan2('+fmt(v[1])+', '+fmt(actualRho)+') ≈ '+fmt(betaRead,5)+'°<br>γ = atan2('+fmt(v[2])+', '+fmt(v[0])+') ≈ '+fmt(gammaRead,5)+'°</div><p>'+where+' 取 β = '+deg(b)+'、γ = '+deg(g)+'，下一步把它们代回坐标公式。</p>');
  mark('workedValues','<p><strong>S'+j+' · 第 '+rs+' 行</strong>　β = '+deg(b)+'，γ = '+deg(g)+'</p><div class="math">y = 6978 sin('+deg(b)+') ≈ '+fmt(ideal[1])+' km<br>ρ = 6978 cos('+deg(b)+') ≈ '+fmt(rho)+' km<br>x = ρ cos('+deg(g)+') ≈ '+fmt(ideal[0])+' km<br>z = ρ sin('+deg(g)+') ≈ '+fmt(ideal[2])+' km</div><p>反推坐标（km）<br><b>'+xyz(ideal)+'</b></p><p>附件坐标（km）<br><b>'+xyz(v)+'</b></p><p class="mini">两点相距约 '+fmt(1000*dist(v,ideal),2)+' m。附件的 X 分量通常只保留到 0.01 km，显示时末尾补零便于对比。</p>');
  txt('coordSource','当前工作表为 '+(scene?'Satellite Locations (45 x 90)':'Satellite Location (22 x 45)')+'。卫星编号按表 10 排列，附件第 1 行是表头。X、Y、Z 取附件数据，β、γ 是反推出的标称角。点击任意行可切换验算对象。');
  mark('satTable',arr.map((p,j)=>'<tr data-j="'+j+'" class="'+(j===star?'selectedStar':'')+'"><td><button aria-label="验算 S'+j+'">S'+j+'</button></td><td>'+rows[scene][j]+'</td><td>'+deg(signs[j][0]*a)+'</td><td>'+deg(signs[j][1]*a)+'</td>'+p.map(v=>'<td>'+fmt(v)+'</td>').join('')+'<td>'+fmt(psi(p)/rad)+'°</td><td>'+fmt(dist(p,arr[0]))+'</td></tr>').join(''));
  txt('allResidual','当前场景共匹配 '+matched+' / '+pts.length+' 个不同的附件坐标，最大位置残差约 '+fmt(max*1000,2)+' m。');
  txt('psiEq','S0 与 S'+j+' 的夹角约为 '+angle+'°');
  txt('chordEq','≈ '+fmt(2*r*sin(p/2),2)+' km');txt('arcEq','≈ '+fmt(R*p,2)+' km');txt('slantEq','≈ '+fmt(D,2)+' km');
  txt('whyAngle','当前选择 S'+j+'。'+(j===0?'S0 与自身相距 0 km，星下点就是 P，到 P 的斜距为 600 km。':(g?'两个方向同时偏移，ψ 约为 '+angle+'°，比 '+a+'° 大。':'因为 γ 为 0，ψ 等于 |β|，约为 '+a+'°。'))+' 比较 S4 和 S3，星间直线距离分别为 '+fmt(dist(arr[4],arr[0]),1)+' km 和 '+fmt(dist(arr[3],arr[0]),1)+' km。');
  projection();ringFig();triangles();paint()
 }
 return {update,selectStar:pick}
}
