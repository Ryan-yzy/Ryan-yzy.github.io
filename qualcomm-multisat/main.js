'use strict';
const $=id=>document.getElementById(id), all=sel=>[...document.querySelectorAll(sel)];
const icons={
 users:'<circle cx="9" cy="7.5" r="3.5"/><path d="M2 20v-2a6 5 0 0 1 6-5h2a6 5 0 0 1 6 5v2M16 4a3.5 3.5 0 0 1 0 7M18 13a6 5 0 0 1 4 5v2"/>',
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
const is126=document.body.dataset.edition==='126bis'
const S={tab:0,old:is126,n:is126?4:30,step:0,sat:1,uv:0,round:0,align:0,cell:[4,0]}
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
 if(step===0&&old){
  title='从卫星正下方的中心小区开始'
  const cx=300,cy=181,d=136
  for(let i=0;i<6;i++){
   let p=polar(i,d,cx,cy)
   g+=hex(...p,d/rt,'#dfedfa','#8db4d3',1.6)+dot(...p,4.5,blue)
  }
  g+=hex(cx,cy,d/rt,'#bceee6',teal,2.3)+dot(cx,cy,6,teal,'white',1.7)
  g+=label(cx,cy+32,'星下点',navy,19)
  g+=line(cx+8,cy,cx+d-6,cy,amber,3)+badge(cx+86,cy-14,'200 km',amber,18)
  legend=[['中心小区',teal],['第一圈的 6 个小区',blue],['相邻中心距',amber]]

 }else if(step===0){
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
 document.querySelector('#p0 h2').textContent=old?'一颗卫星下方，怎样排出 61 个宽小区？':'25.58 km 量的是哪一段？';press('walk',step);value('tiers',n)
 html('intro',old?'把一颗卫星服务的地面范围划分成多个六边形宽小区。每个小区内可以用多条较窄的波束传数据。图 11.1-3 以高度 600 km 的卫星为例，宽小区中心间隔 <strong>200 km</strong>，从中心向外排 4 圈。':'卫星正下方的地面点叫作<strong>星下点</strong>。从波束中心向外，到接收功率降为中心一半的地方，画出一圈边界。高通用这个圆的直径（3 dB 波束直径）推算<strong>两个相邻六边形区域的中心距</strong>。两点之间相隔 25.58 km。沿这个间距向外铺 30 圈，可以得到 2,791 个区域。')
 const desc=[
 old?['先放中心小区，再围一圈','卫星正下方的地面点叫作星下点。先把一个宽小区的中心放在这里。沿着六条相隔 60° 的方向各走 200 km，得到第一圈的六个小区中心。','中心 1 个 ＋ 第一圈 6 个 = 7 个小区']:['先算星下点的半功率直径','以 600 km 低轨卫星、36 × 36 阵列为例。半功率波束宽度（HPBW）为 2.82°，从波束中心到一侧边界要用半角 1.41°。在星下点用局部平面近似。','2 × 600 × tan(1.41°) ≈ 29.54 km'],
 old?['从中心距画出小区边界','相邻两个小区共用一条边。每个中心到这条边的距离是中心距 D 的一半，即 100 km。由正六边形的形状可以求出中心到一个角的距离。','D = 200 km　　D / √3 ≈ 115.47 km']:['在 3 dB 圆内画正六边形','3 dB 圆半径为 14.77 km。六边形中心到一条边的距离等于半径乘 cos 30°。相邻两个区域共用一条边，中心距是这个距离的两倍。','D = 29.54 × √3 / 2 ≈ 25.58 km'],
 ['中心单独计数，再向外逐环相加','第 1 环增加 6 个，第 2 环增加 12 个，第 n 环增加 6n 个。这里 n 不含中心。'+(old?'原图四圈分别增加 6、12、18、24 个小区。':'原图的 30 圈共有 2,791 个区域。'),`N = 1 + 3 × ${n} × ${n+1} = ${num(nreg(n))}`],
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
 txt('edgeTitle',`最远顶点相距 ${fmt(m)} km，仰角 ${fmt(elev(m))}°`);txt('edgeNote',`${old?'宽小区':'校准区域'}布局取 ${n} 圈、间距 ${d} km，最远顶点${m<=L30?'在边界以内':'越过边界'} ${fmt(abs(m-L30))} km。`+(n===ref()?(old?'这就是边缘仰角约 28° 的由来。图 11.1-3 标注 30°，未说明如何处理网格超出边界的部分。':'30° 圆内仍有部分面积位于六边形网格以外。'):'当前环数为探索取值。'))
}
let playTimer
function pause(){clearInterval(playTimer);playTimer=null;txtPlay('自动演示')}
function txtPlay(t){$('play').querySelector('span').textContent=t;$('play').querySelector('i').hidden=!!playTimer}
function toStep(i){pause();S.step=(i+4)%4;renderGround()}
function preset(){pause();S.n=ref();S.step=0;renderGround()}
group('walk',toStep)
$('play').onclick=()=>{if(playTimer)return pause();if(S.step===3)toStep(0);playTimer=setInterval(()=>{S.step++;renderGround();if(S.step===3)pause()},4200);txtPlay('暂停演示')}
$('tiers').oninput=e=>{S.n=+e.target.value;toStep(max(S.step,2))}
$('reset').onclick=()=>preset();$('back').onclick=()=>toStep(S.step-1);$('nextStep').onclick=()=>toStep(S.step+1)
all('[data-case]').forEach(b=>b.onclick=()=>{preset();toStep(3)})
function satellites(){
 return coords(S.n).map(([q,r],i)=>{
  let [x,y]=xy(q,r,D()),arc=hypot(x,y),angle=atan2(y,x),a=arc/R,e=[cos(a),sin(a)*cos(angle),sin(a)*sin(angle)]
  return {i,q,r,arc,angle,a,e,g:e.map(v=>v*R),pos:e.map(v=>v*H),chord:2*H*sin(a/2)}
 })
}
function renderSat(){
 const n=S.n,d=D(),{q,r,arc,angle,a,g,pos,chord}=satellites()[S.sat],pts=p=>p.map(x=>fmt(x,2)).join('，')
 press('satPick',S.sat);value("satN",n)
 html('satInfo',`<dl>${[['从 P0 沿网格走',hx(q,r)+' 步'],['距 P0 的地表弧长',fmt(arc)+' km'],['相对 S0 的地心角',fmt(a/deg,3)+'°'],['距 S0 的直线距离',fmt(chord)+' km']].map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl><p class="mini">S${S.sat} 的卫星坐标（km）<br>(${pts(pos)})</p><p class="mini">P${S.sat} 的地面坐标（km）<br>(${pts(g)})</p><p class="mini">三个数依次沿地心指向 P0 的方向、向东和向北。计算方法见下表。</p>`)
 locate()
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
function local(s,u,v){
  let len=hypot(u,v),t=len/R,sc=len?sin(t)/t:1,c=cos(s.angle),b=sin(s.angle),p=(u*c+v*b)*sc,m=(-u*b+v*c)*sc
  let z=R*cos(t),x=z*cos(s.a)-p*sin(s.a),y=z*sin(s.a)+p*cos(s.a)
  return [x,y*c-m*b,y*b+m*c]
 }
function drawSat(){
 const g=setup('satMap');if(!g)return
 const {ctx,w,h,path,mark,text}=g, list=satellites(),n=S.n,d=D()
 const rot=p=>{
  let [x,y,z]=p,i=y*cos(yaw)-z*sin(yaw),j=y*sin(yaw)+z*cos(yaw)
  return [i,-(j*sin(pitch)+(x-R)*cos(pitch))]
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
if(!is126){
group('precision',i=>{S.round=i;drawUV()});group('uvView',i=>{S.uv=i;drawUV()})
const grouping=[[37,1],[27,6],[19,12],[12,18],[7,36],[3,78],[1,84]]
html('groups',`<div class="countrow"><span>每组窄束</span><span></span><span>组数</span><span>窄束总数</span></div>`+grouping.map(([b,n])=>`<div class="countrow"><span>${b}</span><i style="width:${n/84*100}%"></i><span>${n}</span><span>${b*n}</span></div>`).join('')+`<div class="countrow"><span>合计</span><span></span><span>235</span><span>1,213</span></div>`)


}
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
if(!is126){$('rx').oninput=replica;$('resetRx').onclick=()=>{$('rx').value=-96;replica()}
}
function gateData(q,r,w){
 const ds=coords(4).slice(1).map(([a,b])=>hx(a-q,b-r)),stars=[]
 ds.forEach((d,i)=>{if(d>=5&&d<=4+w)stars.push(i+1)})
 return {ds,stars}
}
const targetCells=[[0,0],[4,0],[2,2]]
function gate(){
 const [u,v]=S.cell,w=+$('w').value,{ds,stars}=gateData(u,v,w),dist={}
 value('w',w);press('gateDemo',targetCells.findIndex(([a,b])=>a===u&&b===v))
 const project=(q,r,s)=>{let [x,y]=xy(q,r,s);return [270+x,229-y]}
 let z=''
 eachCell(4,(q,r)=>{
  const [x,y]=project(q,r,38),k=gateData(q,r,w).stars.length,selected=q===u&&r===v
  dist[k]=(dist[k]||0)+1
  z+=`<g data-pair="${q},${r}">`+hex(x,y,38/rt,selected?'#ffa839':['#e3eaf2','#c2e6e7','#8dd8d4','#4cbbba','#208b96','#0a6478','#174c65'][k],'#fff',1.4,pi/6)+label(x,y+6,k,k>=4&&!selected?'#fff':navy,17)+`</g>`
 })
 coords(4).slice(1).forEach(([q,r],i)=>{
  let [x,y]=project(q,r,26.5),on=stars.includes(i+1)
  z+=dot(x,y,18,on?teal:'#d4dfeb')+label(x,y+5,'S'+(i+1),on?'#fff':grey,15)
 })
 svg('gate',540,458,'点击任一小区查看保留邻星',z)

 const limits=w===0?'W = 0，忽略邻星':w===9?'W = 9，计入全部六颗邻星':`5 ≤ d ≤ 4 + ${w} = ${4+w} 步`
 html('gateInfo',`<div class="math">${limits}<br>当前小区保留 <b>${stars.length} 颗邻星</b></div><div class="distanceList">${ds.map((d,i)=>`<span class="${stars.includes(i+1)?'kept':''}">S${i+1}<strong>${d} 步</strong></span>`).join('')}</div><p>${stars.length?'入选的邻星为 '+stars.map(i=>'S'+i).join('、')+'。':'没有邻星满足条件。'}</p><p class="insight">${Object.keys(dist).map(k=>`${dist[k]} 个小区保留 ${k} 颗`).join('，')}。${[2,5].includes(w)?'可对照下方图 11.1-1。':''}</p>`)


}
if(is126){
$('gate').onclick=e=>{const el=e.target.closest('[data-pair]');if(el){S.cell=el.dataset.pair.split(',').map(Number);gate()}}
group('gateDemo',i=>{S.cell=targetCells[i];gate()});$('w').oninput=gate
}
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

const chapters=['grid','seven','beams','users','interference','measurement']
const alternate=document.querySelector('[data-related]')
const otherPage=alternate.getAttribute('href')
let sampleMode=0, batch=0
function scatter(){
 // Synthetic within-hexagon positions. The seed is held between views of the same draw.
 let seed=5324+batch*3503
 const random=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 let z='',count=0,i=0
 const old=S.old,n=old?4:1,step=old?44:118
 const wanted=old?[1,4][sampleMode]:10,variation=[6,14,8,20,4,7,11]
 eachCell(n,(q,r,t)=>{
  let [x,y]=xy(q,r,step),cx=270+x,cy=187-y,amount=!old&&sampleMode?variation[i]:wanted
  z+=hex(cx,cy,step/rt,t===0?'#c2f3ed':old||!sampleMode?'#d9eafd':`hsl(205 80% ${97-amount*.85}%)`,t===0?teal:'#75a7c4',1.15)
  count+=amount;i++
  for(let m=0;m<amount;m++){
   let a,b
   do{a=random()-.5;b=(random()*2-1)/rt}while(abs(a)+rt*abs(b)>1)
   z+=dot(cx+a*step,cy+b*step,old?3:4.1,old?amber:blue,'#fff',.9)
  }
 })
 svg('dropImage',540,374,'六边形内的终端位置',z)
 keys('dropKey',[[old?'中心小区':'中心区域',teal],['一个终端',old?amber:blue]])
 press('distMode',sampleMode)
 txt('dropTitle',old?'61 个宽小区':'局部放大 · 7 个区域')
 stats('dropStats',[[old?'宽小区':'图中区域',i],['图中终端',count],[old?'每小区':'每区域',!old&&sampleMode?'4–20':wanted]])
 txt('dropInfo',old?
  `中心外 4 圈，每个宽小区随机放 ${wanted} 个终端，得到 ${count} 个位置。重新生成时，各小区的终端数保持不变。`:
  sampleMode?'每个区域内部仍均匀撒点，但各区域人数不同。此时高通没有规定沿用均匀分布下的干扰副本选择规则。':'图中每个区域画 10 个点。高通给出的实际密度为每平方公里 10 个终端。按 25.58 km 的中心距估算，每个区域约有 5,667 个终端。')
}
group('distMode',i=>{sampleMode=i;scatter()})
$('reshuffle').onclick=()=>{batch++;scatter()}
function showTab(i,scroll=true){
 if(i<0||i>=chapters.length)return
 pause();S.tab=i
 all('[role=tab]').forEach((b,j)=>{b.setAttribute('aria-selected',j===i);b.tabIndex=j===i?0:-1;$('p'+j).hidden=j!==i})
 const chapterName=j=>$('t'+j).getAttribute('aria-label')
 $('prev').hidden=i===0
 txt('prev',i?'上一节 · '+chapterName(i-1):'')
 txt('next',i<5?'下一节 · '+chapterName(i+1):'查看仿真步骤')
 ;[renderGround,renderSat,()=>{aim();if(S.old)assign();else drawUV()},scatter,S.old?gate:replica,timing][i]()
 const fragment='#'+chapters[i]
 alternate.href=otherPage+fragment
 if(scroll){
  history.replaceState(null,'',fragment)
  $('lab').scrollIntoView({block:'start',behavior:'instant'})
 }
}
all('[data-go],[data-view]').forEach(b=>b.onclick=()=>showTab(Number(b.dataset.view??b.dataset.go)))
all('[role=tab]').forEach((b,i)=>b.onkeydown=e=>{
 if(!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return
 e.preventDefault()
 let j=e.key==='Home'?0:e.key==='End'?5:(i+(e.key==='ArrowRight'?1:5))%6
 showTab(j);$('t'+j).focus({preventScroll:true})
})
$('prev').onclick=()=>showTab(S.tab-1)
$('next').onclick=()=>S.tab<5?showTab(S.tab+1):$('audit').scrollIntoView()

const menu=document.querySelector('.toprow nav')
function openMenu(yes){menu.classList.toggle('open',yes);$('menuToggle').setAttribute('aria-expanded',yes)}
$('menuToggle').onclick=()=>openMenu(!menu.classList.contains('open'))
document.addEventListener('click',e=>{if(!e.target.closest('#menuToggle'))openMenu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')openMenu(false)})
all('.zoom').forEach(el=>el.onclick=()=>{let img=el.querySelector('img');$('full').src=img.src;$('full').alt=img.alt;$('lightbox').showModal()})
$('lightbox').onclick=e=>{if(e.target===$('lightbox'))$('lightbox').close()}

window.onresize=()=>{if(S.tab===1)drawSat();if(S.tab===2&&!S.old)drawUV()}
function fromUrl(){
 const id=location.hash.slice(1),i=chapters.indexOf(id)
 if(id==='beamAssignment'||id==='narrowLayout'){
  if(!$(id)){location.replace(otherPage+'#'+id);return}
  showTab(2,false)
  $(id).scrollIntoView({block:'start',behavior:'instant'})
 }else if(i>=0)showTab(i)
 else if(!S.tab)showTab(0,false)
}

// R1-2608647, fixed layout in Figs. 11.1-3 to 11.1-5
function previousLayout(){
 const SQ=rt,DEG=deg,hexDistance=([q,r])=>hx(q,r),sub=(a,b)=>a.map((v,i)=>v-b[i]),unit=a=>a.map(z=>z/Math.hypot(...a))
function ground(x,y,sphere=true){if(!sphere)return [R,x,y];const a=Math.hypot(x,y)/R,f=a<1e-10?1:Math.sin(a)/a;return [R*Math.cos(a),x*f,y*f];}
function buildCells(n=4,D=200,h=600,sphere=true){const out=[],radius=D/SQ;for(let q=-n;q<=n;q++)for(let r=-n;r<=n;r++){if(hexDistance([q,r])>n)continue;const [x,y]=xy(q,r,D),center=ground(x,y,sphere),verts=Array.from({length:6},(_,i)=>{const a=(30+i*60)*DEG;return ground(x+radius*Math.cos(a),y+radius*Math.sin(a),sphere);});out.push({q,r,x,y,center,vertices:verts,ring:hexDistance([q,r])});}out.sort((a,b)=>a.ring-b.ring||a.r-b.r||a.q-b.q);out.forEach((c,id)=>c.id=id);return out;}
function uv(p,h=600){const d=unit(sub(p,[R+h,0,0]));return [d[1],d[2]];}
function inside(p,poly){let yes=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])yes=!yes;}return yes;}
function segmentDistance(p,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1)));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dy);}
function layout({n=4,D=200,h=600,sphere=true,hpbw=2.82,k=SQ/2,g=.5}={}){
 const cells=buildCells(n,D,h,sphere).map(c=>({...c,uv:uv(c.center,h),polygon:c.vertices.map(p=>uv(p,h))}));
 const diameter=2*Math.sin(hpbw*DEG/2),s=k*diameter,guard=g*s,points=cells.flatMap(c=>c.polygon),umax=Math.max(...points.map(p=>Math.abs(p[0])))+guard,vmax=Math.max(...points.map(p=>Math.abs(p[1])))+guard,qr=Math.ceil(2*umax/s)+2,rr=Math.ceil(vmax/(s*SQ/2))+2,beams=[];
 const bounds=cells.map(c=>({minX:Math.min(...c.polygon.map(p=>p[0])),maxX:Math.max(...c.polygon.map(p=>p[0])),minY:Math.min(...c.polygon.map(p=>p[1])),maxY:Math.max(...c.polygon.map(p=>p[1]))}));
 for(let r=-rr;r<=rr;r++)for(let q=-qr;q<=qr;q++){const p=[s*(q+r/2),s*SQ*r/2];if(Math.abs(p[0])>umax||Math.abs(p[1])>vmax)continue;let included=false;for(let i=0;i<cells.length;i++){const b=bounds[i];if(p[0]>=b.minX&&p[0]<=b.maxX&&p[1]>=b.minY&&p[1]<=b.maxY&&inside(p,cells[i].polygon)){included=true;break;}}
 let edge=Infinity;if(!included&&guard>0){for(const c of cells)for(let j=0;j<6;j++)edge=Math.min(edge,segmentDistance(p,c.polygon[j],c.polygon[(j+1)%6]));}if(!included&&edge>guard+1e-12)continue;
 let best=0,distance=Infinity;for(const c of cells){const d=(p[0]-c.uv[0])**2+(p[1]-c.uv[1])**2;if(d<distance){distance=d;best=c.id;}}beams.push({id:beams.length,q,r,u:p[0],v:p[1],cell:best,guard:!included,edge,direction:[-Math.sqrt(1-p[0]**2-p[1]**2),...p]});}
 return {cells,beams,s,diameter,guard,n,D,h,sphere,hpbw,k,g};
}
 return layout()
}

// Keep the two proposal examples distinct. P and S use the same numbering in all views.
const lessonState={locate:0,aim:0,assign:0,walked:null,lastLayout:'',other:1,choice:1,beamId:null}
const triplet=p=>'('+p.map(x=>Math.abs(x)<.005?'0.00':x.toFixed(2)).join(', ')+')'
function guideControls(id,draw){
 const change=i=>{lessonState[id]=(i+4)%4;draw()}
 group(id+'Nav',change)
 $(id+'Prev').onclick=()=>change(lessonState[id]-1)
 $(id+'Next').onclick=()=>change(lessonState[id]+1)
}
function showLesson(id,fig,meta,z,key,title,description,math){
 let i=lessonState[id]
 press(id+'Nav',i);$(id+'Prev').disabled=i===0
 txt(id+'Next',i===3?'从头看':'下一步');txt(id+'No',`第 ${i+1} 步 / 共 4 步`)
 txt(id+'Fig',fig);txt(id+'Meta',meta);txt(id+'Title',title)
 html(id+'Text',description);html(id+'Math',math)
 svg(id+'Viz',540,364,fig,z);keys(id+'Key',key)
}
function badge(x,y,s,c=navy,size=17){
 return `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" font-weight="650" fill="${c}" stroke="#f6fbfe" stroke-width="5" stroke-linejoin="round" paint-order="stroke">${s}</text>`
}
function patchAt(x,y,n,step,color,fill){
 let z=''
 const rim=seq(6).map(i=>polar(i,step*(n+.5),x,y))
 if(n<=6){
  let outline=''
  eachCell(n,(q,r)=>{
   let [a,b]=xy(q,r,step),X=x+a,Y=y-b
   z+=hex(X,Y,step/rt,fill,color+'84',.92)
   if(hx(q,r)===n)[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]].forEach(([dq,dr],i)=>{
    if(hx(q+dq,r+dr)>n)outline+=pen(polar(-i,step/rt,X,Y,-pi/6),polar(-i,step/rt,X,Y,pi/6),color,1.75)
   })
  })
  z+=outline
 }else{
  z+=poly(rim,fill,color,1.65)
  let pts=''
  eachCell(n,(q,r)=>{let [a,b]=xy(q,r,step);pts+=`M${(x+a).toFixed(2)},${(y-b).toFixed(2)}h.08`})
  z+=`<path d="${pts}" stroke="${color}" stroke-width="${min(2.5,step*.42)}" opacity=".52" stroke-linecap="round"/>`
 }
 return z
}
const pen=(p,q,c,w=2,d='')=>line(...p,...q,c,w,d)
const pin=(p,c=amber,r=5)=>dot(...p,r,c,'white',1.8)
function locate(){
 const n=S.n,D0=D(),a=satellites()[1],l=lessonState.locate
 const path=(2*n+1)*D0,v=xy(n+1,n,D0)
 press('nChoices',n===ref()?1:n===2?0:-1);txt('refN',`恢复 ${ref()} 圈`)
 const meta=`${n} 圈 · ${D0} km`
 let z=''
 if(l<2){
  const k=455/(3.5*n+2),b=[270-k*(1+1.5*n)/2,182+k*rt*n/4],t=[540-b[0],364-b[1]]
  let u=[b[0]+k*n,b[1]],w=[b[0]+k*(n+1),b[1]]
  z+=patchAt(...b,n,k,blue,'#daecff')+patchAt(...t,n,k,teal,'#cef1ed')
  const d0=l===0?u:w
  z+=pen(b,d0,blue,3)+pen(w,t,teal,3)
  if(!l)z+=pen(u,w,amber,5)
  else z+=pen(b,t,amber,2.5,'6 5')
  for(let i=1;i<=n;i++){
   z+=dot(b[0]+i*k,b[1],min(3.3,k*.19),blue)
   z+=dot(w[0]+i*k/2,w[1]-i*k*rt/2,min(3.3,k*.19),teal)
  }
  z+=pin(b,blue,6)+pin(t,teal,6)+pin(w,l?blue:amber,min(4.4,k*.5))+badge(b[0]-8,b[1]+28,'P0',blue,20)+badge(t[0]+8,t[1]-16,'P1',teal,20)
  z+=badge((b[0]+d0[0])/2,b[1]+33,(l?n+1:n)+' 步',blue)+badge((w[0]+t[0])/2+41,(w[1]+t[1])/2+7,n+' 步',teal)
  if(!l){
    let mid=(u[0]+w[0])/2
    z+=pin(u,amber,min(4.4,k*.5))+line(mid,b[1]+6,mid+13,313,amber,1.6)+badge(mid+25,337,'跨 1 步',amber)
  }else{
    z+=badge(147,59,fmt(a.arc)+' km',amber,19)+line(160,72,270,182,amber,1.35,'3 4')
    z+=line(w[0],w[1],w[0]+63,w[1],grey,1.5,'3 4')+`<path d="M${w[0]+26} ${w[1]} a26 26 0 0 0 -13 -22.52" fill="none" stroke="${grey}" stroke-width="1.6"/>`+badge(w[0]+45,w[1]-13,'60°',grey,15)
  }
  if(!l)showLesson('locate','两个服务区怎样相邻？',meta,z,[['参考星服务区',blue],['相邻服务区',teal],['跨过接缝',amber]],
   `从 P0 到 P1，一共 ${2*n+1} 步`,
   `从一个小六边形的中心走到相邻的中心，算 1 步。每片服务区的中心外都有 ${n} 圈。从 P0 沿蓝线走到最外圈，跨到相邻服务区最外圈，再沿绿线走到 P1。`,
   `参考区 ${n} 步 ＋ 跨 1 步 ＋ 邻区 ${n} 步<br>共 2 × ${n} + 1 = <b>${2*n+1} 步</b>`)
  else showLesson('locate','两段路确定第一个邻星中心',meta,z,[['先向右',blue],['再向右上',teal],['两点直连',amber]],
   `向右 ${n+1} 步，再斜走 ${n} 步`,
   `把跨过接缝的 1 步算进第一段。第二段向左转 60°，每一步向右走半个间距、向上走约 0.866 个间距。把两个方向的距离分别算出，再用勾股定理求 P0 到 P1 的直线距离。`,
   `向右 (${n+1} + ${n}/2) × ${D0} ≈ ${fmt(v[0])} km<br>向上 ${n} × √3/2 × ${D0} ≈ ${fmt(v[1])} km<br>两端直连 <b>${fmt(a.arc)} km</b><br>折线合计 ${fmt(path)} km`)
 }else if(l===2){
  let k=111/sqrt(nreg(n)),O=[270,182]
  const pts=satellites().map(s=>{let [u,v]=xy(s.q,s.r,k);return [O[0]+u,O[1]-v]})
  pts.forEach((p,i)=>{z+=hex(...p,k*(n+.5),!i?'#cbe7ff':i===1?'#ffecd6':'#d0f1ee',!i?blue:i===1?amber:teal,1.35,0)})
  z+=dot(...O,111,'none','#449393',1.4,'6 5')
  pts.slice(1).forEach((p,i)=>z+=pen(O,p,i?teal:amber,i?1.35:3,i?'5 4':''))
  pts.forEach((p,i)=>{let c=i===0?blue:i===1?amber:teal;z+=pin(p,c,6)+badge(p[0],p[1]-10,'P'+i,c,18)})
  let a0=a.angle
  z+=`<path d="M${270+47*cos(a0)} ${182-47*sin(a0)} A47 47 0 0 0 ${270+47*cos(a0+pi/3)} ${182-47*sin(a0+pi/3)}" stroke="${amber}" fill="none" stroke-width="2"/>`+badge(304,132,'60°',amber,16)
  showLesson('locate','绕 P0 依次转 60°',meta,z,[['P0',blue],['P1',amber],['其余五点',teal]],
    '保留距离，只改变方向',
    `以 P0 为中心，把 P1 逆时针转 60° 得到 P2。再转四次，依次得到 P3、P4、P5 和 P6。这样，六个点到 P0 等距，相邻方向的夹角相同。图中大六边形只表示各片服务区的大致外缘。`,
    `一圈 360° ÷ 6 = 60°<br>六个中心到 P0 均为 <b>${fmt(a.arc)} km</b>`)
 }else{
  const O=[270,317],rad=179,high=265,beta=.60
  const point=(r,t)=>[O[0]+r*sin(t),O[1]-r*cos(t)]
  let arc=(r,b,c,w,t='')=>`<path d="M${point(r,-b).join(' ')} A${r} ${r} 0 0 1 ${point(r,b).join(' ')}" stroke="${c}" stroke-width="${w}" stroke-dasharray="${t}" fill="none"/>`
  z+=poly([O,...seq(81).map(i=>point(rad,-1.07+2.14*i/80))],'#deedfe')+arc(rad,1.07,'#6b99b9',1.6)+arc(high,.91,'#83aecb',1.5,'6 6')+arc(rad,beta,teal,4)+arc(49,beta,amber,2)
  for(let j=0;j<2;j++){
   let sig=j?1:-1,t=beta*sig,p=point(rad,t),s=point(high,t)
   z+=pen(O,p,grey,1.5,'5 4')+pen(p,s,blue,2.6)+pin(p,teal,6)+bird(...s,.5)+badge(p[0]+sig*24,p[1]+8,'P'+j,teal,19)+badge(s[0],s[1]-24,'S'+j,navy,20)+badge(p[0]+sig*79,p[1]-23,'600 km',blue,16)
  }
  z+=pin(O,navy,4)+badge(270,345,'地心',navy)+badge(270,250,fmt(a.a/deg,3)+'°',amber,18)+badge(270,124,fmt(a.arc)+' km',teal,17)
  showLesson('locate','把地面中心放回球面','角度已放大',z,[['地面弧长',teal],['卫星高度',blue],['地心角',amber]],
    '每颗卫星都在自己的星下点正上方',
    `本页把上一步的直线距离当成地表弧长。用弧长除以地球半径，得到两条地心连线的夹角，单位是弧度。沿地心到每个星下点的连线向外再走 600 km，就到达对应的卫星。`,
    `地心角 ≈ ${fmt(a.arc)} / 6,371 ≈ ${fmt(a.a,5)} 弧度<br>换成角度约 <b>${fmt(a.a/deg,3)}°</b><br>卫星到地心 6,371 + 600 = 6,971 km`)
 }
 txt('posBrief',`每条虚线连接一颗卫星和它正下方的星下点。按本页排法，P0 到 P1 沿地表量是 ${fmt(a.arc)} km，S0 到 S1 在空间里直线相连是 ${fmt(a.chord)} km。点选其他卫星，比较这两种距离。`)
 html('posTable',satellites().map(s=>`<tr><td>S${s.i}</td><td>${triplet(s.g)}</td><td>${triplet(s.pos)}</td></tr>`).join(''))
 txt('posExample',`当前 q = ${n+1}，r = ${n}，D = ${D0} km。代入得到 P1 为 ${triplet(a.g)} km，S1 为 ${triplet(a.pos)} km。`)
}
guideControls('locate',locate)
group('nChoices',i=>{S.n=i?ref():2;S.step=2;renderSat()})


