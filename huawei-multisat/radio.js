'use strict';
function radioLesson(){
 const seq=range(7),buttons=id=>[...$(id).children],fmt=(n,k=2)=>n.toFixed(k),log=x=>10*Math.log10(x);
 const set=(id,v)=>$(id).innerHTML=v;
 const pow=d=>10**((d+90)/10); // dBm to pW
 const noise=pow(-174+log(5e6)+7),beamDb=log(12500),peak=2+log(1296);
 const ratio=(s,i)=>i>0?fmt(log(s/i))+' dB':'∞';
 const tiny=v=>v===0?'0':v<.001?v.toExponential(2):fmt(v,3);
 const mark=(id,i)=>buttons(id).forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));
 const on=(id,fn)=>buttons(id).forEach((b,n)=>b.onclick=()=>fn(n));
 const east='#77c9ff',yellow='#ffd076',teal='#53e3c5',bright='#f8fbff';
 let K=32,satFocus=0,aim=0,mode=1,mute=0,seed=1,traceData=null;
 const current=()=>sets[scene],factor=()=>+$('factor').value;
 function mapped(g){
  const lists=seq.map(()=>[]),limit=factor()*g.base;
  g.d.forEach((r,i)=>{for(const j of seq)if(r[j]<=limit)lists[j].push(i)});
  return lists
 }
 function cap(v){K=v?32:16;draw()}
 on('rfK',cap);on('rfK2',cap);
 on('supplyBars',i=>{satFocus=i;hop()});
 slider('hopF',v=>{$('factor').value=v;tint($('factor'));hop()});
 $('hopReset').onclick=()=>setSlider('hopF',1.25);
 function hop(){
  const g=current(),F=factor(),lists=mapped(g),M=lists.map(v=>v.length),j=satFocus,max=Math.max(...M);
  $('hopF').value=F;tint($('hopF'));txt('hopFVal',fmt(F));mark('rfK',+(K===32));
  txt('rfRegion',num(g.count)+' 个地面中心');
  buttons('supplyBars').forEach((el,i)=>{
   el.innerHTML='<b>S'+i+'</b><span class="rfTrack"><i style="width:'+pct(M[i]/max)+'"></i><em style="width:'+pct(K/max)+'"></em></span><b>'+num(M[i])+'</b>';
   el.setAttribute('aria-label','卫星 S'+i+' 候选 '+M[i]+' 个波位，同时激活 '+K+' 束')
  });
  mark('supplyBars',j);
  txt('rfTotals','点击条形选择卫星。七星合计 '+num(M.reduce((t,x)=>t+x,0))+' 对“卫星与波位”关联，包含重叠。');
  txt('rfM','S'+j+' 可指向 '+num(M[j])+' 个波位');
  txt('rfScope','先按最近星分到 '+num(g.first[j])+' 个。再按共同斜距门限 '+fmt(F*g.base)+' km 复算，得到 '+num(M[j])+' 个候选中心。若本轮点亮 '+K+' 束，还有 '+num(M[j]-K)+' 个波位本轮不由这颗星点亮。');
  set('rfDuty','瞬时点亮比例 = '+K+' / '+num(M[j])+' ≈ '+pct(K/M[j])+'<br>每个波位至少访问一次，最快需要<br>⌈'+num(M[j])+' / '+K+'⌉ = '+Math.ceil(M[j]/K)+' 轮')
 }
 function reset(){
  aim=0;K=32;mode=1;mute=0;seed=1;spot=91;other=-1;
  $('factor').value=1.25;tint($('factor'));$('rfCursor').value=400;tint($('rfCursor'));
  changeScene(0,false);setSlider('txOffset',-1)
 }
 for(const id of ['rfAim','rfAim2'])on(id,i=>{aim=i;drawTime()});
 on('rfOffset',i=>setSlider('txOffset',i-1));
 on('rfMode',i=>{mode=i;drawTime()});on('rfMute',i=>{mute=i;drawTime()});
 $('rfAnother').onclick=()=>{seed++;drawTime()};
 $('rfDefaults').onclick=$('rfRecover').onclick=reset;
 $('rfGoTime').onclick=()=>$('rf-time').scrollIntoView({block:'start'});
 $('rfGoAim').onclick=()=>$('rf-beam').scrollIntoView({block:'start'});
 slider('rfCursor',()=>{if(traceData)trace(traceData)});
 const sub=(a,b)=>a.map((x,i)=>x-b[i]),norm=v=>Math.hypot(...v),unit=v=>v.map(x=>x/norm(v));
 const prod=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 // Normalized amplitude of a 36 element ULA with half-wavelength spacing.
 function AF(x){
  const a=Math.PI*x/2;
  return Math.abs(Math.sin(a))<1e-12?1:Math.sin(36*a)/(36*Math.sin(a))
 }
 function receiver(j){
  const s=S[scene][j],G=P[spot],n=unit(s),e=unit(cross([0,0,1],n)),v=cross(n,e);
  const u=unit(sub(G,s)),d=dist(G,s),loss=2*log(4*Math.PI*d*1000/(299792458/2e9));
  const visible=prod(sub(s,G),G)>0;
  function beam(i){
   const q=unit(sub(P[i],s)),dif=sub(u,q),x=prod(e,dif),y=prod(v,dif);
   const angle=2*Math.asin(Math.min(1,norm(dif)/2))*180/Math.PI;
   const g=(AF(x)*AF(y))**2,txGain=peak+log(g),pDb=beamDb+txGain-5.5-loss;
   return {i,x,y,angle,g,txGain,pDb,p:visible?pow(pDb):0,d,loss,visible}
  }
  return {d,beam,visible}
 }
 // The three alternative boresights are held out of the background pool for controlled comparisons.
 function targets(pool){
  const G=P[spot],a=[...pool].sort((i,k)=>dist(P[i],G)-dist(P[k],G)||i-k),out=[a[0]];
  const start=dist(P[a[0]],G);
  for(const step of [1,2]){
   const goal=start+43.301*step;
   const score=i=>Math.abs(dist(P[i],G)-goal)+.04*(goal-(P[i][1]-G[1]));
   let best=Infinity,t;
   for(const i of a)if(!out.includes(i)&&dist(P[i],G)>dist(P[out[out.length-1]],G)+10&&score(i)<best){best=score(i);t=i}
   if(t===undefined)t=a.find(i=>!out.includes(i));
   out.push(t)
  }
  return out
 }
 function beamDiagram(j,H,b){
  const same=H===spot,s=[226,46],a=[150,257],z=same?a:[344,268];
  let d='<path d="M-2 289 Q223 215 463 296 L463 323H-2Z" fill="#164968" stroke="#64c7e1" stroke-width="1.5"/>';
  const theta=Math.atan2(z[1]-s[1],z[0]-s[0]),pt=(ang,r)=>[s[0]+Math.cos(ang)*r,s[1]+Math.sin(ang)*r];
  d+=poly([s,pt(theta-.125,250),pt(theta+.125,250)],'#ffd36c33','none');
  if(!same){
   const end=Math.atan2(a[1]-s[1],a[0]-s[0]);
   const arc=range(29).map(i=>pt(theta+(end-theta)*i/28,64));
   d+=poly([s,...arc],'#51d6c53a','none')+'<polyline points="'+arc.map(pair).join(' ')+'" stroke="'+teal+'" stroke-width="2" fill="none"/>';
   d+=label(230,96,'ψ',teal,20)
  }
  d+=line(...s,...z,yellow,3)+line(...s,...a,east,same?2:3,same?'5 4':'');
  d+=dot(...s,7,bright)+label(226,27,'S'+j,bright,19,'middle',700);
  d+=label(174,154,fmt(b.d,1)+' km',east,16,'end',650);
  if(!same)d+=label(318,155,'波束轴',yellow,16,'start',620);
  d+=dot(...z,7,yellow,'#07182d',2)+dot(...a,6,east,'#07182d',1.5);
  d+=label(a[0],a[1]+27,same?'G = H · UE':'G · UE',bright,17,'middle',620);
  if(!same)d+=label(z[0],z[1]+25,'H',yellow,18,'middle',700);
  svg('rfDiagram',460,318,'邻星 S'+j+' 发向 H，与前往 UE 的方向相差 '+fmt(b.angle,3)+' 度',d);
  txt('rayName','S'+j+' 的目标 H 与接收点 G');
  txt('rayNote',same?'两条线重合。这里假设邻星给同一波位的其他用户发送独立数据。':'黄线是波束轴，蓝线是到 UE 的传播路径。扇形只指示朝向，实际增益由阵列因子计算。')
 }
 const powerLine=(key,value)=>'<div class="rfLine"><span>'+key+'</span><b>'+value+'</b></div>';
 function detail(b){return fmt(beamDb)+' + ('+fmt(b.txGain)+') − 5.50 − '+fmt(b.loss)+' = '+fmt(b.pDb)+' dBm'}
 function showBeam(serv,j,H,b,des,over){
  mark('rfAim',aim);beamDiagram(j,H,b);
  txt('aimNote',(H===spot?'波束轴正好穿过 UE。':'H 和 G 的空间直线距离为 '+fmt(dist(P[H],P[spot]))+' km。')+'切换指向时，S'+j+' 和 UE 的位置都保持不变。');
  set('aimMath','S'+j+' → G　'+fmt(b.d,3)+' km<br>S'+j+' → H　'+fmt(dist(S[scene][j],P[H]),3)+' km<br>离轴角 ψ = '+fmt(b.angle,3)+'°<br>相对峰值衰减 '+fmt(-log(b.g))+' dB');
  txt('afValue','Δp = '+fmt(b.x,5)+'，Δq = '+fmt(b.y,5)+'，g ≈ '+b.g.toPrecision(4)+'，朝 UE 的增益为 '+fmt(b.txGain)+' dBi。');
  set('linkLines','<div class="rfEquation"><b>服务束 S'+serv+' → G</b><p>'+detail(des)+'</p><strong>'+tiny(des.p)+' pW</strong></div><div class="rfEquation"><b>干扰束 S'+j+' → H，在 G 处接收</b><p>'+detail(b)+'</p><strong>'+(b.visible?tiny(b.p)+' pW':'地球遮挡，按 0 计')+'</strong></div>');
  txt('linkNote','以上为发射期间的接收功率，尚未乘时间或频率重叠比例。各项显示到两位小数，计算时保留完整精度。');
  txt('oneEnergy','仅看选中的这次发射。'+(mute?'已移出本频段，当前窗口内的同频贡献为 0。':'它在服务窗口内占 '+pct(over)+'，平均干扰贡献为 '+fmt(over,4)+' × '+tiny(b.p)+' ≈ '+tiny(over*b.p)+' pW。')+'这只是一束的一次发射。切换到七星模式后，其他发射记录也会参与累加。')
 }
 function shuffle(list,j){
  let r=(seed*1664525+(j+1)*1013904223)>>>0;
  for(let k=list.length-1;k>0;k--){
   r=(Math.imul(1664525,r)+1013904223)>>>0;
   const m=Math.floor((r/4294967296)*(k+1));
   [list[k],list[m]]=[list[m],list[k]]
  }
  return list
 }
 // For a continuous schedule, up to two equal-length bursts from each satellite intersect [0,1) ms.
 function integrate(pools,links,serv,j,tx,alternatives){
  const events=[],bySat=seq.map(()=>0),carrier=links[serv].beam(spot);
  for(const a of seq){
   const source=links[a],offset=(a===j?tx:0)+(source.d-links[serv].d)/299.792458;
   const first=Math.floor(-offset);
   const avoid=a===serv?[spot]:a===j?alternatives:[];
   const list=shuffle(pools[a].filter(i=>!avoid.includes(i)),a);
   const wrap=i=>list[((i%list.length)+list.length)%list.length];
   for(let n=first;n<=first+1;n++){
    const left=Math.max(0,n+offset),right=Math.min(1,n+offset+1);
    if(right-left<=1e-12)continue;
    const pinned=n===0&&avoid.length>0;
    for(let k=0;k<K;k++){
     const locked=pinned&&k===K-1;
     if(locked&&a===serv)continue;
     const selected=locked&&a===j;
     if(!mode&&!selected)continue;
     const i=selected?alternatives[aim]:wrap(n*K+k);
     const p=source.beam(i).p*((selected&&mute)?0:1);
     const event={a,i,n,left,right,p,same:a===serv,selected};
     bySat[a]+=(right-left)*p;events.push(event)
    }
   }
  }
  return {events,bySat,serv,j,signal:carrier.p}
 }
 function at(events,t){
  let same=0,inter=0;
  for(const v of events)if(t>=v.left&&t<v.right){if(v.same)same+=v.p;else inter+=v.p}
  return {same,inter}
 }
 function trace(data){
  const {events,signal}=data,T=+$('rfCursor').value/1000;
  const cuts=[...new Set([0,1,...events.flatMap(e=>[e.left,e.right])])].sort((a,b)=>a-b);
  const segments=cuts.slice(1).map((r,i)=>({l:cuts[i],r,...at(events,(cuts[i]+r)/2)}));
  const high=Math.max(...segments.map(v=>v.same+v.inter)),h=high||1;
  let lines='';
  const x=t=>22+t*422,band=(p,y,start,end,c)=>'<rect x="'+x(start)+'" y="'+(178-(y+p)*133/h)+'" width="'+(x(end)-x(start))+'" height="'+(p*133/h)+'" fill="'+c+'"/>';
  for(const v of segments)lines+=band(v.same,0,v.l,v.r,east)+band(v.inter,v.same,v.l,v.r,yellow);
  lines+=label(22,21,high?'峰值 '+tiny(high)+' pW':'没有同频干扰',bright,15,'start',640);
  for(const t of [0,.25,.5,.75,1])lines+=line(x(t),36,x(t),181,'#edf8ff50',1,'3 3')+label(x(t),201,t,bright,14);
  lines+=line(22,178,445,178,bright)+line(x(T),37,x(T),179,'#061e33',5)+line(x(T),37,x(T),179,teal,2.7)+dot(x(T),36,4,teal);
  const instant=at(events,T);
  svg('rfTrace',465,211,'接收窗口内的同星和星间瞬时干扰，横轴为毫秒，纵轴为皮瓦',lines);
  txt('rfWhen',fmt(T,3)+' ms');
  txt('rfInstant','同星 '+tiny(instant.same)+' pW，星间 '+tiny(instant.inter)+' pW。此刻 SINR 为 '+ratio(signal,instant.same+instant.inter+noise)+'。')
 }
 function summary(data,canServe){
  const {events,bySat,serv,j,signal}=data;
  const same=bySat[serv],inter=bySat.reduce((s,x,i)=>s+(i===serv?0:x),0),I=same+inter;
  let marked=0;
  for(const ev of events)if(ev.selected)marked+=ev.p*(ev.right-ev.left);
  mark('rfMode',mode);mark('rfMute',mute);mark('rfK2',+(K===32));
  $('rfAnother').disabled=!mode||!canServe;
  $('rfNoLink').hidden=canServe;$('rfValid').hidden=!canServe;
  txt('rfScenario',(scene?'稠密':'稀疏')+' · F = '+fmt(factor())+' · 服务星 S'+serv+' · 选中 S'+j+' 的第 0 轮 · '+(mode?'背景样本 '+seed:'仅保留一束干扰'));
  if(!canServe){traceData=null;return}
  set('rfParts',powerLine('服务束 S',tiny(signal)+' pW')+powerLine('同星干扰',tiny(same)+' pW')+powerLine('星间干扰',tiny(inter)+' pW')+powerLine('其中，选中的那一束',tiny(marked)+' pW')+powerLine('接收噪声 N',tiny(noise)+' pW'));
  txt('rfSIR',ratio(signal,I));txt('rfSINR',ratio(signal,I+noise));
  const left=events.reduce((s,e)=>s+(!e.selected?e.p*(e.right-e.left):0),0);
  txt('rfComp','选中束已包含在星间干扰中。'+(marked>0?'若只移走这一束，SINR 提高 '+fmt(log((I+noise)/(left+noise)))+' dB。':'这一束在当前资源上的贡献为零。'));
  set('rfActual','窗口 SINR = 10 log₁₀ ['+tiny(signal)+' / ('+tiny(same)+' + '+tiny(inter)+' + '+tiny(noise)+')] ≈ '+ratio(signal,I+noise));
  const part=events.filter(e=>e.a===j&&e.n!==0);
  let tail='';
  for(const n of new Set(part.map(v=>v.n))){
   const e=part.filter(v=>v.n===n);
   tail+='第 '+n+' 轮覆盖窗口的 '+pct(e[0].right-e[0].left)+'，贡献 '+tiny(e.reduce((s,v)=>s+(v.right-v.left)*v.p,0))+' pW。'
  }
  txt('rfContrib',mode?'若全部同频发射，任一瞬间有 7 × '+K+' − 1 = '+(7*K-1)+' 束可能造成干扰。按整个窗口统计，邻星前后两轮都可能落入，所以本次共有 '+events.filter(e=>e.p>0).length+' 条非零干扰记录。S'+j+' 所有发射合计 '+tiny(bySat[j])+' pW。'+(tail?'除了上方时序图选中的第 0 轮，还要查该星其他到达记录。'+tail:'该星只有第 0 轮与窗口重叠。'):'当前仅将选中邻星的第 0 轮中这一束计作干扰。切换为“七星全部”，可恢复背景波束和前后轮次。');
  set('rfSources',bySat.map((p,a)=>powerLine('S'+a+(a===serv?' · 同星，已去掉服务束':a===j?' · 含选中的干扰源':' · 星间'),tiny(p)+' pW')).join(''));
  traceData=data;trace(data)
 }
 function power(serv,j,tx,over){
  const pools=mapped(current()),links=seq.map(receiver);
  const choices=targets(pools[j]),H=choices[aim],des=links[serv].beam(spot),b=links[j].beam(H);
  for(const id of ['rfAim','rfAim2']){
   const buttonsH=buttons(id);
   buttonsH[0].textContent=choices[0]===spot?'对准 G':'最近可选点';
   buttonsH[1].textContent=choices[0]===spot?'邻近波位':'稍远一点'
  }
  mark('rfAim2',aim);mark('rfOffset',[-1,0,1].indexOf(tx));
  txt('rfControlled','选中 S'+j+' 的一束，离轴角 '+fmt(b.angle,3)+'°，发射起点 '+fmt(tx,1)+' ms，时间重叠 '+pct(over)+'。'+(mute?'移出频段后，同频贡献为 0。':'本束平均贡献 '+tiny(b.p*over)+' pW。')+'切换指向时，其他束保持不动。');
  if(mute)txt('timeExplain',$('timeExplain').textContent+' 已把选中束调到其他频段，当前只有时间上的比较。');
  showBeam(serv,j,H,b,des,over);
  const has=pools[serv].includes(spot)&&des.visible;
  $('rfControlled').hidden=!has;
  if(!has)txt('oneEnergy','当前 G 在七星的共同门限外。以上是几何上的假想链路，无法为 G 生成这组映射下的实际服务记录。');
  summary(integrate(pools,links,serv,j,tx,choices),has)
 }
 return {hop,power,integrate,receiver,targets,at,mapped,AF}
}
