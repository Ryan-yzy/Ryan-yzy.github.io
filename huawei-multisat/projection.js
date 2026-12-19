'use strict';
// Two orthogonal projection triangles in one ECEF scene. Roll the camera about
// their common line OH to look normally at each of the two physical planes.
function projectionLesson(){
 const {PI,sin,cos,hypot}=Math,rad=PI/180,limit=(v,l,h)=>Math.max(l,Math.min(h,v));
 const sum=(a,b)=>a.map((t,i)=>t+b[i]),sub=(a,b)=>a.map((t,i)=>t-b[i]);
 const mul=(a,k)=>a.map(t=>k*t),mix=(a,b,t)=>sum(a,mul(sub(b,a),t));
 const unit=a=>mul(a,1/(hypot(...a)||1));
 const reduced=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const pretty=n=>(Math.abs(n)<.0005?0:n).toFixed(3).replace('-','−'),degrees=n=>(n>0?'+':'')+String(n).replace('-','−')+'°';
 const box=$('projDock'),cv=$('projCanvas'),c=cv.getContext('2d'),time=$('projTime'),play=$('projPlay');
 const sky='#77c7ff',sea='#59edc8',gold='#ffd076',white='#f2fbff',slate='#a7c8dc';
 let s,view='both',turn=45,t=200,run=0,roll=0,busy=false,cache='',last='',prior='';
 const backdrop=document.createElement('canvas'),base=backdrop.getContext('2d');
 const names=['both','first','second'];
 function explain(){
  const {j,b,g,ideal:[x,y,z],rho}=s,station='S'+j;
  $('projAngles').innerHTML=['S'+j+' · r = 6,978 km','β = '+degrees(b),'γ = '+degrees(g)].map(v=>'<span>'+v+'</span>').join('');
  txt('projIntroOne',b?'从 '+station+' 沿 Y 轴方向投到 X–Z 平面，得到 H = (x, 0, z)。直角在 H，斜边 OS 长 r，∠SOH = |β|。邻边 OH 的长度记作 ρ。':'S0 本来就在 X–Z 平面上，投影点 H 与 S0 重合，第一步的垂线长度为零。');
  txt('projIntroTwo',g?'这次用金色的 OH 作斜边。从 H 沿 Z 轴方向投到 X 轴，得到 K = (x, 0, 0)。直角在 K，∠HOK = |γ|。':'γ = 0°，H 已经落在 X 轴上，K 与 H 重合。此时 OH 和 OK 是同一条线段，z = 0。');
  $('projEqOne').innerHTML='y = r sin β ≈ '+pretty(y)+' km<br>ρ = r cos β ≈ '+pretty(rho)+' km';
  $('projEqTwo').innerHTML='x = ρ cos γ ≈ '+pretty(x)+' km<br>z = ρ sin γ ≈ '+pretty(z)+' km';
  $('projResult').innerHTML=station+' 的三维坐标 (x, y, z) · km<b>('+s.ideal.map(pretty).join(', ')+')</b>';
  play.disabled=!b&&!g;time.disabled=play.disabled;
  cv.setAttribute('aria-label',station+' 的两次正交投影。O 为地心，OS 为轨道半径，OH 为两个直角三角形的公共边。H 是卫星在 X–Z 平面的垂足，K 是 H 在 X 轴上的垂足。');
 }
 function describe(){
  let one=view==='first'||(view==='both'&&t<100),two=view==='second'||(view==='both'&&t>100&&t<200);
  const {j,b,g}=s;
  const step=one?1:two?2:0,which=view+' '+step+' '+j+' '+$('projTrue').checked;
  if(which===prior)return;
  prior=which;
  $('projOne').setAttribute('data-active',String(one));$('projTwo').setAttribute('data-active',String(two));
  txt('projNote',!b?'两次投影都在 X 轴上':$('projTrue').checked?'按实际角度绘制':'图中夹角放大，计算值不变');
  let hint;
  if(!b)hint='S0、H、K 重合。OS 沿正 X 轴，x = r，y 和 z 都为 0。两次投影都不需要移动。';
  else if(one)hint='看蓝色 △OHS。沿 '+(b>0?'−Y':'＋Y')+' 方向从 S'+j+' 落到 H，去掉 y 分量，保留 OH。';
  else if(!g)hint='H 和 K 重合。S'+j+' 位于参考面，第二次投影不再改变 OH，z = 0。';
  else if(view==='second')hint='正看 X–Z 平面，S'+j+' 被投到 H。青色 △OKH 中，OH 是斜边，OK 沿 X 轴，KH 平行于 Z 轴。';
  else if(two)hint='看青色 △OKH。沿 '+(g>0?'−Z':'＋Z')+' 方向从 H 落到 K，去掉 z 分量，剩下 OK。';
  else hint='蓝色 △OHS 在所选轨道面内，青色 △OKH 在 X–Z 平面内。金色 OH 是它们的公共边。';
  txt('projCaption',hint);
 }
 function draw(quick=false){
  if(!s||section!==0)return;
  const w=box.clientWidth,h=box.clientHeight;
  if(!w||!h)return;
  const dpr=Math.min(2,window.devicePixelRatio||1),cw=Math.round(w*dpr),ch=Math.round(h*dpr);
  if(cv.width!==cw||cv.height!==ch){cv.width=cw;cv.height=ch}
  c.setTransform(cw/w,0,0,ch/h,0,0);c.clearRect(0,0,w,h);c.lineCap='round';c.lineJoin='round';
  const {b,g,j}=s,real=$('projTrue').checked,small=w<440,scale=limit(w/540,.81,1.11);
  const B=rad*(real?b:Math.sign(b)*28),G=rad*(real?g:Math.sign(g)*32);
  // u points along OH; q is perpendicular to u in the XZ plane. Y and q
  // are perpendicular; changing the view never moves the actual foot points.
  const u=[cos(G),0,sin(G)],q=[-sin(G),0,cos(G)],ey=[0,1,0];
  const a=turn*rad*(b*g<0?-1:1),v=sum(mul(ey,cos(a)),mul(q,sin(a))),f=sub(mul(q,cos(a)),mul(ey,sin(a)));
  const sy=Math.sign(b)||1,sz=Math.sign(g)||1;
  const A=cos(B)*cos(G),Z=cos(B)*sin(G),Y=sin(B);
  const p1=Y*cos(a),p2=-A*sin(G)*sin(a),low=Math.min(0,p1,p2),high=Math.max(0,p1,p2);
  const k=Math.min(w*(real?.667:.765),(h-(small?74:95))/Math.max(high-low,.1));
  const ox=(w-k*cos(B))/2+(real?0:4),oy=h/2+(high+low)*k/2;
  const O=[ox,oy],X=[k*cos(G),k*sin(G)*sin(a)],zy=[k*sin(G),-k*cos(G)*sin(a)],yy=[0,-k*cos(a)];
  const K=sum(O,mul(X,A)),H=sum(K,mul(zy,Z)),Spt=sum(H,mul(yy,Y));
  const normal=(a,b,d)=>{const m=unit(sub(b,a));return [m[1]*d,-m[0]*d]};
  const paintLine=(ctx,pts,color,width=1,dash=[],fill='')=>{
   if(pts.length<2)return;ctx.beginPath();ctx.moveTo(...pts[0]);for(const pt of pts.slice(1))ctx.lineTo(...pt);
   if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
   ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([]);
  };
  const path=(...z)=>paintLine(c,...z);
  function dot(p,r,color,border='#06182e',stroke=1.35){
   c.beginPath();c.arc(...p,r,0,2*PI);c.fillStyle=color;c.fill();
   if(stroke){c.strokeStyle=border;c.lineWidth=stroke;c.stroke()}
  }
  function textAt(p,label,tone=white,size=15,align='center'){
   c.save();c.font='bold '+(size*scale)+'px Arial,"Noto Sans CJK SC",sans-serif';c.textBaseline='middle';c.textAlign=align;
   c.lineWidth=3.5;c.strokeStyle='#06172fee';c.strokeText(label,...p);c.fillStyle=tone;c.fillText(label,...p);c.restore()
  }
  function arrow(from,to,color,width=1.4,sz=7){
   const along=unit(sub(to,from)),side=normal(from,to,sz*.46),end=sub(to,mul(along,sz));
   path([from,to],color,width);path([sum(end,side),to,sub(end,side)],color,1,[],color)
  }
  const card=[cw,ch,w,h,turn,B,G,quick].join();
  if(card!==cache){
   cache=card;backdrop.width=cw;backdrop.height=ch;base.setTransform(cw/w,0,0,ch/h,0,0);
   base.fillStyle='#06182e';base.fillRect(0,0,w,h);
   const rr=k*6378/6978;
   for(let m=0;m<90;m++){
    let x=(m*491.73+38)%w,y=(m*213.21+7)%h;
    base.fillStyle=m%5?'#a4daf043':'#d4e4ff84';base.fillRect(x,y,1.25,1.25)
   }
   base.globalAlpha=.72;flights.sphere(w,h,ox,oy,rr,u,v,f,quick,true,dpr,base);base.globalAlpha=1;
   base.beginPath();base.arc(ox,oy,rr,0,2*PI);base.strokeStyle='#74c8f167';base.lineWidth=1.1;base.stroke();
   // Translucent XZ slice, aligned to the ECEF axes in this view.
   const P=(x,z)=>sum(O,sum(mul(X,x),mul(zy,z)));
   if(Math.abs(sin(a))>.01){
    const grid=(p,q)=>paintLine(base,[p,q],'#67dcc632',.8);
    for(let m=-7;m<=7;m++){grid(P(-1.4,.2*m),P(1.45,.2*m));grid(P(.2*m,-1.4),P(.2*m,1.4))}
    const slice=range(161).map(m=>P(.914*cos(m*PI/80),.914*sin(m*PI/80)));
    paintLine(base,slice,'#71eac066',1.1,[], '#208d7d12')
   }
   if(Math.abs(cos(a))>.01){
    const orbit=range(201).map(m=>[ox+k*cos(m*PI/100),oy-k*cos(a)*sin(m*PI/100)]);
    paintLine(base,orbit,'#7cbfff77',1.1,[5,6]);
   }
  }
  c.drawImage(backdrop,0,0,w,h);
  // The orbit and XZ plane meet along OH; +X and ±Z always remain in XZ.
  function edgeRay(dir,tone,name,len,start=O){
   const vec=unit(dir),end=sum(start,mul(vec,len));
   arrow(start,end,tone,1.4,6.3*scale);textAt(sum(end,mul(vec,14*scale)),name,tone,13)
  }
  const inBox=(pt,direction,pad)=>{
   const [x,y]=pt,[dx,dy]=unit(direction);
   return Math.max(0,Math.min(dx>.001?(w-pad-x)/dx:dx<-.001?(pad-x)/dx:Infinity,dy>.001?(h-pad-y)/dy:dy<-.001?(pad-y)/dy:Infinity))
  };
  const showOne=Math.abs(cos(a))>.035,showTwo=Math.abs(sin(a))>.035;
  const height1=hypot(...sub(H,Spt)),height2=hypot(...sub(K,H));
  if(showTwo&&g){
   const zd=mul(zy,sz),len=Math.min(inBox(O,zd,27*scale),k*.36);
   if(len>12)edgeRay(zd,'#83d9c7',sz>0?'+Z':'−Z',len)
  }
  if(showOne&&b&&(!showTwo||Math.abs(sin(G))>.05||!g)){
   let yd=mul(yy,sy),len=Math.min(inBox(O,yd,26*scale),k*.42);
   if(len>20)edgeRay(yd,'#90caf7',sy>0?'+Y':'−Y',len);
  }
  path([sum(O,mul(X,-.25)),O],'#c2d6e666',1,[3,4]);
  const showX=showTwo||!g;
  if(showX){
   const len=Math.min(inBox(K,X,27*scale),Math.max(28,k*.2));
   if(len>8)edgeRay(X,'#c0e4ea','+X',len,K);
  }
  const alpha1=limit(Math.abs(cos(a))/.27,0,1),alpha2=limit(Math.abs(sin(a))/.27,0,1);
  const active1=t<100,active2=t>=100&&t<200;
  if(showTwo&&g){
   c.globalAlpha=alpha2;
   path([O,K,H],'#4cdcb8',2.1,[],active2?'#25d9b557':'#13bc9733');
   path([K,H],sea,2.25);
   c.globalAlpha=1;
  }
  if(showOne&&b){
   c.globalAlpha=alpha1;
   path([O,H,Spt],'#67b7ff',2.4,[],active1?'#379aff70':'#2e89ef47');
   path([H,Spt],sky,2.35);
   c.globalAlpha=1;
  }
  const merged=(!g||!showTwo);
  path([O,H],gold,3.25);
  function corner(p,a,b,tone){
   const n=Math.min(14*scale,hypot(...sub(b,p))*.25);
   if(n<4)return;
   const pa=mul(unit(sub(a,p)),n),pb=mul(unit(sub(b,p)),n);
   path([sum(p,pa),sum(p,sum(pa,pb)),sum(p,pb)],tone,1.6);
  }
  function angle(end,name,color){
   let t=Math.atan2(end[1]-oy,end[0]-ox),radius=k*.21;
   if(Math.abs(t)*radius<9)return;
   path(range(31).map(n=>[ox+radius*cos(n*t/30),oy+radius*sin(n*t/30)]),color,2.1);
   const z=radius+15*scale;textAt([ox+z*cos(t/2),oy+z*sin(t/2)],name,color,17)
  }
  if(showOne&&b){corner(H,O,Spt,sky);angle(Spt,b>0?'β':'|β|',sky)}
  if(showTwo&&g){corner(K,O,H,sea);angle(K,g>0?'γ':'|γ|',sea)}
  if(t<200&&b){
   const first=t<100,at=first?mix(Spt,H,t/100):mix(H,K,(t-100)/100),to=first?H:K;
   if(first||g){
    path([O,at],'#fff6c5',1.9,[5,4]);
    if(hypot(...sub(to,at))>24)arrow(at,mix(at,to,.83),gold,2.3,9);
    dot(at,12*scale,'#ffd77d59','',0);dot(at,5.4*scale,gold,white,1.4)
   }
  }
  const pad=16*scale;
  if(!b){
   dot(O,4,white);dot(H,6,gold);textAt([ox-12,oy+13],'O',white,16);
   textAt([H[0]-18,oy-24],'S0 = H = K',gold,16);
   textAt([.5*(ox+H[0]),oy-20],'r = ρ = x',gold,17);
   return;
  }
  dot(O,4.5*scale,white);textAt([ox-pad*.8,oy+pad*.75],'O',white,16);
  if(showOne&&b){
   dot(Spt,real?3.6:5.6*scale,white,sky,2);
   if(!real&&height1>32*scale){
    textAt(sum(mix(O,Spt,.57),normal(O,Spt,sy*pad)),'r',sky,18);
    textAt([H[0]+pad*1.22,(Spt[1]+oy)/2],b>0?'y':'|y|',sky,16);
   }
  }
  if(!merged&&g){
   dot(K,real?3.4:4.8*scale,sea);
   if(!real&&height2>36*scale){
    textAt(sum(mix(O,K,.58),normal(O,K,-sy*pad)),'x',sea,17);
    textAt(sum(mix(H,K,.52),normal(H,K,sy*pad)),g>0?'z':'|z|',sea,16)
   }
  }
  dot(H,real?3.45:5.3*scale,gold);
  const foot=g?'H':'H = K';
  if(real){
   const L=limit(w*.095,25,52),x=H[0],mid=ox+(x-ox)*.46;
   function leader(p,q,label,tone){path([p,q],tone,1.1);textAt([q[0],q[1]+(q[1]>oy?12:-12)*scale],label,tone,14)}
   if(showOne)leader(Spt,[x-20*scale,Spt[1]-sy*L],'S'+j,sky);
   if(!merged)leader(K,[x-26*scale,K[1]+sy*L],'K',sea);
   leader(H,[x+17*scale,oy-sy*.55*L],foot,gold);
   if(showOne)textAt([mid,oy-sy*(27*scale+height1*.5)],'OS = r',sky,14);
   if(!merged)textAt([mid,oy+sy*(27*scale+height2*.5)],'OK = x',sea,14);
   textAt([mid,oy],'OH = ρ',gold,14);
  }else{
   if(showOne&&height1>18)textAt([Spt[0],Spt[1]-sy*pad],'S'+j,sky,17);
   if(!merged&&height2>20)textAt([K[0],K[1]+sy*pad*1.27],'K',sea,16);
   if(!g||!showOne)textAt([H[0]-20*scale,oy+(showOne?1:-1)*sy*pad*1.5],foot,gold,15);
   else textAt([H[0]+pad*1.12,oy],'H',gold,16);
   textAt([ox+(H[0]-ox)*.52,oy],!g?'ρ = x':'ρ',gold,18)
  }
 }
 function progress(n){
  t=limit(n,0,200);time.value=Math.round(t);
  time.setAttribute('aria-valuetext',t===200?'投影完成':t<=100?'第一次投影 '+Math.round(t)+'%':'第二次投影 '+Math.round(t-100)+'%');
  describe();draw();
 }
 function stop(){
  cancelAnimationFrame(run);cancelAnimationFrame(roll);run=roll=0;busy=false;
  play.textContent='▶ 播放投影';play.setAttribute('aria-pressed','false')
 }
 function setView(to,smooth=true){
  stop();view=to;
  all('#projTabs button').forEach(e=>e.setAttribute('aria-pressed',String(view===e.dataset.key)));
  const dst=to==='first'?0:to==='second'?90:45,from=turn;
  if(!smooth||from===dst||reduced()){turn=dst;describe();draw();return}
  const start=performance.now();
  function anim(ts){
   let k=limit((ts-start)/660,0,1);turn=from+(dst-from)*k*k*(3-2*k);
   if(k<1){draw(true);roll=requestAnimationFrame(anim)}else{turn=dst;roll=0;draw()}
  }
  describe();roll=requestAnimationFrame(anim)
 }
 all('#projTabs button').forEach(btn=>btn.onclick=()=>{
  t=200;time.value=200;time.setAttribute('aria-valuetext','投影完成');setView(btn.dataset.key);
 });
 $('projTrue').onchange=()=>{stop();setView(view,false)};
 time.oninput=()=>{if(view!=='both'||busy||roll)setView('both',false);progress(+time.value)};
 play.onclick=()=>{
  if(busy){stop();return}
  setView('both',false);busy=true;
  const end=s.g?200:100,startAt=t>=end?0:t,start=performance.now();
  play.textContent='Ⅱ 暂停';play.setAttribute('aria-pressed','true');progress(startAt);
  function sweep(ts){
   if(!busy||section!==0||document.hidden){stop();return}
   const n=startAt+(ts-start)/24;
   const k=n<100||startAt>=100?n:Math.max(100,n-23);
   if(k>=end){stop();progress(200);return}
   progress(k);run=requestAnimationFrame(sweep)
  }
  run=requestAnimationFrame(sweep)
 };
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>draw()).observe(box);
 function update(state){
  s=state;const id=s.j+','+s.a;
  if(last!==id){
   last=id;stop();explain();t=200;time.value=200;time.setAttribute('aria-valuetext','投影完成');setView('both',false)
  }else draw()
 }
 return {update}
}