const pairUV=([u,v],digits=4)=>`(${fmt(u,digits)}, ${fmt(v,digits)})`
function aim(){
 const {n,old}=S,L=lessonState,l=L.aim,j=L.other,scene=`${old}/${n}`,mid=Math.round(n/2)
 if(L.lastLayout!==scene){L.lastLayout=scene;L.walked=mid}
 const k=L.walked,d=D(),s=k*d,[x,y]=xy(0,k,d),list=satellites(),points=list.map(sat=>local(sat,x,y)),[X,Y,Z]=points[0]
 const length=hypot(H-X,Y,Z),u=Y/length,v=Z/length,uv=pairUV([u,v])
 html('directionMath',`ψ = ${fmt(s)} / 6,371 ≈ ${fmt(s/R,6)} 弧度<br>向下 = 6,971 − R cos ψ ≈ ${fmt(H-X)} km<br>横向 = R sin ψ ≈ ${fmt(hypot(Y,Z))} km<br>向东 = 横向 × cos 60° ≈ ${fmt(Y)} km<br>向北 = 横向 × sin 60° ≈ ${fmt(Z)} km`)
 html('unitMath',`L = √(向下² + 横向²) ≈ ${fmt(length)} km<br>u ≈ ${fmt(Y)} / ${fmt(length)} ≈ ${fmt(u,4)}<br>v ≈ ${fmt(Z)} / ${fmt(length)} ≈ ${fmt(v,4)}`)
 $('aimN').max=n;value('aimN',k,' 步')
 press('aimPicks',k===0?0:k===n?2:k===mid?1:-1)
 $('aimSatControls').hidden=l!==3;press('aimSat',j-1)
 let z='',meta=`${n} 圈 · 每步 ${d} km`
 const grid=(x0,y0,width,id)=>{
  const step=width/(n+.65),O=[x0,y0],G=[x0+k*step/2,y0-k*step*rt/2],c=id?teal:blue
  let out=patchAt(...O,n,step,c,id?'#d3f4ed':'#dbeefe')
  if(k){
   out+=pen(O,G,c,3.3)
   for(let i=1;i<k;i++)out+=dot(x0+i*step/2,y0-i*step*rt/2,min(4,step/4),c,'white',.75)
   out+=pin(O,c,6)+badge(x0-8,y0+26,'P'+id,c,18)
  }
  return out+pin(G,amber,7)+badge(G[0]+(k?23:0),G[1]-11,k?'G'+id:'P'+id+' = G'+id,amber,18)
 }
 if(!l){
  z=grid(270,184,172,0)+label(270,356,'参考星 S0 下方的地面网格',navy,16)
  showLesson('aim','从星下点走到目标点',meta,z,[['星下点 P0',blue],['选中点 G0',amber]],
   k?`沿右上方走 ${k} 步，找到 G0`:'正下方的点就是 P0',
   `参考星 S0 正下方的地面点记为 P0。这里沿网格向右上方走，每走一步都到达相邻${old?'宽小区':'区域'}的中心，把最后停下的点记为 G0。本例让一条波束对准 G0。`,
   `每步 ${d} km，沿同一方向走 ${k} 步<br>地表距离 = ${k} × ${d} = <b>${fmt(s)} km</b>`)
 }else if(l===1){
  const scale=min(.34,372/max(1,s)),p=[106,267],h=[106,p[1]-600*scale]
  const mark=t=>[p[0]+R*sin(t/R)*scale,p[1]+R*(1-cos(t/R))*scale]
  let target=mark(s),curve=seq(101).map(i=>mark((i*5.3-100)/scale))
  z=poly([...curve,[535,364],[6,364]],'#dceefe')+`<polyline points="${curve.join(' ')}" stroke="#88b4ce" fill="none" stroke-width="2"/>`
  z+=pen(h,p,blue,2.1,'5 4')+badge(57,(h[1]+p[1])/2,'600 km',blue,16)
  if(k){
   z+=`<polyline points="${seq(61).map(i=>mark(s*i/60)).join(' ')}" stroke="${teal}" fill="none" stroke-width="4"/>`
   z+=pin(p,blue,6)+badge(94,300,'P0',blue)
  }
  z+=pen(h,target,amber,3)+pin(target,amber,7)+bird(...h,.69)+badge(106,h[1]-24,'S0')+badge(target[0]+(k?13:0),target[1]+28,k?'G0':'P0 = G0',amber,18)
  z+=badge((target[0]+h[0])/2+85,(h[1]+target[1])/2-9,fmt(length)+' km',amber,19)
  showLesson('aim','把 S0 和 G0 直接连起来','沿两点所在方向看',z,[['卫星高度',blue],['地表距离',teal],['波束指向',amber]],
   k?'波束沿橙线照向 G0':'波束竖直向下',
   `蓝色虚线从卫星指向正下方。把 G0 放回球面，连接卫星和 G0。沿着橙线从卫星到地面的距离叫斜距。${k?'把滑块向右移，橙线会偏离正下方，斜距也会增大。':'此时两条线重合。'}`,
   `沿地面从 P0 到 G0 为 ${fmt(s)} km<br>从 S0 到 G0 的斜距为 <b>${fmt(length)} km</b>`)
 }else if(l===2){
  const O=[151,255],pt=(a,b)=>[O[0]+265*a,O[1]-265*b],G=pt(u,v)
  for(let i=-1;i<=4;i++)z+=pen(pt(i*.2,-.2),pt(i*.2,.8),'#c4d9e6',1)+pen(pt(-.2,i*.2),pt(.8,i*.2),'#c4d9e6',1)
  z+=line(68,255,429,255,navy,1.8)+line(151,324,151,26,navy,1.8)+badge(461,261,'向右 u')+badge(96,36,'向上 v')+badge(131,279,'0')
  if(k)z+=pen(O,pt(u,0),blue,4)+pen(pt(u,0),G,teal,4)+pen(O,G,amber,1.7,'5 4')+badge(G[0]+13,286,fmt(u,4),blue)+badge(G[0]+49,(255+G[1])/2+5,fmt(v,4),teal)
  z+=pin(G,amber,7)+badge(G[0]+(v>.72?87:47),G[1]-(v>.72?0:19),'指向 G0',amber,18)
  showLesson('aim','用一个点记下波束指向','UV 平面',z,[['横向 u',blue],['纵向 v',teal],['一条指向',amber]],
   '把斜线向右、向上的分量分别除以斜距',
   `从 S0 朝地面看，图中向右是东，向上是北。把 S0 到 G0 的直线分别沿这两个方向量，得到 ${fmt(Y)} km 和 ${fmt(Z)} km。各自除以斜距，记为 u 和 v。用 u、v 作横、纵坐标画出的方向图叫 UV 平面。`,
   `u ≈ ${fmt(Y)} / ${fmt(length)} ≈ ${fmt(u,4)}<br>v ≈ ${fmt(Z)} / ${fmt(length)} ≈ ${fmt(v,4)}<br>方向 (u, v) ≈ <b>${uv}</b>`)
 }else{
  z=grid(135,177,114,0)+grid(405,177,114,j)
  z+=badge(135,46,'参考星 S0',blue,20)+badge(405,46,'邻星 S'+j,teal,20)+line(254,177,284,177,navy,2.3)+poly([[286,177],[276,171],[276,183]],navy)
  z+=badge(270,319,`各自向右上走 ${k} 步`,navy,17)+badge(270,346,`同一指向 ${uv}`,amber,17)
  showLesson('aim','两颗卫星各自向下看','两图分开画',z,[['参考星网格',blue],['邻星网格',teal],['波束落点',amber]],
   `把 P0 移到 P${j}，G0 随它移到 G${j}`,
   `把参考星和整片网格一起绕地心转，让 P0 到达 P${j}，到达后不再转动网格。从两颗星分别往下看，选中点离中心的步数和方向都一样。由于卫星位置变了，照到的地面点也跟着变。`,
   `S0 和 S${j} 各自的 (u, v) ≈ <b>${uv}</b><br>P0 到 G0、P${j} 到 G${j} 都是 ${fmt(s)} km<br>下表可查两个落点的实际坐标。`)
 }
 txt('aimBoundary',old?'这里用宽小区中心举例，只求对准这个中心的方向。下面再算各条窄波束如何分给宽小区。':'这里沿用 #127 第 11.1 节原图的画法，选区域中心示范波束指向。提案允许各公司说明区域与小区、小区与波束如何对应，没有要求每个区域固定配一条波束。')
 html('aimTable',list.map((t,i)=>`<tr><td>${i?`<button class="plain" data-i="${i}">S${i}</button>`:'S0'}</td><td>${triplet(t.g)}</td><td>${triplet(points[i])}</td></tr>`).join(''))
 press('aimTable',j)
}
guideControls('aim',aim)

