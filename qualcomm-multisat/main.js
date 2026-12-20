'use strict';
const $=id=>document.getElementById(id), all=sel=>[...document.querySelectorAll(sel)];
const icons={
 file:'<path d="M14 2.5H6a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8.5zM14 3v6h6M8 13h8M8 17h6"/>',
 play:'<path d="M6 3.8 20 12 6 20.2Z" fill="currentColor"/>',
 menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
 layers:'<path d="m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"/>',
 grid:'<path d="m12 1 5 3v6l-5 3-5-3V4zM7 10l-5 3v6l5 3 5-3v-6M17 10l5 3v6l-5 3-5-3"/>',
 sat:'<g transform="rotate(-42 12 12)"><rect x="8" y="8" width="8" height="8" rx="1.3"/><path d="M8 10H1v5h7M16 10h7v5h-7M4.5 10v5M19.5 10v5M12 8V6M8 4q4 5 8 0M10 19q2-2 4 0M8 22q4-4 8 0"/></g>',
 hop:'<path d="M2 12h4l3-8 5 16 3-8h5"/><circle cx="20" cy="5" r="2"/>',
 signal:'<path d="M6 5C1.3 9 1.3 15 6 19M9 8a5.5 5.5 0 0 0 0 8M18 5c4.7 4 4.7 10 0 14M15 8a5.5 5.5 0 0 1 0 8"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/>',
 expand:'<path d="M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6"/>',
 table:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 10v10M15 10v10"/>'
};
all('i[data-icon]').forEach(el=>el.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">'+icons[el.dataset.icon]+'</svg>');


const R=6371,H=6971,pi=Math.PI,deg=pi/180,rt=Math.sqrt(3),{cos,sin,atan2,hypot,abs,max,min,sqrt}=Math
const L30=R*(Math.acos(R/H*cos(pi/6))-pi/6),elev=s=>atan2(H*cos(s/R)-R,H*sin(s/R))/deg
const teal='#008488',blue='#176ac3',amber='#d97818',navy='#153854',grey='#557088'
const txt=(id,v)=>$(id).textContent=v,html=(id,v)=>$(id).innerHTML=v,fmt=(v,d=2)=>v.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d}),num=v=>fmt(v,0),seq=n=>Array.from({length:n},(_,i)=>i)
const S={tab:0,old:0,n:30,step:0,sat:1,uv:0,round:0,align:0,cell:[4,0]}
const D=()=>S.old?200:25.58, ref=()=>S.old?4:30, nreg=n=>1+3*n*(n+1),corner=(n,d)=>d*sqrt(n*n+n+1/3)
const polar=(i,r,x=0,y=0,offset=0)=>[x+r*cos(i*pi/3+offset),y+r*sin(i*pi/3+offset)]
const xy=(q,r,d=1)=>[(q+r/2)*d,r*rt/2*d],hx=(q,r)=>max(abs(q),abs(r),abs(q+r))
function coords(n){let q=n+1,r=n;return [[0,0],...seq(6).map(()=>{const a=[q,r];[q,r]=[-r,q+r];return a})]}
function eachCell(n,fn){for(let q=-n;q<=n;q++)for(let r=max(-n,-n-q);r<=min(n,n-q);r++)fn(q,r,hx(q,r))}
function stats(id,vals){html(id,vals.map(([a,b,c=''])=>`<div><small>${a}</small><b>${b} <i>${c}</i></b></div>`).join(''))}
function press(id,v){all('#'+id+' button[data-i]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.i===v))}
function group(id,fn){$(id).onclick=e=>{const b=e.target.closest('button[data-i]');if(!b)return;let v=+b.dataset.i;press(id,v);fn(v)}}
function value(id,v,suffix='',digits=0){const el=$(id);el.value=v;el.style.setProperty('--pct',100*(v-el.min)/(el.max-el.min)+'%');txt(id+'O',fmt(v,digits)+suffix)}
const svg=(id,w,h,title,items)=>html(id,`<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${title}">${items}</svg>`)
const line=(x,y,X,Y,c=navy,w=2,d='')=>`<line x1="${x}" y1="${y}" x2="${X}" y2="${Y}" stroke="${c}" stroke-width="${w}" stroke-dasharray="${d}" stroke-linecap="round"/>`
const dot=(x,y,r,c,stroke="none",w=1,d='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${stroke}" stroke-width="${w}" stroke-dasharray="${d}"/>`
const poly=(ps,fill,c='none',w=1)=>`<polygon points="${ps.join(' ')}" fill="${fill}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>`
const label=(x,y,t,c=navy,f=17,a='middle',b=570)=>`<text x="${x}" y="${y}" fill="${c}" font-size="${f}" text-anchor="${a}" font-weight="${b}">${t}</text>`
const hex=(x,y,r,fill,c,w=1,off=pi/6)=>poly(seq(6).map(i=>polar(i,r,x,y,off)),fill,c,w)
const keys=(id,items)=>html(id,items.map(([x,c])=>`<span><b class="dot" style="background:${c}"></b>${x}</span>`).join(''))
function bird(x,y,k=1){return `<g transform="translate(${x} ${y}) scale(${k})"><g fill="#275a9e" stroke="#112e51" stroke-width="1.5"><rect x="-73" y="-11" width="48" height="22" rx="1.5"/><rect x="25" y="-11" width="48" height="22" rx="1.5"/></g>${[-1,1].map(j=>seq(3).map(i=>line(j*(37+i*12),-10,j*(37+i*12),10,'#8ac0ed',1.3)).join('')+line(26*j,0,72*j,0,'#8ac0ed',1)+line(16*j,0,24*j,0,'#5f7799',5)).join('')}<rect x="-17" y="-16" width="34" height="30" rx="4" fill="#efa747" stroke="#855626" stroke-width="1.6"/><path d="M-12 14 Q0 31 12 14Z" fill="#e7f5ff" stroke="#446383" stroke-width="2"/>${line(0,15,0,25,navy,2)}${dot(0,25,3,teal)}</g>`}
function dimension(x,X,y,s,c){
 return line(x,y,X,y,c,2)+[x,X].map(a=>line(a,y-6,a,y+6,c)).join('')+label((x+X)/2,y-10,s,c,19)
}
function groundPic(){
 const {n,old,step}=S,d=D(),s=n*d,m=corner(n,d),a=old?'宽小区':'区域'
 let g='',legend=[],title=''
 if(step===0){
  title='星下点 · 3 dB 波束轮廓'
  g=poly([[300,58],[168,277],[432,277]],'#25b6b520')+line(300,58,168,277,teal,2.4)+line(300,58,432,277,teal,2.4)+line(300,63,300,277,blue,1.6,'6 5')+bird(300,37,.95)+label(389,40,'36 × 36',navy,18,'start')
  g+=`<path d="M 268 111 Q 300 130 332 111" fill="none" stroke="${amber}" stroke-width="3"/>`+line(337,112,405,90,amber,1.4)+label(414,93,'2.82°',amber,20,'start')
  g+=line(137,58,137,277,grey,1.5)+line(127,58,163,58,grey,1.5)+line(127,277,161,277,grey,1.5)+label(125,173,'600 km',navy,19,'end')
  g+=`<path d="M6 317 Q300 214 594 317 V353 H6Z" fill="#d5eafa"/><path d="M6 317 Q300 214 594 317" stroke="#397bb2" fill="none" stroke-width="2.8"/>`
  g+=`<ellipse cx="300" cy="277" rx="132" ry="23" fill="#26aca346" stroke="${teal}" stroke-width="2.4"/>`+dot(300,277,5,teal)+label(314,256,'星下点',teal,18,'start')
  g+=dimension(168,432,336,'29.54 km',navy)
  legend=[['半功率波束宽度',amber],['星下点直径',teal],['示意图，角度已放大',grey]]
 }else if(step===1){
  title=old?'200 km 宽小区间距':'从直径到相邻中心距'
  const r=88,l=r*rt,x=300-l/2,y=188
  for(let j=-1;j<2;j++)for(let i=-2;i<=2;i++){
   let u=x+l*(i+(j?0.5:0)),v=y+j*1.5*r
   if(j===0&&(i===0||i===1))continue
   g+=hex(u,v,r,'#dcedf47d','#b8cfde',1.2)
  }
  for(let i=0;i<2;i++){
   let u=x+l*i,c=i?teal:blue
   g+=hex(u,y,r,i?'#bfeeea':'#c6e2ff',c,2.1)+dot(u,y,r,'none',c,1.8,'5 4')+dot(u,y,5,c)+label(u,y+30,i?'B':'A',c,20)
  }
  g+=line(x,y,x+l,y,amber,3)+line(x,y,300,y-r/2,blue,2.3)+line(300,y-r/2,300,y,grey,1.7,'5 4')
  g+=line(x,74,x,177,grey,1.3,'4 5')+line(x+l,74,x+l,177,grey,1.3,'4 5')+dimension(x,x+l,72,d+' km',amber)
  g+=label(300,321,old?'宽小区的外接圆半径 115.47 km':'3 dB 半径 14.77 km',navy,19)
  legend=[[old?'宽小区 A':'区域 A',blue],[old?'宽小区 B':'区域 B',teal],['中心距 D',amber]]
 }else{
  title=step===2?'完整六角网格 · '+num(nreg(n))+' 个'+a:'网格边缘与 30° 仰角边界'
  const k=154/(step===2?m:max(m,L30)),cx=300,cy=178
  if(step===3)g+=dot(cx,cy,L30*k,'#ffe7c481',amber,2,'6 4')
  eachCell(n,(q,r,h)=>{const [x,y]=xy(q,r,d*k)
   g+=hex(cx+x,cy+y,d*k/rt,h===n?teal:`hsl(${202-h*16/n},62%,${77+9*h/n}%)`,'#fff',min(1,d*k*.09))
  })
  g+=dot(cx,cy,4,blue,'white',1.3)+line(cx,cy,cx+s*k,cy,navy,2,'4 4')+dot(cx+s*k,cy,4.7,navy,'#fff',1.5)
  g+=label(25,96,'外圈中心',grey,17,'start')+label(25,124,fmt(s,1)+' km',navy,21,'start')
  g+=label(575,249,step===2?'最外环':'30° 边界',grey,17,'end')+label(575,277,step===2?6*n+' 个':'853.47 km',step===2?teal:amber,20,'end')
  if(step===3)g+=dot(cx,cy,L30*k,'none',amber,2.2,'6 4')
  legend=[['星下点',blue],['第 '+n+' 环',teal],step===3?['30° 仰角边界',amber]:['角方向中心距',navy]]
 }
 txt('mapTitle',title);svg('regionMap',600,357,title,g);keys('regionKey',legend)
}


function renderGround(){
 const {n,old,step}=S,d=D(),s=n*d,m=corner(n,d),a=old?'宽小区':'区域'
 document.querySelector('#p0 h2').textContent=old?'200 km 和 25.58 km 量的是同一种间距吗？':'25.58 km 量的是哪一段？';press('walk',step);press('scene',old);value('tiers',n)
 html('intro',old?'前稿按 <strong>200 km 的宽小区中心距</strong>放置小区，再到卫星 UV 平面布置窄波束。对比用的窄波束直径不决定宽小区尺寸。':'高通用星下点的 3 dB 波束直径推算<strong>两个相邻六边形区域的中心距</strong>。两点之间相隔 25.58 km。沿这个间距向外铺 30 圈，可以得到 2,791 个区域。')
 const desc=[
 ['先算星下点的半功率直径','以 600 km 低轨卫星、36 × 36 阵列为例。半功率波束宽度（HPBW）为 2.82°，从波束中心到一侧边界要用半角 1.41°。在星下点用局部平面近似。','2 × 600 × tan(1.41°) ≈ 29.54 km'],
 old?['旧稿直接给出宽小区间距','旧网页采用的 200 km 来自前稿图 11.1-3。一个宽小区可以包含多个窄波束。图中的外接圆描述小区几何。','D = 200 km　　D / √3 ≈ 115.47 km']:['在 3 dB 圆内画正六边形','3 dB 圆半径为 14.77 km。六边形中心到一条边的距离等于半径乘 cos 30°。相邻两个区域共用一条边，中心距是这个距离的两倍。','D = 29.54 × √3 / 2 ≈ 25.58 km'],
 ['中心单独计数，再向外逐环相加','第 1 环增加 6 个，第 2 环增加 12 个，第 n 环增加 6n 个。这里 n 不含中心，和高通原图中 30 层对应 2,791 个的计数一致。',`N = 1 + 3 × ${n} × ${n+1} = ${num(nreg(n))}`],
 ['用球面几何检查最外层','从星下点向外走到一处最远的'+a+'中心，再延伸到六边形最远顶点，分别计算仰角。橙色虚线表示最低仰角 30° 对应的圆。',`中心 ${fmt(elev(s))}°　　最远顶点 ${fmt(elev(m))}°`]
 ][step]
 txt("rTitle",desc[0]);txt("rText",desc[1]);html("rMath",desc[2]);$('back').disabled=step===0;txt('nextStep',step===3?'从头看':'下一步')
 stats('ringCounts',[[a+'总数',num(nreg(n))],['中心距',d,'km'],['最远顶点仰角',fmt(elev(m)),'°']])
 groundPic()
 const lim=max(L30,s,m)*1.04,k=461/lim
 let g=''
 ;[['外圈中心',s,blue],['最远顶点',m,teal]].forEach(([title,v,c],i)=>{
 let y=68+i*94;g+=label(24,y-19,title,navy,18,'start')+label(485,y-19,`${fmt(v)} km  ·  ${fmt(elev(v))}°`,c,18,'end')+line(25,y,485,y,'#d9e6ef',11)+line(25,y,25+v*k,y,c,11)})
 const x=25+L30*k
 g+=line(x,56,x,192,amber,2.5,'5 4')+label(x,218,'30° · 853.47 km',amber,17,x<195?'start':'end')
 svg('edgeChart',510,235,'外圈中心和最远顶点的距离',g)
 txt('edgeTitle',`最远顶点相距 ${fmt(m)} km，仰角 ${fmt(elev(m))}°`);txt('edgeNote',`${old?'前次宽小区':'校准区域'}布局取 ${n} 圈、间距 ${d} km，最远顶点${m<=L30?'在边界以内':'越过边界'} ${fmt(abs(m-L30))} km。`+(n===ref()?(old?'这解释了旧网页中约 28° 的由来。旧图注标注 30°，未说明如何处理网格超出边界的部分。':'30° 圆内仍有部分面积位于六边形网格以外。'):'当前环数为探索取值。'))
}
let playTimer
function pause(){clearInterval(playTimer);playTimer=null;txtPlay('自动演示')}
function txtPlay(t){$('play').querySelector('span').textContent=t;$('play').querySelector('i').hidden=!!playTimer}
function toStep(i){pause();S.step=(i+4)%4;renderGround()}
function preset(i){pause();S.old=i;$('satN').max=$('tiers').max=i?9:40;S.n=ref();S.step=i?2:0;renderGround();if(S.tab===1)renderSat()}
group('scene',preset);group('satScene',preset);group('walk',toStep)
$('play').onclick=()=>{if(playTimer)return pause();if(S.step===3)toStep(0);playTimer=setInterval(()=>{S.step++;renderGround();if(S.step===3)pause()},4200);txtPlay('暂停演示')}
$('tiers').oninput=e=>{S.n=+e.target.value;toStep(max(S.step,2))}
$('reset').onclick=()=>preset(S.old);$('back').onclick=()=>toStep(S.step-1);$('nextStep').onclick=()=>toStep(S.step+1)
all('[data-case]').forEach(b=>b.onclick=()=>{preset(+b.dataset.case);toStep(3)})
function satellites(){
 return coords(S.n).map(([q,r],i)=>{
  let [x,y]=xy(q,r,D()),arc=hypot(x,y),angle=atan2(y,x),a=arc/R,e=[cos(a),sin(a)*cos(angle),sin(a)*sin(angle)]
  return {i,q,r,arc,angle,a,e,g:e.map(v=>v*R),pos:e.map(v=>v*H),chord:2*H*sin(a/2)}
 })
}
function renderSat(){
 const n=S.n,d=D(),{q,r,arc,angle,a,g,pos,chord}=satellites()[S.sat],pts=p=>p.map(x=>fmt(x,2)).join('，')
 press('satScene',S.old);press('satPick',S.sat);value("satN",n)
 html('satInfo',`<dl>${[['网格坐标 (q, r)',`(${q}, ${r})`],['六角距离',hx(q,r)+' 步'],['星下点间弧长',fmt(arc)+' km'],['相对 S0 的地心角',fmt(a/deg,3)+'°'],['星间直线距离',fmt(chord)+' km']].map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl><p class="mini">S${S.sat} 的 ECEF 坐标（km）<br>(${pts(pos)})</p><p class="mini">P${S.sat} 的地面坐标（km）<br>(${pts(g)})</p>`)
 const dist=d*sqrt(nreg(n)),l=350/sqrt(nreg(n)),[ax,ay]=[60,237],bx=ax+(n+1)*l,cx=bx+n*l/2,cy=ay-n*l*rt/2
 let z=line(ax,ay,cx,cy,amber,3.5,'7 5')+line(ax,ay,bx,ay,blue,3)+line(bx,ay,cx,cy,teal,3)
 for(let i=0;i<=n+1;i++){z+=dot(ax+i*l,ay,3.3,blue);if(i<=n)z+=dot(bx+i*l/2,ay-i*l*rt/2,3.3,teal)}
 z+=label(ax-6,ay-15,'P0',navy,19)+label(cx,cy-18,'P1',navy,19)+label((ax+bx)/2,ay+31,`${n+1} 步`,blue,18)+label((bx+cx)/2+21,(ay+cy)/2+10,`${n} 步`,teal,18,'start')+label(141,100,fmt(dist)+' km',amber,19)
 svg('hexPath',478,287,'六角路径与平面端点距离',z)
 html('pathMath',`以 P1 为例，D = ${d} km<br>d<sub>hex</sub> = max(|q|, |r|, |q+r|) = ${2*n+1}<br>s = D √(q² + qr + r²) = ${fmt(dist)} km<br>逐步累加的路径长为 ${fmt((2*n+1)*d)} km`)
 drawSat()
}
$('satN').oninput=e=>{S.n=+e.target.value;S.step=2;renderSat()}
group("satPick",i=>{S.sat=i;renderSat()})
$('export').onclick=()=>{
 const rows=satellites().map(z=>['S'+z.i,S.n,D(),z.q,z.r,hx(z.q,z.r),z.arc,z.chord,...z.g,...z.pos].join(','))
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob(['sat,n,D_km,q,r,hex_steps,arc_km,chord_km,Px_km,Py_km,Pz_km,Sx_km,Sy_km,Sz_km\n'+rows.join('\n')],{type:'text/csv'}));link.download=`QC_geometry_n${S.n}_D${D()}.csv`;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}


function setup(id){
 const canvas=$(id),w=canvas.clientWidth,h=canvas.clientHeight,ratio=min(2.5,window.devicePixelRatio||1)
 if(!w||!h)return
 canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
 const ctx=canvas.getContext('2d');ctx.scale(ratio,ratio)
 const path=(p,c,t=1,fill=null)=>{ctx.beginPath();p.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}if(c){ctx.strokeStyle=c;ctx.lineWidth=t;ctx.stroke()}}
 const mark=([x,y],r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,2*pi);ctx.fill()}
 const text=([x,y],s,c,size=14)=>{ctx.fillStyle=c;ctx.textAlign='center';ctx.font=`600 ${size}px Arial,sans-serif`;ctx.fillText(s,x,y)}
 return {ctx,w,h,path,mark,text}
}
let yaw=-.23,pitch=.80,hits=[],drag=null
function drawSat(){
 const g=setup('satMap');if(!g)return
 const {ctx,w,h,path,mark,text}=g, list=satellites(),n=S.n,d=D()
 const rot=p=>{
  let [x,y,z]=p,i=y*cos(yaw)-z*sin(yaw),j=y*sin(yaw)+z*cos(yaw)
  return [i,-(j*sin(pitch)+(x-R)*cos(pitch))]
 }
 function local(s,u,v){
  let len=hypot(u,v),t=len/R,sc=len?sin(t)/t:1,c=cos(s.angle),b=sin(s.angle),p=(u*c+v*b)*sc,m=(-u*b+v*c)*sc
  let z=R*cos(t),x=z*cos(s.a)-p*sin(s.a),y=z*sin(s.a)+p*cos(s.a)
  return [x,y*c-m*b,y*b+m*c]
 }
 const rim=(s)=>seq(6).map(i=>local(s,...polar(i,(n+.52)*d)))
 const corners=list.flatMap(s=>[...rim(s),s.pos]).map(rot)
 const [x1,y1]=[0,1].map(i=>min(...corners.map(p=>p[i]))),[x2,y2]=[0,1].map(i=>max(...corners.map(p=>p[i])))
 const scale=min((w-44)/(x2-x1),(h-66)/(y2-y1))
 function proj(p){const [u,v]=rot(p);return [w/2+(u-(x1+x2)/2)*scale,h/2+7+(v-(y1+y2)/2)*scale]}
 for(let j=0;j<108;j++)mark([(sin(73*j)+1)*w*.5,(sin(1331*j)+1)*h*.5],j%4===1?.85:.5,'#bad9f366')
 const dim=(n+1)*d*3.6
 const ground=(u,v)=>proj(local(list[0],u,v))
 for(let j=-9;j<=9;j++){
  const a=j*dim/9
  path(seq(51).map(i=>ground(a,dim*(i/25-1))),'#69a5cd26',.8)
  path(seq(51).map(i=>ground(dim*(i/25-1),a)),'#69a5cd26',.8)
 }
 for(let s of list){
  const hi=s.i===S.sat,zero=s.i===0,c=hi?'#ffbf62':zero?'#58e8dd':'#70bafe',P=proj(s.g),A=proj(s.pos)
  const border=rim(s).map(proj)
  path(border,c,hi?1.7:1.15,c+'25')
  ctx.save()
  ctx.beginPath()
  eachCell(n,(q,r)=>{
    let [x,y]=proj(local(s,...xy(q,r,d))),radius=min(2.5,max(.49,d*scale*.116))
    ctx.moveTo(x+radius,y);ctx.arc(x,y,radius,0,pi*2)
  })
  ctx.fillStyle=c+'9e';ctx.fill();ctx.restore()
  if(hi&&pitch<1.52){
   const grad=ctx.createLinearGradient(...A,...P);grad.addColorStop(0,'#ffc97646');grad.addColorStop(1,'#ffcc6410')
   let left=border.reduce((a,b)=>a[0]<b[0]?a:b),right=border.reduce((a,b)=>a[0]>b[0]?a:b)
   path([A,left,right],null,0,grad);path([A,left],c+'85',1);path([A,right],c+'85',1)
  }
  if(hi&&s.i){
   ctx.setLineDash([4,3]);path(seq(31).map(j=>ground(s.arc*cos(s.angle)*j/30,s.arc*sin(s.angle)*j/30)),c,2);ctx.setLineDash([])
  }
 }
 hits=[]
 for(let s of list){
  let u=proj(s.g),v=proj(s.pos),c=s.i===S.sat?'#ffbf62':s.i===0?'#56eee0':'#98d5ff'
  if(hypot(u[0]-v[0],u[1]-v[1])>26){
   ctx.setLineDash([3,4]);path([u,v],c,1.2);ctx.setLineDash([]);mark(u,3.6,c)
   ctx.save();ctx.shadowBlur=4;ctx.shadowColor='#02102a';if(w>420||s.i===S.sat)text([u[0]+(w<=420?10:0),u[1]+(w<=420?3:17)],'P'+s.i,c,12);ctx.restore()
  }
 }
 if(S.sat)path([proj(list[0].pos),proj(list[S.sat].pos)],'#ffca78cf',1.8)
 for(let s of list){
  let [x,y]=proj(s.pos),hi=s.i===S.sat,c=hi?'#ffbf62':s.i===0?'#56eee0':'#98d5ff'
  hits.push([x,y])
  ctx.save();ctx.translate(x,y);ctx.rotate(-.26);ctx.scale(w<430?.76:1,w<430?.76:1)
  ctx.shadowBlur=hi?14:5;ctx.shadowColor=hi?'#ffae30':'#2f91eb'
  ctx.fillStyle=c;ctx.fillRect(-5,-6,10,12)
  for(let sign of [-1,1]){
   let x0=sign<0?-19:8
   ctx.fillStyle='#114683';ctx.fillRect(x0,-4,11,8);ctx.strokeStyle=c;ctx.lineWidth=1.25;ctx.strokeRect(x0,-4,11,8)
   path([[x0+5.5,-4],[x0+5.5,4]],c,.8);path([[sign*5,0],[sign*8,0]],c,2)
  }
  ctx.restore()
  ctx.save();ctx.shadowColor='#06152c';ctx.shadowBlur=5;text([x,y-14],'S'+s.i,c,hi?16:14);ctx.restore()
 }
}
function setView(i){pitch=i?pi/2:.80;yaw=i?0:-.23;press('camera',i);drawSat()}
group('camera',setView);$('home').onclick=()=>setView(0)
const map=$('satMap')
map.onpointerdown=e=>{drag=[e.clientX,e.clientY,yaw,pitch];map.setPointerCapture(e.pointerId)}
map.onpointermove=e=>{if(!drag)return;let dx=e.clientX-drag[0],dy=e.clientY-drag[1];if(hypot(dx,dy)<4)return;yaw=drag[2]+dx*.009;pitch=max(.3,min(pi/2,drag[3]+dy*.007));press('camera',-1);drawSat()}
map.onpointerup=e=>{if(drag&&hypot(e.clientX-drag[0],e.clientY-drag[1])<6){
 let a=map.getBoundingClientRect(),ds=hits.map(([x,y])=>hypot(x-e.clientX+a.left,y-e.clientY+a.top));if(min(...ds)<30){S.sat=ds.indexOf(min(...ds));renderSat()}
}drag=null}
map.onpointercancel=()=>drag=null
map.onkeydown=e=>{if(e.key==='Enter')return setView(0);if(!e.key.startsWith('Arrow'))return;e.preventDefault();yaw+=(e.key==='ArrowRight')*.12-(e.key==='ArrowLeft')*.12;pitch=max(.3,min(pi/2,pitch+(e.key==='ArrowUp')*.08-(e.key==='ArrowDown')*.08));press('camera',-1);drawSat()}
function uvCells(round){
 let out=[],limit=R/H*cos(pi/6),step=round ? .043 : .025*rt
 for(let q=-26;q<=26;q++)for(let r=-26;r<=26;r++){
  let [u,v]=xy(q,r,step),rho=hypot(u,v)
  if(rho>limit)continue
  const L=H*sqrt(1-rho*rho)-sqrt(R*R-H*H*rho*rho),arc=R*Math.asin(L*rho/R)
  out.push({u,v,rho,arc,extra:hypot(...xy(q,r,.025*rt))>limit})
 }
 return out
}
function drawUV(){
 const g=setup('uvMap');if(!g)return
 const {w,h,ctx,text,path,mark}=g, cx=w/2,cy=h/2-2,radius=min(cx,cy)-27,lim=R/H*cos(pi/6),cells=uvCells(S.round)
 const circ=(r,c,thick)=>{ctx.beginPath();ctx.strokeStyle=c;ctx.lineWidth=thick;ctx.arc(cx,cy,r,0,2*pi);ctx.stroke()}
 for(let i=1;i<4;i++)circ(radius*i/4,'#c8dfee',1)
 for(let i=0;i<6;i++)path([polar(i,radius,cx,cy),polar(i+3,radius,cx,cy)],'#ccdfec',.8)
 ctx.setLineDash([4,4]);circ(radius,teal,1.25);ctx.setLineDash([])
 cells.forEach(({u,v,rho,arc,extra})=>{
  const k=rho===0?0:radius*(S.uv?arc/L30/rho:1/lim)
  mark([cx+u*k,cy-v*k],(extra?1.9:1)*min(2.8,radius*.014),extra?'#f38b2d':teal)
 })
 text([cx,cy-radius-9],S.uv?'853.47 km':'v = 0.79149',grey,13)
 text([cx,cy+radius+21],S.uv?'地表弧长 (km)':'u',grey,14)
 stats('uvStats',[['UV 间距',S.round?'0.043':'0.043301…'],['窄波位',num(cells.length)],['较原文',S.round?'+'+(cells.length-1213):'一致']])
 txt('uvMsg',S.round?'稍微缩小中心距，有 24 个边缘中心进入 30° 边界。提案没有报告 1,237 束，这是本页的舍入对照。':'保留 0.025 × √3，按波束中心的最低仰角裁剪，恰好复现高通图 7-4 对应的 1,213 个窄波位。')
}
group('precision',i=>{S.round=i;drawUV()});group('uvView',i=>{S.uv=i;drawUV()})
const grouping=[[37,1],[27,6],[19,12],[12,18],[7,36],[3,78],[1,84]]
html('groups',`<div class="countrow"><span>每组窄束</span><span></span><span>组数</span><span>窄束总数</span></div>`+grouping.map(([b,n])=>`<div class="countrow"><span>${b}</span><i style="width:${n/84*100}%"></i><span>${n}</span><span>${b*n}</span></div>`).join('')+`<div class="countrow"><span>合计</span><span></span><span>235</span><span>1,213</span></div>`)


