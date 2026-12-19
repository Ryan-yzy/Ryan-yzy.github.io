'use strict';
// The global view illustrates uniform circular planes. Local planes are fitted
// to the workbook snapshot, and are not propagated as orbital elements.
function planeWalk(selectStar) {
 const dock=$('globeDock'),canvas=$('planeCanvas'),c=canvas.getContext('2d');
 const pi=Math.PI,rad=pi/180,T=pi*2,sin=Math.sin,cos=Math.cos;
 const R=6378/6978, bound=(v,a,b)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+t*(b-a);
 const earth=document.createElement('canvas'),scratch=earth.getContext('2d');
 const col=['#c39afc','#66baff','#55f0c9'],amber='#ffc663';
 const angles=[[0,0],[-1,0],[-.5,1],[.5,1],[1,0],[.5,-1],[-.5,-1]];
 const point=(b,g)=>[cos(b)*cos(g),sin(b),cos(b)*sin(g)];
 const dotp=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 const magnitude=v=>Math.hypot(v[0],v[1],v[2]);
 const unit=v=>{let len=magnitude(v);return v.map(x=>x/len)};
 const unitText=v=>v.toFixed(2).replace(/\.?0+$/,'')+'°';
 const changeText=(id,val)=>{if($(id).textContent!==val)txt(id,val)};
 const velocityReduced=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const toggle=(id,pressed)=>$(id).setAttribute('aria-pressed',String(pressed));
 const viewButtons=all('#walkSteps button');
 let step=0,sc=-1,alpha=8,planes=22,q=45,phase=.5,choice=3,pose=null,axis=false,tween=0,playID=0,drawID=0,hand=null,hit=[],settle=0;
 let mask=null,renderKey='',maskW=1536,maskH=768,lastWidth=0,lastHeight=0;
 const results=[0,1].map(i=>{
   const pts=S[i].concat(DATA.extra[i]),d=pts.map(x=>dist(x,pts[0])).sort((a,b)=>a-b);
   return {near:d[1].toFixed(2),diagonal:d[6].toFixed(2),next:d[7].toFixed(2),total:d.length};
 });
 function preset(n,side=false){
  if(n<2&&side) return {lon:90,lat:0,roll:0,z:0};
  if(n===0)return {lon:-29,lat:24,roll:-19,z:0};
  if(n===1)return {lon:-33,lat:26,roll:15,z:0};
  if(side||n===4)return {lon:0,lat:0,roll:0,z:1};
  return {lon:n===2?-20:-10,lat:n===2?19:13,roll:n===2?8:1,z:1};
 }
 function readMask(){
  const map=document.createElement('canvas');map.width=maskW;map.height=maskH;
  const pen=map.getContext('2d',{willReadFrequently:true});
  pen.fillStyle='#fff';
  for(const shape of landRings){
   pen.beginPath();
   for(const path of shape){
    for(let i=0;i<path.length;i+=2){
     const x=(.5+path[i]/36000)*maskW,y=(.5-path[i+1]/18000)*maskH;
     if(i)pen.lineTo(x,y);else pen.moveTo(x,y)
    }
    pen.closePath()
   }pen.fill('evenodd')
  }mask=pen.getImageData(0,0,maskW,maskH).data;
 }
 // Cast each display pixel onto the visible hemisphere. Position, occlusion,
 // continents and illumination all use the same orthographic 3D camera.
 function sphere(w,h,x,y,size,U,V,F,quick,cut,dpr,target=c){
  if(!mask)readMask();
  const key=[w,h,x,y,size,...U,...V,...F,dpr,quick,cut].join(',');
  const scale=quick?.60:Math.min(1.75,dpr),pad=2;
  const x0=Math.max(0,Math.floor(x-size)-pad),y0=Math.max(0,Math.floor(y-size)-pad);
  const width=Math.ceil(Math.min(w,x+size+pad)-x0),height=Math.ceil(Math.min(h,y+size+pad)-y0);
  if(width<1||height<1)return;
  if(renderKey!==key){
   renderKey=key;const W=earth.width=Math.ceil(width*scale),H=earth.height=Math.ceil(height*scale);
   const img=scratch.createImageData(W,H),buf=img.data;
   const dx=width/(W*size),dy=height/(H*size),k1=maskW/T,k2=maskH/pi;
   for(let j=0,idx=0;j<H;j++){
    const v=(y-y0)/size-(j+.5)*dy,lim=1-v*v;
    for(let i=0;i<W;i++,idx+=4){
     const u=(x0-x)/size+(i+.5)*dx,z2=lim-u*u;
     if(z2<0)continue;
     const f=Math.sqrt(z2),X=u*U[0]+v*V[0]+f*F[0],Y=u*U[1]+v*V[1]+f*F[1],Z=u*U[2]+v*V[2]+f*F[2];
     const mx=Math.min(maskW-1,Math.max(0,Math.floor(k1*Math.atan2(Y,X)+maskW/2))),my=Math.min(maskH-1,Math.max(0,Math.floor(maskH/2-k2*Math.asin(bound(Z,-1,1)))));
     const land=mask[(my*maskW+mx)*4+3]/255;
     const l=bound(-.53*u+.56*v+.61*f,0,1),edge=1-f,rim=edge*edge*edge*edge,foam=land*(.23+.77*l),t=cut?.56:1;
     buf[idx]=5+t*(5+9*l+foam*23+rim*44);
     buf[idx+1]=19+t*(15+42*l+foam*59+rim*100);
     buf[idx+2]=40+t*(19+62*l+foam*36+rim*112);buf[idx+3]=255;
    }
   }
   scratch.putImageData(img,0,0)
  }
  target.drawImage(earth,x0,y0,width,height);
 }
 function paint(quick=false) {
  if(section!==0||!pose)return;
  const w=dock.clientWidth,h=dock.clientHeight;
  if(!w||!h)return;
  lastWidth=w;lastHeight=h;
  const small=w<475,dpr=Math.min(2,window.devicePixelRatio||1);
  const cw=Math.round(w*dpr),ch=Math.round(h*dpr);
  if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch}
  c.setTransform(cw/w,0,0,ch/h,0,0);c.clearRect(0,0,w,h);
  const {lon,lat,roll,z}=pose,L=lon*rad,B=lat*rad,W=roll*rad;
  const F=[cos(B)*cos(L),cos(B)*sin(L),sin(B)];
  const E=[-sin(L),cos(L),0],N=[-sin(B)*cos(L),-sin(B)*sin(L),cos(B)];
  const U=E.map((v,i)=>v*cos(W)-N[i]*sin(W)),V=N.map((v,i)=>v*cos(W)+E[i]*sin(W));
  const full=Math.min((w-22)/2,(h-19)/2),gap=alpha*rad,local=Math.min((w-18)/(4.65*gap),(h-18)/(3.55*gap));
  const k=full*Math.pow(local/full,z),ox=w/2-k*z*U[0],oy=h/2+k*z*V[0],rr=k*R;
  const proj=v=>[ox+k*dotp(v,U),oy-k*dotp(v,V),dotp(v,F)];
  const hidden=p=>p[2]<0&&((p[0]-ox)**2+(p[1]-oy)**2)<rr*rr;
  const inside=([a,b],margin=0)=>a>=margin&&a<=w-margin&&b>=margin&&b<=h-margin;
  const cut=$('cutaway').checked,extra=$('wholeOrbit').checked;
  const circle=(x,y,re,fill,s='',sw=1)=>{
   c.beginPath();c.arc(x,y,re,0,T);if(fill){c.fillStyle=fill;c.fill()}
   if(s){c.strokeStyle=s;c.lineWidth=sw;c.stroke()}
  };
  function stroke(pts,co,width=1,dash=[],fill=''){
   if(pts.length<2)return;
   c.beginPath();c.moveTo(pts[0][0],pts[0][1]);
   for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);
   if(fill){c.closePath();c.fillStyle=fill;c.fill()}
   c.lineWidth=width;c.setLineDash(dash);c.strokeStyle=co;c.stroke();c.setLineDash([])
  }
  function path(pts,keep,co,width=1,dash=[]){
   let series=[];
   for(let p of pts){
    if(keep(p))series.push(p);
    else if(series.length){stroke(series,co,width,dash);series=[]}
   }
   stroke(series,co,width,dash)
  }
  function type(x,y,str,color='#eefaff',sz=12,align='center',weight=540){
   c.font=(weight>=600?'bold ':'normal ')+sz+'px Arial,"Noto Sans CJK SC",sans-serif';c.textAlign=align;c.textBaseline='middle';
   c.lineWidth=3;c.strokeStyle='#06152dd9';c.strokeText(str,x,y);c.fillStyle=color;c.fillText(str,x,y)
  }
  function pin(x,y,co,large){
   let q=large?6.8:5;
   if(small)q*=.85;
   circle(x,y,q+5,co+'2b');circle(x,y,q+1.5,'#06172d',co,1.4);circle(x,y,q-.9,co);
  }
  function link(p,x,y,caption,color,align){
    if(align==='right')x-=caption==='p'?14:29;
    stroke([p,[x-21,y],[x-6,y]],color+'b0',1);
    circle(p[0],p[1],2.2,color);
    type(x,y,caption,color,small?11:13,'left',650)
  }
  c.lineCap='round';c.lineJoin='round';
  for(let i=0;i<153;i++){
   const X=(i*319.346+57)%w,Y=(i*107.814+7)%h;
   if((X-ox)**2+(Y-oy)**2>rr*rr)circle(X,Y,i%9?.55:.95,i%9?'#93c0e84f':'#a2d8fc80')
  }
  if(z<.96){
   c.save();c.shadowBlur=24*dpr;c.shadowColor='#218cda99';
   circle(ox,oy,rr,'#145080');c.restore();
  }
  sphere(w,h,ox,oy,rr,U,V,F,quick,cut,dpr);
  // Latitude and longitude follow the ECEF axes even when the camera rotates.
  const gridStep=z>.6?(sc?2:4):15;
  const geo=(lon,lat)=>proj([R*cos(lat)*cos(lon),R*cos(lat)*sin(lon),R*sin(lat)]);
  const front=p=>p[2]>=0&&inside(p,-10);
  const span=z>.6?36:180;
  for(let u=-span;u<span;u+=gridStep){
   let lonLine=[],latLine=[];
   for(let j=-90;j<=90;j+=z>.6?1:3)lonLine.push(geo((z>.6?Math.round(lon/gridStep)*gridStep+u:u)*rad,j*rad));
   path(lonLine,front,'#9bd9fa25',.75);
   const latVal=z>.6?Math.round(lat/gridStep)*gridStep+u:u;
   if(Math.abs(latVal)<90){
    for(let j=-180;j<=180;j+=z>.6?1:3)latLine.push(geo(j*rad,latVal*rad));
    path(latLine,front,latVal?'#9bd9fa25':'#a2d7ee4c',latVal?.7:1.1);
   }
  }
  circle(ox,oy,rr,'','#86c8ff99',1.1);
  const rot=step===0?pi/planes:gap;
  const smallRing=step===0?Math.floor(planes/2):1;
  const endRing=step===0?planes-smallRing-1:1;
  const axisView=Math.abs(F[1])>.9999;
  const specs=[];
  for(let m=-smallRing;m<=endRing;m++){
   const g=m*rot,major=Math.abs(m)<=1;
   let pts=[];
   const pieces=major?300:164;
   for(let i=0;i<=pieces;i++)pts.push(proj(point(T*i/pieces,g)));
   const co=major?col[m+1]:'#a1c5ed';
   specs.push({m,g,major,pts,co});
  }
  specs.sort((a,b)=>Number(a.major)-Number(b.major)||Math.abs(b.m)-Math.abs(a.m));
  if(step===1&&cut){
   for(let {co,pts} of specs)stroke(pts,co+'1a',1,[],co+'14');
   const e=proj([0,-1,0]),f=proj([0,1,0]);
   if(!axisView)stroke([e,f],'#bed5ee85',1.2,[3,5]);
   circle(ox,oy,3,'#f7fbff');
   if(inside([ox,oy],14))type(ox-10,oy+12,'O','#eefaff',12)
  }
  for(let {pts,major,co} of specs){
   if(cut)path(pts,p=>hidden(p)&&inside(p,-30),co+(major?'84':'35'),major?1.2:.7,[3,4]);
   path(pts,p=>!hidden(p)&&inside(p,-30),co+(major?'ef':sc?'4f':'78'),major?(small?1.65:2.1):.85);
  }
  hit=[];
  const bShift=step===3?phase:.5;
  const starPos=(row,slot)=>proj(point((slot+(Math.abs(row)%2?bShift:0))*gap,row*rot));
  if(z<.5&&extra){
   for(let {m,major,co} of specs){
    for(let j=0;j<q;j++){
     const p=starPos(m,j);if(hidden(p)||!inside(p,1))continue;
     circle(p[0],p[1],major?(sc?1.65:2.1):(sc?.82:1.1),co+(major?'ec':'85'));
    }
   }
  }
  if(z<.55){
   let p=proj([1,0,0]);
   if(inside(p,7)&&(!hidden(p)||cut)){
    pin(p[0],p[1],amber,true);type(p[0],p[1]+(p[1]>h-23?-18:20),'S0',amber,13,'center',700)
   }
   if(z<.1){
    if(axisView){
     const xs=Math.min(w-34,ox+full+26);
     for(const m of [1,0,-1]){
      const a=m*rot;
      const start=[ox+.77*full*cos(a),oy+.77*full*sin(a)];
      if(w>h+104)link(start,xs,oy+m*(small?33:37),m===1?'p+1':m===-1?'p−1':'p',col[m+1],'left');
      else link([ox+.51*full*cos(a),oy+.51*full*sin(a)],w-8,oy+m*34,m===1?'p+1':m===-1?'p−1':'p',col[m+1],'right');
     }
     type(w/2,h-13,'从 +Y 轴看向地心','#dceeff',small?11:12)
    }else{
     const tagX=w-5;let tags=[];
     for(let m of [1,0,-1]){
      const spots=specs.find(v=>v.m===m).pts.filter(p=>p[2]>.15&&inside(p,4));
      if(!spots.length)continue;
      const target=spots.reduce((p,b)=>Math.abs(b[0]-w/2-full*.39)<Math.abs(p[0]-w/2-full*.39)?b:p);
      tags.push({p:target,m});
     }
     tags.sort((a,b)=>a.p[1]-b.p[1]);
     if(w>1.17*h)tags.forEach(({m,p},i)=>{
      const lab=m===1?'p+1':m===-1?'p−1':'p',ty=h*.42+(i-1)*Math.min(60,h*.15);
      link(p,tagX,ty,lab,col[m+1],'right')
     })
    }
   }
  }else{
   // With the camera close to +X, the secondary arc may lie behind Earth.
   // Keep only the local segment of each plane for the candidate overlay.
   const visible=p=>inside(p,3)&&p[2]>0;
   if(step===4){
    for(let raw of DATA.extra[sc]){
     const p=proj(unit(raw));if(visible(p))circle(p[0],p[1],small?2.6:3.6,'#afc8de99','#e7f3ff88',.7)
    }
   }else{
    for(let m=-1;m<=1;m++)for(let i=-5;i<=5;i++){
     const p=starPos(m,i);if(visible(p))circle(p[0],p[1],small?3.2:4.3,(m&&step===2?'#b3cddd':col[m+1])+'ac','#001930bb',1);
    }
   }
   const marks=angles.map(([t,m],j)=>{
    const pos=step===4?S[sc][j].map(a=>a/6978):point((t+(m?bShift-.5:0))*gap,m*gap);
    return {p:proj(pos),row:m,beta:t+(m?bShift-.5:0),j};
   });
   const picked=marks.filter(({row,beta})=>!row||step===4||(step===3&&Math.abs(beta)<=.500001));
   const p0=marks[0].p;
   if(step===4){
    for(let v of marks.slice(1))stroke([p0,v.p],'#b5dbf18a',1,[4,5]);
    const order=[1,2,3,4,5,6,1].map(j=>marks[j].p);
    stroke(order,'#cdeafb93',1,[4,5],'#55ced818');
   }
   if(step===3){
    for(const v of marks.filter(x=>x.row===1)){
     const xx=v.p;
     const foot=proj(point(v.beta*gap,0));
     stroke([xx,foot],'#c6eff9b0',1.15,[4,4]);
     if(Math.abs(v.beta)>.001)circle(...foot.slice(0,2),2.2,'#d1fbfc');
    }
   }
   if(step===2){
    const h0=marks[0].p,h1=marks[4].p;
    const xx=(h0[0]+h1[0])/2,yy=(h0[1]+h1[1])/2;
    if(h1[0]-h0[0]>40)type(xx,yy-14,alpha+'°','#f3fbff',small?12:15);
   }
   for(let {p,row,beta,j} of picked){
    if(!visible(p))continue;
    let [x,y]=p,co=j?col[row+1]:amber,sel=j===choice&&step===4;
    if(sel)circle(x,y,small?12:15,'','#ffdf9c',1.7);
    pin(x,y,co,!j||sel);hit.push({x,y,j});
    const hh=small?18:21,sz=small?12:14;
    type(x,y-hh,'S'+j,j?'#f9fdff':amber,sz,'center',700);
    let a=beta*alpha;
    type(x,y+hh,(a>1e-6?'+':'')+unitText(a).replace('-','−'),co,small?10.5:12,'center',620);
   }
   for(const m of [1,0,-1]){
    let p=proj(point(-1.95*gap,m*gap));
    if(p[1]>13&&p[1]<h-15)type(7,p[1]-12,m===1?'p+1':m===-1?'p−1':'p',col[m+1],small?11:13,'left',660);
   }
  }
 }
 const digits=v=>Math.abs(v)<1e-6?'0°':(v>0?'+':'−')+unitText(Math.abs(v));
 function guide(){
  const a=alpha,b=a/2,spread=180/planes,summary=results[sc],t=a*phase;
  const rows=items=>items.map(([k,x])=>'<div><span>'+k+'</span><b>'+x+'</b></div>').join('');
  const numStars=planes*q;
  const caseText=sc?'稠密':'稀疏';
  changeText('walkCount','0'+(step+1)+' / 05　'+['全局示意','局部几何反推','参考轨道','相位对照','附件坐标'][step]);
  changeText('viewName',['轨道面全景','三个过地心的平面','参考面 p','两侧轨道面','表 10 · 七星'][step]);
  changeText('walkHeading',[
   planes+' 个轨道面如何环绕地球？',
   '留下参考面和相邻两面',
   '从中央星向两侧各走一格',
   phase===.5?'为什么两侧各有两颗？':phase===0?'对齐时，每侧只有一颗最近':'观察邻星怎样逐渐移开',
   '从 '+summary.total+' 颗候选星中选出七颗'
  ][step]);
  changeText('walkDesc',[
   '每条轨道圈都在一个经过地心的平面内。蓝色为参考面，青色和紫色标出它两侧的邻面。打开“整轨星点”，看每个圆上怎样等间隔放置 '+q+' 颗星。',
   '把其余轨道暂时隐藏。三个圆面都通过地心 O，沿同一条 Y 轴相交。点“沿共轴看”，圆面就会投影成三条直线，便于看出张开的角度。',
   '放大到 S0 附近。沿参考面 p，选中央星 S0 和左右紧邻的 S1、S4。三个点依次对应第 k−1、k、k+1 个星位。',
   phase===.5?'青、紫两排相对中间一排错开半个星间隔。每个邻面上，离 S0 最近的两个星位对称分布，分别落在中间一排相邻两颗星之间。':'拖动错位滑块，使两侧轨道上的卫星相对参考面移动。大圆点标出中央三颗和两侧当前最近的星，小圆点是其余星位。',
   '回到附件快照。以 S0 为中心，按三维直线距离从小到大排序，前六颗邻星恰好与华为表 10 一致。点图中任一颗星可查看它的距离。'
  ][step]);
  const aStep=phase===.5;
  const v=S[sc][choice],row=angles[choice][1],len=dist(v,S[sc][0]),u=angles[choice][0];
  $('walkEq').innerHTML=[
   rows([['全星座',planes+' × '+q+' = '+num(numStars)+' 颗'],['同轨间隔 α','360° ÷ '+q+' = '+a+'°'],['示意面间隔','180° ÷ '+planes+' ≈ '+unitText(spread)]]),
   rows([['青色 · p+1','γ = +'+a+'°'],['蓝色 · p','γ = 0°'],['紫色 · p−1','γ = −'+a+'°']]),
   rows([['S1　左邻','β = −'+a+'°'],['S0　中央','β = 0°'],['S4　右邻','β = +'+a+'°']]),
   rows([['两侧错位量',unitText(t)+' / '+a+'°'],['每侧最近星位',aStep?'−'+b+'°、+'+b+'°':digits(t)],['当前选中',aStep?'2 + 3 + 2 = 7 颗':'1 + 3 + 1 = 5 颗']]),
   rows([['选中 S'+choice,row===1?'相邻面 p+1':row===-1?'相邻面 p−1':'参考面 p'],['沿轨角 β',digits(u*a)],['与 S0 的距离',len.toFixed(2)+' km']])
  ][step];
  const tips=[
   '全景把轨道面在半圈内均分。面转过 180° 就与原平面重合。这是教学假设，图中的整轨星点不代表真实星历。',
   (sc?'本例全景的 4° 与局部几何的 4° 数值相同。':'全景示意取 8.18°。这里按附件坐标改用 8°。')+'γ 表示局部轨道面相对于参考面的旋转角。',
   'β 是沿轨道量起的角位置，以离 +X 方向最近的位置为 0°。本面每段相差 '+a+'°。下一步只移动青、紫两排的星点。',
   aStep?'上排取 S2、S3，下排取 S6、S5。点“对齐”再点“错开半格”，比较两种排布。':'当前是对照实验。错位达到 '+b+'° 时，两侧各有两颗星到 S0 等距，恢复附件的七星布局。',
   'S1、S4 距 S0 约 '+summary.near+' km，另外四颗邻星约 '+summary.diagonal+' km。最近的未选星距离为 '+summary.next+' km。'
  ];
  changeText('guideTip',tips[step]);
  $('shiftTools').hidden=step!==3;
  $('goStar').hidden=step!==4;
  changeText('goStar','接着算 S'+choice+' 的坐标与斜距 ↓');
  changeText('shiftValue',unitText(t));changeText('shiftHalf','错开半格 · '+b+'°');
  $('rowShift').value=Math.round(phase*200);tint($('rowShift'));
  $('rowShift').setAttribute('aria-valuetext',unitText(t));
  $('prevWalk').disabled=step===0;changeText('nextWalk',step===4?'从头再看 ↺':'下一步 →');
  $('wholeOrbit').parentElement.hidden=step>1;$('cutaway').parentElement.hidden=step>1;
  changeText('viewAxis',step<2?'沿共轴看':'正看七星');
  if(step>=2)changeText('viewAxis',step===4?'倾斜观察':'正视轨道');
  toggle('viewAxis',axis);
  changeText('globeHint',step<2?'拖动球体改变视角':step===4?'点击任意入选星，查看与 S0 的距离':'星下方数字为沿轨角 β，拖动可旋转');
  canvas.setAttribute('aria-label',caseText+'星座，第 '+(step+1)+' 步。'+$('walkHeading').textContent+'。'+$('walkDesc').textContent);
  viewButtons.forEach((b,j)=>b.setAttribute('aria-current',j===step?'step':'false'));
  if($('orderRows').dataset.scene===caseText)return;
  $('orderRows').dataset.scene=caseText;
  $('orderRows').innerHTML=[2,3,1,0,4,6,5].map(j=>{
   let [x,y]=angles[j];
   return '<tr><td>'+['p−1','p','p+1'][1+y]+'</td><td>'+(x<0?'k−1':x===1?'k+1':'k')+'</td><td>S'+j+'</td><td>'+digits(x*a)+'</td><td>'+digits(y*a)+'</td></tr>'
  }).join('');
  changeText('rankTest','按'+caseText+'场景的 '+summary.total+' 个候选位置复算，六颗邻星中最远的距离为 '+summary.diagonal+' km，下一颗为 '+summary.next+' km。按距离选六颗邻星能复现这个快照。提案没有将这一选法规定为任意时刻的统一规则。');
 }
 function stop(){
   clearTimeout(playID);playID=0;
   $('playWalk').innerHTML='<span aria-hidden="true">▶</span> 自动演示';toggle('playWalk',false);
 }
 function cancel(){cancelAnimationFrame(tween);tween=0;clearTimeout(settle)}
 function orient(dest,ms=620,shiftFrom=null){
  cancel();
  if(!pose||!ms||velocityReduced()){pose=dest;paint();return}
  let src={...pose},start=performance.now();
  const ease=t=>t*t*(3-2*t);
  function frame(now){
   let t=bound((now-start)/ms,0,1),a=ease(t);
   for(let key of ['lon','lat','roll','z'])pose[key]=mix(src[key],dest[key],a);
   if(shiftFrom!==null){
    const rate=ease(bound((t-.22)/.78,0,1));
    const val=mix(shiftFrom,.5,Math.floor(rate*100)/100);
    if(phase!==val){phase=val;guide()}
   }
   if(t<1){paint(true);tween=requestAnimationFrame(frame)}
   else{pose=dest;tween=0;if(shiftFrom!==null){phase=.5;guide()}paint()}
  }
  tween=requestAnimationFrame(frame)
 }
 function gotoStep(n,auto=false,ms){
  const prev=step;
  if(!auto)stop();
  hand=null;step=bound(n,0,4);phase=.5;axis=false;
  $('cutaway').checked=step===1;
  if(step===0&&prev===4)$('wholeOrbit').checked=false;
  guide();
  orient(preset(step),ms??((step===2&&prev===1)?1250:step===3?1200:730),step===3?0:null);
 }
 function play(){
  if(playID){stop();return}
  if(step===4)gotoStep(0,true);
  if(step===3&&phase!==.5)gotoStep(3,true);
  $('playWalk').innerHTML='<span aria-hidden="true">Ⅱ</span> 暂停演示';toggle('playWalk',true);
  function advance(){
   if(section!==0||document.hidden||step===4){stop();return}
   gotoStep(step+1,true);
   if(step===4)stop();else playID=setTimeout(advance,step===3?6800:5650)
  }
  playID=setTimeout(advance,step===0?4100:5400)
 }
 function update(i){
  if(sc!==i){
   stop();cancel();sc=i;alpha=sc?4:8;q=sc?90:45;planes=sc?45:22;phase=.5;axis=false;
   pose=preset(step);guide();
  }
  paint()
 }
 function restore(){
  stop();axis=false;phase=step===3?Math.round(phase*200)/200:.5;
  guide();orient(preset(step))
 }
 viewButtons.forEach((e,i)=>e.onclick=()=>gotoStep(i));
 $('nextWalk').onclick=()=>gotoStep((step+1)%5);
 $('prevWalk').onclick=()=>gotoStep(step-1);
 $('playWalk').onclick=play;
 $('viewHome').onclick=restore;
 $('viewAxis').onclick=()=>{
   stop();axis=!axis;if(tween&&step===3)phase=.5;guide();
   const dest=axis&&step===4?{lon:-30,lat:28,roll:10,z:1}:preset(step,axis);
   orient(dest)
 };
 $('wholeOrbit').onchange=$('cutaway').onchange=()=>{stop();paint()};
 function align(v){stop();if(tween)pose=preset(step,axis);cancel();phase=v/200;pose.z=1;guide();paint()}
 $('rowShift').oninput=e=>align(+e.target.value);
 $('shiftZero').onclick=()=>align(0);$('shiftHalf').onclick=()=>align(100);
 $('goStar').onclick=()=>{stop();selectStar(choice);jumpLesson('coordinates')};
 function rotate(lon,lat){
   axis=false;toggle('viewAxis',false);
   pose.lon=bound(lon,step>1?-52:-176,step>1?52:176);
   pose.lat=bound(lat,step>1?-52:-85,step>1?52:85);
   if(!drawID)drawID=requestAnimationFrame(()=>{drawID=0;paint(true)});
   clearTimeout(settle);settle=setTimeout(()=>paint(),130)
 }
 dock.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0)return;
   stop();if(tween){cancel();pose=preset(step,axis);if(step===3)phase=.5;guide();paint()}
   hand={id:e.pointerId,x:e.clientX,y:e.clientY,pose:{...pose}};
   dock.setPointerCapture(e.pointerId)
 });
 dock.addEventListener('pointermove',e=>{
   if(!hand||hand.id!==e.pointerId)return;
   let dx=e.clientX-hand.x,dy=e.clientY-hand.y;
   if(Math.hypot(dx,dy)<4)return;
   let theta=hand.pose.roll*rad,speed=step<2?.39:.22;
   rotate(hand.pose.lon-(dx*cos(theta)-dy*sin(theta))*speed,hand.pose.lat+(dx*sin(theta)+dy*cos(theta))*speed)
 });
 dock.addEventListener('pointerup',e=>{
   if(!hand||e.pointerId!==hand.id)return;
   if(step===4&&Math.hypot(hand.x-e.clientX,hand.y-e.clientY)<6){
    const {left,top}=dock.getBoundingClientRect();let d=28;
    for(let p of hit){
     const v=Math.hypot(e.clientX-left-p.x,e.clientY-top-p.y);
     if(v<d){choice=p.j;d=v}
    }
    if(d<28){selectStar(choice);guide()}
   }
   hand=null;paint()
 });
 for(let name of ['pointercancel','lostpointercapture'])dock.addEventListener(name,()=>{hand=null});
 dock.onkeydown=e=>{
  if(e.key==='Enter'){restore();return}
  if(step===4&&/^[0-6]$/.test(e.key)){choice=+e.key;selectStar(choice);guide();paint();return}
  const dirs={ArrowUp:[0,8],ArrowDown:[0,-8],ArrowLeft:[-8,0],ArrowRight:[8,0]};
  const p=dirs[e.key];if(!p)return;
  e.preventDefault();stop();if(tween){pose=preset(step,axis);phase=.5;guide()}cancel();rotate(pose.lon+p[0],pose.lat+p[1]);
 };
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>{
  if(dock.clientWidth!==lastWidth||dock.clientHeight!==lastHeight)paint()
 }).observe(dock);
 if(typeof IntersectionObserver!=='undefined')new IntersectionObserver(entries=>{
  if(!entries[0].isIntersecting&&playID)stop();
 }).observe($('planes'));
 function select(j){
   if(choice===j)return;
   choice=j;
   if(step===4&&sc===scene){guide();paint()}
 }
 return {update,stop,sphere,select};
}
