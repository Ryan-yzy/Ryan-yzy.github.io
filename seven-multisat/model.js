/* Geometry in kilometres, angles in radians. P0 is on the equator at longitude 0. */
'use strict';
const Geo=(()=>{
 const {cos,sin,acos,asin,atan2,atan,tan,hypot,abs,sqrt,PI,ceil}=Math;
 const R=6371, rad=PI/180, rt=sqrt(3);
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 const scale=(a,k)=>a.map(x=>x*k), sub=(a,b)=>a.map((x,i)=>x-b[i]);
 const unit=a=>scale(a,1/hypot(...a)), clip=x=>Math.min(1,Math.max(-1,x));
 const sinc=x=>x===0?1:sin(x)/x;
 const ground=(x,y)=>{const a=hypot(x,y)/R;return [R*cos(a),x*sinc(a),y*sinc(a)]};
 const elevation=(s,p)=>asin(clip(dot(sub(s,p),p)/(R*hypot(...sub(s,p)))));
 const ll=p=>[atan2(p[2],hypot(p[0],p[1]))/rad,atan2(p[1],p[0])/rad];
 // Rotate +X to the local radius with no extra roll. Rotate +Y and +Z with it.
 function satellite(j,delta,h){
   const a=j?delta:0, phi=j?(30+60*(j-1))*rad:0;
   const c=cos(phi),s=sin(phi),u=sin(a),w=cos(a),n=[w,u*c,u*s];
   const east=[-u*c,1+(w-1)*c*c,(w-1)*c*s],north=[-u*s,(w-1)*c*s,1+(w-1)*s*s];
   const P=scale(n,R),S=scale(n,R+h);
   return {j,phi,n,P,S,east,north,beams:[],ll:ll(P)};
 }
 function uv(sat,p){
   const dir=sub(p,sat.S),rng=hypot(...dir);
   return {u:dot(dir,sat.east)/rng,v:dot(dir,sat.north)/rng,w:-dot(dir,sat.n)/rng,rng};
 }
 function build({h,e,D,alpha}){
   const psi=acos(R*cos(e*rad)/(R+h))-e*rad,r=R*psi;
   const delta0=2*atan(cos(PI/6)*tan(psi)),delta=delta0*alpha,d=R*delta;
   const sats=Array.from({length:7},(_,j)=>satellite(j,delta,h));
   const n=ceil(2*(d+r)/(rt*D))+2,regions=[];
   let next2=Infinity,outer=[],single=0,total=0;
   for(let q=-n;q<=n;q++)for(let k=Math.max(-n,-n-q);k<=Math.min(n,n-q);k++){
     const rho2=q*q+q*k+k*k,x=D*(q+k/2),y=D*rt*k/2;
     if(D*sqrt(rho2)>d+r+2*D)continue;
     const P=ground(x,y),region={x,y,q,k,P,rho2,stars:[]};
     if(D*sqrt(rho2)>r+1e-8 && rho2<=next2){
       if(rho2<next2){next2=rho2;outer=[]}
       outer.push(region);
     }
     for(const sat of sats){
       if(dot(sat.n,P)/R<cos(psi)-1e-12)continue;
       region.stars.push(sat.j);sat.beams.push({region,...uv(sat,P)});total++;
     }
     if(region.stars.length){regions.push(region);if(region.stars.length===1)single++}
   }
   regions.sort((a,b)=>a.rho2-b.rho2||a.q-b.q||a.k-b.k);
   regions.forEach((r,i)=>r.id=i);
   const ref=sats[0].beams.map(b=>b.region);
   const Q=ground(r*cos(PI/3),r*sin(PI/3)), chord=2*(R+h)*sin(delta/2);
   return {h,e,D,alpha,psi,r,delta0,delta,d,sats,regions,ref,outer,single,total,chord,Q,
     nextR:D*sqrt(next2),nextE:elevation(sats[0].S,outer[0].P)/rad};
 }
 // Actual great-circle small circles, displayed using the azimuthal equidistant projection.
 function ring(sat,psi,N=160){
   return Array.from({length:N+1},(_,i)=>{
     const t=i*PI*2/N;
     const v=sat.n.map((a,k)=>cos(psi)*a+sin(psi)*(cos(t)*sat.east[k]+sin(t)*sat.north[k]));
     const f=R/sinc(acos(clip(v[0])));
     return [v[1]*f,v[2]*f];
   });
 }
 function nearest(m,x,y){
   let r,d=Infinity;
   for(const g of m.ref){let v=(x-g.x)**2+(y-g.y)**2;if(v<d){d=v;r=g}}
   return r;
 }
 function sample(m,region,seed){
   // Uniform rejection in the projected hexagon, corrected by the spherical area Jacobian.
   let a=(seed*104729+region.id*32771+127)>>>0;
   const rand=()=>{a=(Math.imul(1664525,a)+1013904223)>>>0;return a/4294967296};
   const pts=[];
   while(pts.length<10){
     const dx=(rand()-.5)*m.D,dy=(2*rand()-1)*m.D/rt;
     if(abs(dy)>(m.D-abs(dx))/rt)continue;
     const x=region.x+dx,y=region.y+dy;
     if(rand()>sinc(hypot(x,y)/R))continue;
     pts.push({x,y,P:ground(x,y),i:pts.length});
   }
   return pts;
 }
 function factor(t){
   const z=PI*t/2;
   return abs(sin(z))<1e-12?1:(sin(36*z)/(36*sin(z)))**2;
 }
 function associate(m,ue){
   // Equal RS power per RE. Common terms cancel, so the displayed metric is relative.
   const options=m.sats.map(s=>{
     const el=elevation(s.S,ue.P)/rad;
     if(el<m.e-1e-9)return {j:s.j,el};
     const a=uv(s,ue.P);
     let best=null,score=-Infinity;
     for(const b of s.beams){
       const v=(b.w**1.5)*factor(a.u-b.u)*factor(a.v-b.v)/(a.rng*a.rng);
       if(v>score||(v===score&&b.region.id<best.id)){score=v;best=b.region}
     }
     return {j:s.j,el,best,score,rng:a.rng};
   });
   const sorted=options.filter(o=>o.best).sort((a,b)=>b.score-a.score||a.j-b.j);
   for(const o of sorted)o.db=10*Math.log10(o.score/sorted[0].score);
   return {options,sorted,winner:sorted[0]};
 }
 return {R,rad,rt,ground,elevation,build,ring,nearest,sample,associate,uv,scale,sub,dot,ll};
})();
if(typeof module!=='undefined')module.exports=Geo;
