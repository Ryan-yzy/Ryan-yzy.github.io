'use strict';
const Figures=(()=>{
 const {PI,cos,sin,asin,atan2,sqrt,abs,min,max,hypot}=Math;
 const {rad,rt,R}=Geo,sea='#008681',blue='#2868ac',ink='#103854',dim='#526e8a',amber='#bd5216',gray='#9db2c8',white='#fff';
 const f=x=>+x.toFixed(2),fmt=(x,n=2)=>x.toLocaleString('en-US',{minimumFractionDigits:n,maximumFractionDigits:n});
 const sample=(n,fn)=>Array.from({length:n},(_,i)=>fn(i));
 const pol=(a,l,t)=>[a[0]+l*cos(t),a[1]-l*sin(t)];
 const point=p=>f(p[0])+','+f(p[1]);
 const path=(pts,c=blue,w=1.5,fill='none',dash='')=>`<path d="M${pts.map(point).join('L')}" stroke="${c}" stroke-width="${w}" fill="${fill}" stroke-dasharray="${dash}" stroke-linejoin="round" stroke-linecap="round"/>`;
 const line=(a,b,c,w,dash)=>path([a,b],c,w,'none',dash);
 const arc=(p,r,a,b,c,w=2)=>path(sample(41,i=>pol(p,r,a+(b-a)*i/40)),c,w);
 const disk=(p,r,c,stroke='none',w=1.5)=>`<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f(r)}" fill="${c}" stroke="${stroke}" stroke-width="${w}"/>`;
 const tx=(x,y,t,c=ink,sz=17,anchor='middle',bold=600)=>`<text x="${f(x)}" y="${f(y)}" text-anchor="${anchor}" font-size="${sz}" fill="${c}" font-weight="${bold}" paint-order="stroke" stroke="#f5faff" stroke-width="4" stroke-linejoin="round">${t}</text>`;
 const hex=(p,l,fill='#e4f4f4',c=sea,w=1)=>path(sample(7,i=>pol(p,l,(30+i*60)*rad)),c,w,fill);
 const space=(p,sel=true,k=1)=>`<g transform="translate(${point(p)}) scale(${k}) rotate(-21)" fill="${sel?amber:blue}" stroke="white" stroke-width="1.4"><rect x="-28" y="-6" width="56" height="12" rx="2"/><path d="M-20 -6v12m8-12v12m24-12v12m8-12v12"/><rect x="-7" y="-10" width="14" height="20" rx="3" fill="${sel?'#ed912a':ink}"/><path d="M-8 10Q0 24 8 10Z"/></g>`;
 function frame(label,v,h=410){
   return `<svg viewBox="0 0 620 ${h}" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="land" x2="0" y2="1"><stop stop-color="#b7e3e8"/><stop offset="1" stop-color="#e8f4fd"/></linearGradient></defs>${v}</svg>`;
 }
 function cover(m,s){
   const k=min(246/m.h,393/(R*sin(m.psi))),O=[108,292+R*k],P=[108,292],S=[108,292-m.h*k],Q=pol(O,R*k,PI/2-m.psi);
   const curve=t=>pol(O,R*k,PI/2-t);
   let v=path([...sample(101,i=>curve(Math.asin((6.2*i-108)/(R*k)))),[620,411],[0,411]],'none',0,'url(#land)');
   v+=path(sample(101,i=>curve(Math.asin((6.2*i-108)/(R*k)))),blue,2);
   v+=line(P,S,blue,2.5)+line(P,[P[0],396],gray,1.5,'5 5');
   v+=arc(O,R*k,PI/2-m.psi,PI/2,sea,s===3?6:4);
   v+=line(S,Q,ink,2.2)+line(Q,pol(Q,77,-PI/2-m.psi),gray,1.5,'5 5');
   v+=line(pol(Q,197,PI-m.psi),pol(Q,126,-m.psi),amber,1.8,'6 4');
   v+=arc(Q,min(83,hypot(S[0]-Q[0],S[1]-Q[1])*.35),PI-m.psi-m.e*rad,PI-m.psi,amber,3);
   const et=pol(Q,110,PI-m.psi-m.e*rad/2);
   v+=tx(...et,m.e+'°',amber,19)+tx(Q[0]+41,Q[1]+37,'Q₀',ink,20)+tx(90,323,'P₀',ink,19);
   v+=disk(P,6,sea,white)+disk(Q,6,amber,white)+space(S);
   v+=tx(151,S[1]+1,'S₀',ink,19,'start')+tx(96,(S[1]+P[1])/2,'h',blue,21,'end')+tx(122,(S[1]+P[1])/2,m.h+' km',blue,16,'start');
   v+=tx((Q[0]+P[0])/2,359,'r = '+fmt(m.r)+' km',sea,19);
   const o=[510,111],u=pol(o,68,PI/2),t=pol(o,68,PI/2-m.psi);
   v+=disk(o,68,'#e1f3f7',blue,1.3)+line(o,u,sea,2)+line(o,t,amber,2)+arc(o,68,PI/2-m.psi,PI/2,sea,4)+disk(o,3,ink)+tx(510,134,'O')+tx(476,44,'P₀',sea,16)+tx(546,44,'Q₀',amber,16)+tx(510,203,'ψ = '+fmt(m.psi/rad,3)+'°',ink,17);
   if(s===0)v+=disk(S,36,'none',blue,1);
   if(s===1)v+=disk(Q,13,'none',amber,2);
   if(s===2)v+=arc(o,35,PI/2-m.psi,PI/2,ink,3);
   return frame('卫星、覆盖边缘、当地水平线与地心角',v);
 }
 function single(m,s){
   let v='',O=[310,201];
   if(s===0){
     const a=145,T=[O[0]+a,O[1]];
     for(let j=0;j<6;j++)v+=hex(pol(O,a,j*PI/3),a/rt,'#e1eff755',gray);
     v+=hex(O,a/rt,'#bcebe9',sea,2)+line(O,T,ink,2)+disk(T,6,blue,white)+disk(O,7,sea,white);
     v+=tx(310,230,'P₀ = B₀',sea)+tx(456,230,'B₁',blue)+tx(382,185,'D = '+m.D+' km',ink,17);
     v+=line(O,[O[0],O[1]-a/rt],amber,2,'5 4')+tx(300,159,'D / √3',amber,16,'end');
   }else if(s===3){
     const b=[...m.outer].sort((a,b)=>b.x-a.x||b.y-a.y)[0],k=78/m.D,ang=atan2(b.y,b.x);
     const map=(x,y)=>[310+k*(x-b.x),205-k*(y-b.y)];
     v+=path(sample(151,i=>{const t=ang+(i-75)*.012;return map(m.r*cos(t),m.r*sin(t))}),sea,3);
     for(let i=-8;i<=8;i++)for(let j=-5;j<=5;j++){
       const x=b.x+m.D*(i+j/2),y=b.y+m.D*rt*j/2,c=map(x,y),len=hypot(x,y);
       if(c[0]<0||c[0]>620||c[1]<0||c[1]>410)continue;
       const pass=len<m.r+1e-8,tie=abs(len-m.nextR)<1e-6;
       v+=hex(c,78/rt,pass?'#53b8bb16':'none','#b9ccdf',1)+disk(c,tie?8:5,tie?amber:pass?blue:gray,white);
     }
     v+=line([310,205],[378,148],amber,2)+tx(390,137,fmt(m.nextE,3)+'°',amber,19,'start');
     v+=tx(93,54,'保留',blue,18)+tx(528,54,'门限外',dim,18);
   }else{
     const k=181/m.r;
     v+=disk(O,181,'#dceff777',sea,2);
     const map=p=>[O[0]+p.x*k,O[1]-p.y*k];
     const size=min(3,k*m.D*.28);
     const n=Math.ceil(m.r/m.D)+3;
     for(let i=-n*2;i<=2*n;i++)for(let j=-n*2;j<=2*n;j++){
       const x=m.D*(i+j/2),y=m.D*rt*j/2,len=hypot(x,y);
       if(len>m.r+1e-8 && len<m.r+1.8*m.D && k*len<200)v+=disk(map({x,y}),size*.77,gray);
     }
     v+=m.ref.map(p=>disk(map(p),size,s===1&&p.rho2<15?sea:blue)).join('');
     v+=m.outer.map(p=>disk(map(p),max(3.9,size+1),amber,white,1)).join('');
     v+=disk(O,6,sea,white)+tx(O[0],O[1]-12,'P₀',ink);
     v+=tx(58,182,'圈内',blue,16)+tx(58,210,fmt(m.ref.length,0),blue,22)+tx(562,182,'下一组',amber,16)+tx(562,210,m.outer.length+' 个',amber,20);
   }
   return frame('地面波位中心和仰角边界',v);
 }
 function layout(m,s){
   const k=185/(m.d+m.r),O=[310,205],polar=(dist,t)=>pol(O,dist*k,t);
   let v='',top='';
   const Q=polar(m.r,PI/3);
   for(let j=6;j>=0;j--){
     const st=m.sats[j],p=j?polar(m.d,st.phi):O;
     if(s===1&&j>2)continue;
     if(j)v+=line(O,p,j<3?ink:gray,j<3?1.7:1.1,j<3?'':'5 5');
     if(j===0||s===3||(s===2&&j<3)){
       const pts=Geo.ring(st,m.psi).map(([x,y])=>[310+x*k,205-y*k]);
       v+=path(pts,j?blue:sea,j?1.6:2.6,j?'#367ad51a':'#008c7c21');
     }
     top+=disk(p,5,j?blue:sea,white)+tx(p[0]+(j===2?-24:0),p[1]+(j===2?4:24),'P'+j,j?ink:sea,16);
   }
   if(s>0){
     for(const j of [0,1,2])v+=line(Q,j?polar(m.d,m.sats[j].phi):O,amber,2,'5 3');
     v+=disk(Q,5.5,amber,white)+tx(Q[0]+13,Q[1]-10,'Q',amber,17);
   }
   if(s<3){
     const z=s===0?'六等分方位':s===1?'角平分线':'球面三角形';
     v+=tx(23,42,z,dim,16,'start')+tx(23,69,s===0?'Δφ = 60°':s===1?'∠P₁P₀Q = 30°':'δ = '+fmt(m.delta/rad,3)+'°',ink,17,'start');
     v+=arc(O,34,PI/6,s===0?PI/2:PI/3,amber,2.6);
   }else v+=tx(18,40,'α = '+fmt(m.alpha),sea,18,'start')+tx(18,66,m.alpha===1?'三圈共点':m.alpha<1?'三重覆盖':'出现空隙',ink,16,'start');
   v+=line([549,74],[549,29],dim,1.4)+line([549,74],[593,74],dim,1.4)+tx(549,22,'北',dim,14)+tx(605,79,'东',dim,14);
   return frame('等距方位投影下的七个星下点及共同边界点 Q',v+top);
 }


 function globe(m,s,sel,cam){
   const az=cam.az*rad,t=cam.tilt*rad;
   // Orthographic view in the local east, north, up frame about P0.
   function raw([x,y,z]){
     return [cos(az)*y+sin(az)*z,-cos(t)*(-sin(az)*y+cos(az)*z)-sin(t)*(x-R)];
   }
   const sat=m.sats[sel],bounds=m.sats.flatMap(a=>[a.P,a.S]).map(raw);
   const xs=bounds.map(b=>b[0]),ys=bounds.map(b=>b[1]);
   const x0=(min(...xs)+max(...xs))/2,y0=(min(...ys)+max(...ys))/2;
   const k=min(480/(max(...xs)-min(...xs)),286/(max(...ys)-min(...ys)));
   const view=p=>{const [x,y]=raw(p);return [310+(x-x0)*k,203+(y-y0)*k]};
   const center=view([0,0,0]);
   let v=disk(center,R*k,'url(#land)','#69a9c7',2.5);
   // Lines of latitude and longitude stop at the visible limb.
   const lit=p=>p[0]*cos(t)-(-sin(az)*p[1]+cos(az)*p[2])*sin(t)>=0;
   const latlon=(a,b)=>[R*cos(a)*cos(b),R*cos(a)*sin(b),R*sin(a)];
   const span=(m.delta+m.psi)*1.5;
   for(let i=-10;i<=10;i++){
     for(let j=0;j<2;j++){
       const pts=sample(71,l=>{const a=span*i/10,b=span*(l/35-1);return j?latlon(b,a):latlon(a,b)}).filter(lit).map(view);
       if(pts.length>1)v+=path(pts,'#77b0bd70',.95);
     }
   }
   const p0=view(m.sats[0].P),p=view(sat.P),q=view(sat.S),s0=view(m.sats[0].S);
   let target=Geo.nearest(m,m.d*.5*cos(sat.phi),m.d*.5*sin(sat.phi));
   if(sel===0)target=Geo.nearest(m,m.r*.65,0);
   if(sel&&!target.stars.includes(sel))target=sat.beams.reduce((best,b)=>b.region.rho2<best.rho2?b.region:best,sat.beams[0].region);
   const arcPts=sample(41,i=>view(Geo.ground(m.d*cos(sat.phi)*i/40,m.d*sin(sat.phi)*i/40)));
   if(sel)v+=path(arcPts,sea,3.4);
   for(const a of m.sats){
     if(a.j===sel)continue;
     const b=view(a.P),c=view(a.S);
     v+=line(b,c,'#7995b4',1.4,'4 4')+disk(b,4,sea,white)+space(c,false,.55);
   }
   if(s>=2&&sel)v+=line(s0,q,blue,2.8,'6 4');
   if(s===3){
     const end=view(target.P);v+=line(q,end,amber,2.6)+disk(end,6,amber,white)+tx(end[0]-12,end[1]+6,'B',amber,18,'end');
   }
   v+=line(p,q,amber,2.7)+disk(p,6,amber,white)+space(q,true,.93);
   if(sel)v+=disk(p0,5,sea,white);
   const labels=[],occupied=m.sats.map(st=>view(st.S));
   function label(pos,name,col,top){
     const opts=top?[[0,-20],[32,0],[-33,0],[0,35],[35,-17],[-36,-17]]:[[0,25],[27,6],[-27,6],[0,-15],[29,24],[-29,24]];
     const test=([u,v])=>u>21&&u<599&&v>16&&v<403&&labels.every(([x,y])=>abs(x-u)>32||abs(y-v)>20)&&occupied.every(([x,y])=>abs(x-u)>30||abs(y-(v-6))>17);
     const xy=opts.map(([x,y])=>[x+pos[0],y+pos[1]]).find(test);
     if(xy){labels.push(xy);v+=tx(...xy,name,col,16)}
   }
   label(q,'S'+sel,amber,true);label(p,'P'+sel,sea,false);
   if(sel){label(s0,'S0',ink,true);label(p0,'P0',sea,false)}
   for(let j=1;j<7;j++)if(j!==sel)label(view(m.sats[j].S),'S'+j,ink,true);
   const note=cam.tilt<2?'俯视 · 径向高度投影缩短':'地球局部 · 等比例正投影';
   v+=tx(20,401,note,dim,14,'start',500);
   return frame('可旋转的七星三维模型。卫星与地面星下点沿同一地心射线排列。',v);
 }
 function drop(m,s,r,pts,idx,assoc){
   const o=[310,208],scale=206/m.D;
   const map=p=>[o[0]+(p.x-r.x)*scale,o[1]-(p.y-r.y)*scale];
   let v='';
   for(let j=0;j<6;j++){
     const p=pol(o,206,PI*j/3);
     v+=hex(p,206/rt,'#e9f3fb77','#9abbd4',1.4)+disk(p,4,gray);
   }
   v+=hex(o,206/rt,'#c4efec99',sea,2.6);
   const a=map(pts[idx]),winner=assoc.winner;
   if(s>=2){
     for(const sat of m.sats){
       const ring=Geo.ring(sat,m.psi,480).map(([x,y])=>map({x,y}));
       if(!ring.some(([x,y])=>x>=0&&x<=620&&y>=0&&y<=410))continue;
       v+=path(ring,sat.j===0?sea:blue,2.2,'none','6 4');
     }
   }
   v+=disk(o,5,ink,white);
   if(s===3&&winner){
     const b=map(winner.best);
     v+=line(a,b,amber,2.5,'6 3')+disk(b,8,white,amber,3)+disk(b,3,amber);
   }
   if(s){
     for(const u of pts){
       if(u.i===idx)continue;
       v+=disk(map(u),6.5,blue,white,1.7);
     }
     v+=disk(a,11.5,'#fff9',amber,1.8)+disk(a,7.7,amber,white);
     const dest=[a[0]+(a[0]>310?-1:1)*50,a[1]+(a[1]<200?-33:37)];
     v+=line(a,dest,amber,1.5)+tx(...dest,'UE '+(idx+1),amber,17);
   }else v+=tx(310,240,'B'+r.id,ink,20);
   v+=tx(21,34,'区域 B'+r.id,ink,17,'start')+tx(21,61,'(q, k) = ('+r.q+', '+r.k+')',dim,15,'start',500);
   if(s===3&&winner)v+=tx(600,34,'S'+winner.j+' → B'+winner.best.id,amber,17,'end');
   const bar=scale*m.D/4;
   v+=line([26,385],[26+bar,385],ink,2.5)+tx(26,374,fmt(m.D/4,m.D===50?1:3)+' km',ink,14,'start');
   return frame('示例区域与 10 个终端，当前选中的终端使用橙色表示',v);
 }
 return {cover,single,layout,globe,drop,sea,blue,ink,amber,gray};
})();