group('aimSat',i=>{lessonState.other=i+1;aim()})
group('aimTable',i=>{lessonState.other=i;lessonState.aim=3;aim();$('aimNav').scrollIntoView({block:'start'})})
group('aimPicks',i=>{lessonState.walked=[0,Math.round(S.n/2),S.n][i];aim()})
$('aimN').oninput=e=>{lessonState.walked=+e.target.value;aim()}


let fixedMap
function assign(){
 const {cells,beams,s,guard}=fixedMap??=previousLayout()
 const L=lessonState,l=L.assign
 const examples=[[1,1],[8,3],[18,2]].map(([q,r])=>beams.find(b=>b.q===q&&b.r===r))
 const b=beams[L.beamId]||examples[L.choice],B=[b.u,b.v],C=cells[b.cell],N=b.id+1
 const rank=cells.map(c=>({c,d:hypot(b.u-c.uv[0],b.v-c.uv[1])})).sort((a,b)=>a.d-b.d||a.c.id-b.c.id)
 const a=rank.find(t=>t.c===C),second=rank.find(t=>t.c!==C),outside=beams.filter(t=>t.guard).length,count=beams.filter(t=>t.cell===C.id).length
 const distEq=abs(a.d-second.d)<1e-10
 const ci=C.id+1,ci2=second.c.id+1
 const center=pairUV(C.uv),picked=pairUV(B)
 const zoom=l===3?min(1450,137/max(second.d,.09)):197
 const map=([u,v])=>l===3?[270+(u-b.u)*zoom,182-(v-b.v)*zoom]:[270+u*zoom,182-v*zoom]
 const P=map(B),T=map(C.uv),Q=map(second.c.uv)
 let z='',meta=`小区 ${ci} · 波束 ${N}`
 press('beamPicks',examples.indexOf(b))
 txt('pickHelp',l>=2?'点选图中的窄波束，或用上面三个例子比较归属。':'用上面三个例子切换位置。小区和波束编号只用于在图中追踪。')
 html('oldCount',`相邻窄波束中心距 = √3/2 × 2 sin(2.82°/2) ≈ ${fmt(s,5)}<br>边界外保留的宽度 ≈ ${fmt(guard,5)}<br>边界内 ${num(beams.length-outside)} 条 ＋ 边界外 ${outside} 条 = <b>${num(beams.length)} 条</b>`)
 if(l===0){
  for(const c of cells){
   const x=270+.207*c.x,y=182-.207*c.y
   z+=hex(x,y,.207*200/rt,c===C?'#008488':'#ddeeff',c===C?teal:'#75a0c5',1.15)+label(x,y+5,c.id+1,c===C?'white':'#557b99',15)
  }
  showLesson('assign','地面上的 61 个宽小区','中心距 200 km',z,[['宽小区',blue],['正在看的小区',teal]],
   `先看地面上的小区 ${ci}`,
   `从星下点开始，向外排 4 圈小六边形。每个小六边形是一个宽小区，数字标在中心。下一步要从卫星看这片区域，所以先记下小区中心和六个角的位置。`,
   `中心 1 个，四圈各有 6、12、18、24 个<br>合计 <b>61 个宽小区</b><br>小区 ${ci} 的中心在地面网格上的坐标为 (${fmt(C.x,1)}, ${fmt(C.y,1)}) km，向右和向上为正。`)
 }else{
  for(const c of cells){
   const winner=c===C&&l!==2
   z+=poly(c.polygon.map(map),winner?'#c6f1ed':l===3&&c===second.c?'#daeafa':'#e3f0fb',winner?teal:'#78a4c3',winner?1.9:1)
   if(l===1||l===3)z+=dot(...map(c.uv),l===1?2.2:3.4,'#497a9d')
  }
  if(l===1){
   C.polygon.forEach(p=>{z+=pin(map(p),teal,4.1)})
   z+=pin(T,amber,5)
   const point=C.vertices[0],dist=hypot(point[0]-H,point[1],point[2])
   z+=pin(map(C.polygon[0]),blue,4.6)
   showLesson('assign','从卫星看这 61 个小区','UV 平面',z,[['小区中心',amber],['小区的角',teal],['取一个角计算',blue]],
    '把每个角换成一个方向点',
    `沿用上面的做法，把卫星分别连到小区 ${ci} 的中心和六个角。用每条连线向右、向上的分量除以它的斜距，得到各自的 (u, v)。按顺序连起六个角，就能画出这个小区在方向图上的轮廓。`,
    `蓝色角点的方向约为<br>(${fmt(point[1])} / ${fmt(dist)}, ${fmt(point[2])} / ${fmt(dist)})<br>≈ ${pairUV(C.polygon[0])}<br>小区中心方向 ≈ <b>${center}</b>`)
  }else{
   for(const t of beams){
    const p=map([t.u,t.v]);if(p[0]<-6||p[0]>546||p[1]<-6||p[1]>370)continue
    z+=dot(...p,l===2?2.23:4.3,l===2?(t.guard?teal:blue):t.cell===C.id?teal:'#86a9c5')
   }
   if(l===2){
    z+=dot(...P,10,'none',amber,2.2)+pin(P,amber,5.3)
    showLesson('assign','在方向图上等距排列窄波束',`共 ${num(beams.length)} 条`,z,[['边界内',blue],['外沿保留',teal],['选中波束',amber]],
     `波束 ${N} 为什么会被保留？`,
     `每个点是一条窄波束的中心。在方向图上，沿六个方向按相同间距排点。保留小区轮廓内的点，再保留服务区外沿半个间距以内的点。${b.guard?'橙点在边界外，距边界不到半个间距。':'选中的橙点在服务区内。'}`,
     `相邻中心距约 ${fmt(s,5)}，一半约 ${fmt(guard,5)}<br>${b.guard?`离外边界 ${fmt(b.edge,5)}，小于 ${fmt(guard,5)}`:`边界内 ${num(beams.length-outside)} 条，外沿另留 ${outside} 条`}<br>波束 ${N} 的方向 ≈ <b>${picked}</b>`)
   }else{
    z+=pen(P,Q,blue,2.5,'6 4')+pen(P,T,teal,3.4)+pin(T,teal,7)+pin(Q,blue,7)+pin(P,amber,8)
    const tag=(p,t,c)=>badge(p[0]+(abs(p[0]-270)<45?65:0),p[1]+(p[1]>182?24:-12),t,c,17)
    z+=tag(T,`小区 ${ci}`,teal)+tag(Q,`小区 ${ci2}`,blue)
    showLesson('assign','放大选中波束附近的方向图',`波束 ${N}`,z,[['选中波束',amber],['归属小区',teal],['另一个中心',blue]],
     `波束 ${N} 分给小区 ${ci}`,
     `把橙点 ${picked} 与 61 个小区中心逐一比距离，图中标出最近的两个。横、纵坐标各自相减，两个差分别平方后相加，再开平方。${distEq?'两者等距，本页按计算顺序选其中一个。':'哪个中心距离最小，就把波束分给哪个小区。'}绿色点表示分给该小区的其他波束。`,
     `到小区 ${ci} ${center} ≈ <b>${fmt(a.d,5)}</b><br>到小区 ${ci2} ${pairUV(second.c.uv)} ≈ ${fmt(second.d,5)}<br>小区 ${ci} 共分到 <b>${count} 条</b>窄波束`)
   }
  }
 }
 const area=$('assignViz')
 area.classList.toggle('selectBeam',l>=2)
 area.onclick=e=>{
  if(l<2)return
  const view=area.querySelector('svg'),pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(view.getScreenCTM().inverse())
  let low=l===2?14:29,hit
  for(const t of beams){const [x,y]=map([t.u,t.v]),d=hypot(pt.x-x,pt.y-y);if(d<low){low=d;hit=t}}
  if(hit){L.beamId=hit.id;assign()}
 }
}
if(is126){
guideControls('assign',assign)
group('beamPicks',i=>{lessonState.choice=i;lessonState.beamId=null;assign()})


}
fromUrl()
window.addEventListener('hashchange',fromUrl)