function replica(){
 const p=+$('rx').value;value('rx',p,' dBm')
 const vv=[[p,-88,-94,-109,-107,-100],[-92,-103,-89,-96,-100,-106],[-103,-84,-99,-91,-93,-107]]
 let matrix='<div class="rsrow"><b>小区</b>'+seq(6).map(i=>`<b>S${i+1}</b>`).join('')+'</div>',rows=''
 vv.forEach((row,i)=>{
  const win=row.indexOf(max(...row))
  matrix+=`<div class="rsrow"><b>${'ABC'[i]}</b>`+row.map((p,j)=>`<span class="${j===win?'on':''}">${p}</span>`).join('')+'</div>'
  rows+=`<div class="rscell"><span>小区 ${'ABC'[i]}</span><strong>保留 S${win+1}</strong><span>${row[win]} dBm</span></div>`
 })
 html('matrix',matrix);html('winners',rows)
}
$('rx').oninput=replica;$('resetRx').onclick=()=>{$('rx').value=-96;replica()}
function gateData(q,r,w){
 const ds=coords(4).slice(1).map(([a,b])=>hx(a-q,b-r)),stars=[]
 ds.forEach((d,i)=>{if(d>=5&&d<=4+w)stars.push(i+1)})
 return {ds,stars}
}
const targetCells=[[0,0],[4,0],[2,2]]
function gate(){
 const [u,v]=S.cell,w=+$('w').value,{ds,stars}=gateData(u,v,w),dist={}
 value('w',w);press('gateDemo',targetCells.findIndex(([a,b])=>a===u&&b===v))
 const project=(q,r,s)=>{let [x,y]=xy(q,r,s);return [270-y,229-x]}
 let z=''
 eachCell(4,(q,r)=>{
  const [x,y]=project(q,r,39),k=gateData(q,r,w).stars.length,selected=q===u&&r===v
  dist[k]=(dist[k]||0)+1
  z+=`<g data-pair="${q},${r}">`+hex(x,y,39/rt,selected?'#ffa839':['#e3eaf2','#c2e6e7','#8dd8d4','#4cbbba','#208b96','#0a6478','#174c65'][k],'#fff',1.4,0)+label(x,y+6,k,k>=4&&!selected?'#fff':navy,17)+`</g>`
 })
 coords(4).slice(1).forEach(([q,r],i)=>{
  let [x,y]=project(q,r,30),on=stars.includes(i+1)
  z+=dot(x,y,18,on?teal:'#d4dfeb')+label(x,y+5,'S'+(i+1),on?'#fff':grey,15)
 })
 svg('gate',540,458,'点击任一小区查看保留邻星',z)
 html('gateInfo',`<div class="math">5 ≤ d<sub>hex</sub>(c, z) ≤ ${4+w}<br>当前小区 (${u}, ${v}) 保留 ${stars.length} 颗邻星</div><p>从 S1 到 S6 的网格距离依次是 ${ds.join('、')} 步。${stars.length?'选中 '+stars.map(i=>'S'+i).join('、')+'。':'没有邻星满足条件。'}</p><p class="insight">${Object.keys(dist).map(k=>`${dist[k]} 个小区保留 ${k} 颗`).join('，')}。${[2,5].includes(w)?'与原图的数量一致。':''}</p>`)
}
$('gate').onclick=e=>{const el=e.target.closest('[data-pair]');if(el){S.cell=el.dataset.pair.split(',').map(Number);gate()}}
group('gateDemo',i=>{S.cell=targetCells[i];gate()});$('w').oninput=gate
function timing(){
 let d=+$('shift').value,o=S.align?d:0,t=max(0,1-abs(d-o)),x=v=>214+v*132
 value('shift',d,'',2)
 let z=''
 for(let i=-1.5;i<=2.5;i+=.5){
  z+=line(x(i),53,x(i),322,i===0||i===1?'#86a0b6':'#c7d7e6',1.25,'5 4')+label(x(i),349,i===0?'0':i+'T',grey,15)
 }
 ;[['服务星参考窗口',0,blue],['邻星信号到达',d,amber],['实际观测窗口',o,blue]].forEach(([name,v,c],i)=>{
  let y=55+100*i
  z+=label(16,y-15,name,navy,18,'start')+`<rect x="${x(v)}" y="${y}" width="132" height="36" rx="4" fill="${c}23" stroke="${c}" stroke-width="1.8"/>`
  if(i&&t)z+=`<rect x="${x(max(d,o))}" y="${y}" width="${132*t}" height="36" fill="${teal}a0" rx="2"/>`
 })
 z+=line(10,322,550,322,grey,1.2)
 svg('timing',560,365,'服务星与邻星接收时序',z)
 stats('timeStats',[['窗口移动量',o.toFixed(2),'T'],['时间交叠率',Math.round(t*100)+'%']])
 txt('timeMsg',d===0?'相对时延为零，两种观测位置重合。':S.align?'本例按已知时延平移，邻星信号完全落入窗口。是否仍能满足服务星的静默条件需要另外检查。':'服务星窗口保持原位。改变 Δτ 可以看到观测窗口和邻星这段信号逐渐错开。')
}
group('align',i=>{S.align=i;timing()});$('shift').oninput=timing
function showTab(i,scroll=true){
 pause();S.tab=i
 all('[role=tab]').forEach((b,j)=>{b.setAttribute('aria-selected',j===i);b.tabIndex=j===i?0:-1;$('p'+j).hidden=j!==i})
 $('prev').hidden=i===0
 txt('prev',i?'上一节 · '+$('t'+(i-1)).textContent:'')
 txt('next',i<4?'下一节 · '+$('t'+(i+1)).textContent:'查看版本对照')
 ;[renderGround,renderSat,drawUV,()=>{replica();gate()},timing][i]()
 if(scroll){
 history.replaceState(null,'','#'+['grid','seven','beams','interference','measurement'][i])
 $('lab').scrollIntoView({block:'start',behavior:'instant'})
 }
}
all('[data-go],[data-view]').forEach(b=>b.onclick=()=>showTab(Number(b.dataset.view??b.dataset.go)))
all('[role=tab]').forEach((b,i)=>b.onkeydown=e=>{
 if(!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return
 e.preventDefault();let j=e.key==='Home'?0:e.key==='End'?4:(i+(e.key==='ArrowRight'?1:4))%5;showTab(j);$('t'+j).focus({preventScroll:true})
})
$('prev').onclick=()=>showTab(S.tab-1)
$('next').onclick=()=>S.tab<4?showTab(S.tab+1):$('audit').scrollIntoView()
const menu=document.querySelector('.toprow nav')
function openMenu(yes){menu.classList.toggle('open',yes);$('menuToggle').setAttribute('aria-expanded',yes)}
$('menuToggle').onclick=()=>openMenu(!menu.classList.contains('open'))
document.addEventListener('click',e=>{if(!e.target.closest('#menuToggle'))openMenu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')openMenu(false)})
all('.zoom').forEach(el=>el.onclick=()=>{let img=el.querySelector('img');$('full').src=img.src;$('full').alt=img.alt;$('lightbox').showModal()})
$('lightbox').onclick=e=>{if(e.target===$('lightbox'))$('lightbox').close()}
window.onresize=()=>{if(S.tab===1)drawSat();if(S.tab===2)drawUV()}
function fromUrl(){
 let i=['#grid','#seven','#beams','#interference','#measurement'].indexOf(location.hash)
 if(i>=0)showTab(i);else if(!S.tab)showTab(0,false)
}
fromUrl()
window.addEventListener('hashchange',fromUrl)

