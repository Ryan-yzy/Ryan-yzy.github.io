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

const {rad,R,rt}=Geo, {sea,blue,ink,amber,gray}=Figures;
const initial={h:600,e:30,D:50,alpha:1};
let settings={...initial},m=Geo.build(settings);
const hashNames=['coverage','beams','subpoints','positions','users'];
const here=()=>hashNames.indexOf(location.hash.slice(1));
let tab=Math.max(0,here()),steps=[0,2,3,1,3],sat=1,area=1,index=0,seed=0,region,pts;
let cam={az:-20,tilt:51},timer=null;
const f=(x,n=2)=>(Math.abs(x)<.5*10**(-n)?0:x).toLocaleString('en-US',{maximumFractionDigits:n,minimumFractionDigits:n});
const num=x=>f(x,0),deg=(x,n=2)=>f(x/rad,n)+'°',pt=(a,n=2)=>'('+a.map(x=>f(x,n)).join('，')+')';
const starNames=arr=>arr.map(n=>'S'+n).join('、')||'无';
const put=(id,str)=>$(id).innerHTML=str;
const show=(id,str)=>$(id).textContent=str;
const pressed=(id,p)=>all('#'+id+' [data-choice]').forEach((b,i)=>b.setAttribute('aria-pressed',i===p));
function resetSample(){
 if(area===0)region=m.ref.find(b=>b.rho2===0);
 if(area===1)region=Geo.nearest(m,m.d*Math.cos(Math.PI/6)/2,m.d/4);
 if(area===2){
   const south=m.ref.filter(b=>b.y<0&&Math.abs(b.x)<-.45*b.y);
   region=south.sort((a,b)=>b.rho2-a.rho2||Math.abs(a.x)-Math.abs(b.x)||a.x-b.x)[0];
 }
 pts=Geo.sample(m,region,seed);
 index=area===2?Math.max(0,pts.findIndex(u=>Geo.elevation(m.sats[0].S,u.P)/rad<m.e)):0;
}
function explain(pages,meta,metrics,keys,svg,caption){
 const s=steps[tab];
 const [title,body,eq]=pages[s];
 show('fig'+tab,meta);
 put('viz'+tab,svg);put('title'+tab,title);put('body'+tab,body);put('math'+tab,eq);
 put('key'+tab,keys.map(([c,t])=>`<span><b class="swatch" style="background:${c}"></b>${t}</span>`).join(''));
 put('metrics'+tab,metrics.map(([l,v,u])=>`<div><small>${l}</small><b>${v}<i> ${u||''}</i></b></div>`).join(''));
 show('caption'+tab,caption);
}
function render0(s){
 const theta=90-m.e-m.psi/rad;
 const distance=Math.hypot(...Geo.sub(m.sats[0].S,Geo.ground(m.r,0)));
 explain([
 ['从参考星的正下方出发','取球形地球。卫星 S₀ 与地心 O 的连线穿过地面点 P₀。先把参考星放在 P₀ 正上方，再沿地表向外找到覆盖边缘。',`OS₀ = R + h = ${num(R+m.h)} km<br>OP₀ = R = 6,371 km`],
 ['边缘处的仰角刚好达到门限',`站在 Q₀，沿当地水平线向上看 ${m.e}° 就能看到 S₀。再向外走，仰角将低于门限。橙色虚线是 Q₀ 的当地水平线。`,`∠OQ₀S₀ = 90° + ${m.e}°<br>Q₀S₀ 斜距 ≈ ${f(distance)} km`],
 ['把地面仰角换成地心角','在三角形 OQ₀S₀ 中，用正弦定理求出 ψ。右上角小图显示地心 O 看到的夹角。',`ψ = arccos[R cos(e) / (R + h)] − e<br>ψ ≈ ${deg(m.psi,5)}，θ ≈ ${f(theta)}°`],
 ['将同样的弧长向四周展开','把 ψ 换成弧度后乘以 R，得到从 P₀ 到 Q₀ 的地表弧长。以 P₀ 为中心沿每个方位走同样远，连接端点便得到覆盖圈。',`r = Rψ = 6,371 × ${f(m.psi,6)}<br>r ≈ ${f(m.r)} km`]
 ],'单星覆盖的地球剖面',[['覆盖半径',f(m.r),'km'],['地心角 ψ',deg(m.psi,3)]],[[sea,'地表弧长'],[ink,'卫星视线'],[amber,'仰角与水平线']],Figures.cover(m,s),'大图放大地面附近的剖面，右上角标出地心角。用滑块改变门限，观察边界 Q₀ 的位置。');
 show('hO',m.h+' km');show('eO',m.e+'°');
}
function render1(s){
 const b=m.ref.length,vs=m.outer.length;
 explain([
 ['先区分区域和波束',`取相邻中心距 D = ${m.D} km。六边形的中心是候选波位，顶点到中心的距离为 D/√3。天线实际照亮的范围还要看方向图。`,`外接半径 = D/√3 ≈ ${f(m.D/rt)} km<br>对顶直径 ≈ ${f(2*m.D/rt)} km`],
 ['用两个整数标记每个中心','取 P₀ 为原点，向东为 x，向北为 y。相邻两排水平错开半个间距。把网格铺到覆盖圈以外，边缘才能逐点筛选。',`x = D(q + k/2)，y = √3 Dk/2<br>离原点的弧距 = D √(q² + qk + k²)`],
 ['按中心仰角截断',`将地面中心投影到球面后，保留仰角至少 ${m.e}° 的中心。对 S₀，这等价于检查中心与 P₀ 的地表距离是否超过 ${f(m.r)} km。橙点是门限外最近的一组。`,`D √(q² + qk + k²) ≤ Rψ<br>保留 ${num(b)} 个中心，下一组有 ${vs} 个`],
 ['门限外的最近一组',`橙点到 P₀ 的弧距比半径多 ${f(m.nextR-m.r,3)} km，同一距离有 ${vs} 个中心。全部纳入会得到 ${num(b+vs)} 个。保留当前门限时，一个也不补。`,`下一组弧距 ≈ ${f(m.nextR,3)} km<br>中心仰角 ≈ ${f(m.nextE,4)}° &lt; ${m.e}°`]
 ],['一个六边形与六个邻居','平面中心阵列','参考星的候选波位','边界处的局部网格'][s],[['候选波位',num(b),'个'],['半径',f(m.r),'km']],s?[[blue,'保留的中心'],[sea,'仰角边界'],[amber,'下一组'],[gray,'其余外点']]:[[sea,'参考中心'],[blue,'相邻中心']],Figures.single(m,s),s===3?'蓝点在门限内。放大图取下一组中的一个中心，细线标示区域边界。':'D 表示相邻地面中心的间距。改变 D 会改变波位数量，卫星的覆盖半径保持不变。');
 pressed('dist',m.D===50?0:1);
}
function render2(s){
 const a=m.sats.map(st=>Geo.elevation(st.S,m.Q)/rad);
 const state=m.alpha===1?'Q 是三条边界的共同交点。':m.alpha<1?'Q 落在两个邻星圈内，附近形成三重覆盖。':'Q 对两颗邻星都低于仰角门限，向外走就会遇到覆盖空隙。';
 explain([
 ['先规定方向，距离稍后求', '从 P₀ 的正东方向往北转 30° 找到第一条射线，以后每次再转 60°。图中六点先按当前距离预览。','φⱼ = 30° + (j − 1) × 60°<br>φ₁ = 30°，φ₂ = 90°，…，φ₆ = 330°'],
 ['取两条相邻射线的角平分线',`沿方位 60° 走出参考星的半径，到达 Q。若要求 Q 也在两颗邻星的边界上，Q 到三个星下点的地表距离都必须为 ${f(m.r)} km。`,`∠P₁P₀Q = 60° / 2 = 30°<br>基准要求 P₀Q = P₁Q = P₂Q = r`],
 ['求解基准星下点间距','在球面三角形 P₀P₁Q 里，P₀Q 和 P₁Q 的角距都等于 ψ。用球面余弦定理求出第三条边的角距 δ₀，再乘 R 得到基准地表距离。',`δ₀ = 2 arctan(cos 30° · tan ψ)<br>δ₀ ≈ ${deg(m.delta0,4)}，Rδ₀ ≈ ${f(R*m.delta0)} km`],
 ['把相同弧距用到六个方位',`沿六条射线分别走 d，得到 P₁ 至 P₆。用 α 缩放基准间距。${state}`,`δ = αδ₀ = ${deg(m.delta,4)}<br>d = Rδ ≈ ${f(m.d)} km`]
 ],'俯视七星地面布局',[['星下点弧距',f(m.d),'km'],['单星半径',f(m.r),'km']],[[sea,'参考星边界'],[blue,'邻星星下点'],[amber,'构造点 Q']],Figures.layout(m,s),'以 P₀ 为投影中心，图上方为北、右方为东。Q 始终取在参考星边界上。');
 show('alphaO',f(m.alpha));pressed('spacing',[.85,1,1.10].indexOf(m.alpha));
 show('arcInfo',`基准弧距为 ${f(m.delta0*R)} km。当前 α = ${f(m.alpha)}，弧距为 ${f(m.d)} km。下一步将地面上的七个点转换成空间位置。`);
 show('angleInfo',`S0 为 ${f(a[0],3)}°，S1 和 S2 均为 ${f(a[1],3)}°。${state}`);
}
function render3(s){
 const st=m.sats[sat],label='S'+sat,mark='P'+sat,ang=sat?m.delta:0;
 const arc=ang*R,chord=sat?m.chord:0;
 const pInfo=`${label} 的星下点${sat?'位于从 P₀ 沿方位 '+deg(st.phi,0)+' 前进 '+f(arc)+' km 的位置':'位于赤道零经度处'}。`;
 explain([
 ['先定从地心看过去的方向',pInfo+'将星下点坐标除以地球半径，得到没有长度单位的方向向量 n。',`n = ${pt(st.n,5)}<br>${mark} = R n = ${pt(st.P)} km`],
 ['沿自己的地心射线延长',`${mark} 距地心 6,371 km。将它的三个坐标同时乘以 ${f((R+m.h)/R,6)}，就让星下点沿地心射线向外移动了 ${m.h} km。七个星下点的正上方各不相同，因此不能给所有点的 Z 坐标统一加上轨高。`,`${label} = (R + h) n = (1 + h/R) ${mark}<br>${label} ≈ ${pt(st.S)} km`],
 [sat?'弧距和直线距离分别怎么算？':'参考星是距离的起点',sat?'δⱼ 是 P₀ 到所选星下点的地心角。绿色曲线表示地表弧距。蓝色虚线在轨道球壳上连接两颗卫星，长度由等腰三角形的半角关系给出。':'当前选中 S0，地心角 δⱼ 和两项距离均为零。改选 S1 至 S6 中任一颗，核对距离。',`d = Rδⱼ = ${f(arc)} km<br>L = 2(R+h) sin(δⱼ/2) = ${f(chord)} km`],
 ['为这一颗星建立指向表',`${label} 有 ${num(st.beams.length)} 个合格中心。对其中任一中心 B，从卫星到它的单位方向就是一条候选波束。图中橙线展示一个指向。`,`方向 = (B − ${label}) / ‖B − ${label}‖<br>全网独立区域 ${num(m.regions.length)} 个，候选波束 ${num(m.total)} 条`]
 ],'七星与地球表面 · 可拖动',[['地表弧距',f(arc),'km'],['星间直线',f(chord),'km']],[[sea,'星下点'],[amber,'选中的卫星'],[blue,'其他卫星']],Figures.globe(m,s,sat,cam),'拖动旋转，或选择下方视角。图中按真实比例绘制局部球面，靠近俯视时星下点与卫星投影可能重合。');
 pressed('sats',sat);pressed('cam',cam.mode??0);
 put('xyz',m.sats.map(a=>`<tr data-sat="${a.j}" class="${a.j===sat?'chosen':''}"><th><button aria-pressed="${a.j===sat}">S${a.j}</button></th><td>${a.j?deg(a.phi,0):'—'}</td>${a.ll.map(x=>'<td>'+f(x,5)+'</td>').join('')}${a.S.map(x=>'<td>'+f(x,3)+'</td>').join('')}<td>${num(a.beams.length)}</td></tr>`).join(''));
 show('worked',pInfo+`其地面坐标为 ${pt(st.P,3)} km。升高后得到 ${label} = ${pt(st.S,3)} km，至地心的距离为 ${num(R+m.h)} km。`);
 put('counts',`<strong>当前布局</strong>　${num(m.regions.length)} 个地面区域中，${num(m.regions.length-m.single)} 个区域中心有多颗卫星合格。它们拥有多条候选波束，地面区域仍只记一次。所有星合计 ${num(m.total)} 条候选波束。`);
}
function render4(s){
 const a=Geo.associate(m,pts[index]),w=a.winner,u=pts[index];
 const final=w?`UE ${index+1} 选中 S${w.j} 指向 B${w.best.id} 的波束。${w.best.id===region.id?'该束恰好指向撒点区域中心。':'该束指向另一个区域，说明撒点区域不锁定服务波束。'}`:'这个 UE 对七颗星的仰角都低于门限，保留为不可服务样本。';
 const summary=`B${region.id} 的中心对 ${starNames(region.stars)} 合格。UE ${index+1} 的实际位置有 ${a.sorted.length} 颗卫星达到 ${m.e}°。`;
 explain([
 ['一个地面编号只生成一批用户',`B${region.id} 有 ${region.stars.length} 颗星可指向。无论有几颗星，均只在这一个区域内撒 10 个点。`,`独立区域数 = ${num(m.regions.length)}<br>全网计划样本数 = ${num(m.regions.length*10)}`],
 ['在完整六边形内均匀撒点','先在外接矩形内均匀抽样，去掉六边形外的点。映射到球面前，按 sin(a)/a 接受样本，补偿投影的面积变化。a 为样本相对 P₀ 的地心角。','|Δx| ≤ D/2<br>|Δy| ≤ (D − |Δx|)/√3'],
 ['区域中心和 UE 各筛一次',summary+'仰角门限对实际用户重新检查，处于区域边缘的 UE 可能失去一颗候选星。',`S0 对中心仰角 = ${deg(Geo.elevation(m.sats[0].S,region.P))}<br>S0 对 UE 仰角 = ${f(a.options[0].el)}°`],
 ['在合格星内搜索所有候选束',final,`撒点区域 B${region.id}　·　合格星 ${a.sorted.length} 颗<br>${w?'最优波束 S'+w.j+' → B'+w.best.id+'　·　相对值 0 dB':'无可用波束'}`]
 ],'区域 B'+region.id+' 的地面局部图',[['中心合格',region.stars.length,'颗'],['UE 合格',a.sorted.length,'颗'],['服务星',w?'S'+w.j:'无']],[[sea,'撒点区域'],[blue,'其他 UE'],[amber,'选中 UE 与指向中心']],Figures.drop(m,s,region,pts,index,a),'选择下方编号或点选图中 UE。黑点是撒点区域中心，橙线指向服务波束中心。蓝绿虚线表示仰角边界。');
 pressed('area',area);$('ue').value=String(index);
 all('#points button').forEach((b,i)=>b.setAttribute('aria-pressed',i===index));
 show('uehead','UE '+(index+1)+' 的七星关联结果');show('choice',summary+final);
 put('ranking',a.options.map(o=>`<tr class="${o===w?'chosen':''}"><th>S${o.j}</th><td>${region.stars.includes(o.j)?'是':'否'}</td><td>${f(o.el)}°</td><td>${o.best?num(m.sats[o.j].beams.length):'—'}</td><td>${o.best?'S'+o.j+' → B'+o.best.id:'—'}</td><td>${o.best?f(o.db)+' dB':'—'}</td><td>${o===w?'服务星':o.best?'候选星':'低于门限'}</td></tr>`).join(''));
}


const actions=[render0,render1,render2,render3,render4];
const current=()=>document.querySelector('#p'+tab);
function render(){
 const s=steps[tab];
 $('changed').hidden=Object.keys(initial).every(k=>initial[k]===settings[k]);
 show('changed','当前参数　轨高 '+m.h+' km　·　仰角门限 '+m.e+'°　·　中心距 '+m.D+' km　·　α = '+f(m.alpha));
 all('#walk'+tab+' button').forEach((b,i)=>b.setAttribute('aria-pressed',s===i));
 current().querySelector('[data-prev]').disabled=s===0;
 current().querySelector('[data-next]').disabled=s===3;
 actions[tab](s);
}
function stop(){
 clearInterval(timer);timer=null;
 all('[data-play] span').forEach(el=>el.textContent='自动演示');
}
function play(){
 if(timer!==null){stop();return}
 steps[tab]=0;render();
 current().querySelector('[data-play] span').textContent='暂停演示';
 timer=setInterval(()=>{steps[tab]++;render();if(steps[tab]===3)stop()},3300);
}
function go(t,scroll=true,change=true){
 stop();
 if(t<0||t>4){location.hash=t<0?'overview':'audit';return}
 tab=t;
 all('[role=tab]').forEach((b,i)=>{b.setAttribute('aria-selected',i===tab);b.tabIndex=i===tab?0:-1;$('p'+i).hidden=i!==tab});
 render();
 if(change&&here()!==t)history.pushState(null,'','#'+hashNames[t]);
 if(scroll)$('lab').scrollIntoView({block:'start',behavior:'instant'});
}
function rebuild(){
 stop();m=Geo.build(settings);
 for(const k of ['h','e','alpha'])$(k).value=k==='alpha'?Math.round(settings.alpha*100):settings[k];
 resetSample();render();
}
function selectSatellite(j){
 stop();sat=j;render();
}
function pickUser(j){
 stop();index=j;steps[4]=3;render();
}
put('points',ptsHTML());
function ptsHTML(){return Array.from({length:10},(_,i)=>`<button aria-label="查看 UE ${i+1}" data-user="${i}">${i+1}</button>`).join('')}
all('[data-go]').forEach(b=>b.onclick=()=>go(+b.dataset.go));
all('[data-play]').forEach(b=>b.onclick=play);
all('[data-step]').forEach(b=>b.onclick=()=>{stop();steps[tab]=+b.dataset.step;render()});
all('[data-next],[data-prev]').forEach(b=>b.onclick=()=>{stop();steps[tab]+=b.hasAttribute('data-next')?1:-1;render()});
all('[data-reset]').forEach(b=>b.onclick=()=>{
 settings={...initial};sat=1;seed=0;area=1;cam={az:-20,tilt:51};steps=[0,2,3,1,3];rebuild()
});
for(const k of ['h','e','alpha'])$(k).oninput=ev=>{
 settings[k]=+ev.target.value/(k==='alpha'?100:1);
 if(tab===2)steps[2]=3;rebuild();
};
function onPick(id,fn){
 all('#'+id+' button').forEach((b,i)=>b.onclick=()=>{stop();fn(i)});
}
onPick('dist',i=>{settings.D=[50,25.58][i];rebuild()});
onPick('spacing',i=>{settings.alpha=[.85,1,1.1][i];steps[2]=3;rebuild()});
onPick('sats',selectSatellite);
onPick('area',i=>{area=i;seed=0;resetSample();steps[4]=3;render()});
onPick('points',pickUser);
onPick('cam',i=>{cam={...([{az:-20,tilt:51},{az:0,tilt:0},{az:22,tilt:68}][i]),mode:i};render()});
$('ue').onchange=e=>pickUser(+e.target.value);
$('drop').onclick=()=>{stop();seed++;resetSample();steps[4]=3;render()};
$('xyz').onclick=e=>{
 const row=e.target.closest('tr');if(!row)return;
 const inButton=e.target.closest('button');
 selectSatellite(+row.dataset.sat);
 if(inButton)$('xyz').querySelector('.chosen button').focus({preventScroll:true});
 $('lab').scrollIntoView({block:'start',behavior:'instant'});
};
$('csv').onclick=()=>{
 const rows=[['sat_id','azimuth_deg','sub_lat_deg','sub_lon_deg','sat_x_km','sat_y_km','sat_z_km','ground_arc_km','chord_km','beams','height_km','e_min_deg','spacing_km','alpha'],
 ...m.sats.map(a=>[a.j,a.j?Math.round(a.phi/rad):'',...a.ll,...a.S,a.j?m.d:0,a.j?m.chord:0,a.beams.length,m.h,m.e,m.D,m.alpha])];
 const blob=new Blob([rows.map(row=>row.join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='seven-satellites.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
};
const globe=$('viz3');let drag;
globe.onpointerdown=e=>{
 stop();globe.setPointerCapture(e.pointerId);
 drag={x:e.clientX,y:e.clientY,az:cam.az,tilt:cam.tilt};
};
globe.onpointermove=e=>{
 if(!drag)return;
 cam={az:(drag.az+.45*(e.clientX-drag.x))%360,tilt:Math.max(0,Math.min(68,drag.tilt+.28*(e.clientY-drag.y))),mode:-1};
 put('viz3',Figures.globe(m,steps[3],sat,cam));pressed('cam',-1)
};
globe.onlostpointercapture=globe.onpointercancel=globe.onpointerup=()=>{drag=null};
$('viz4').onclick=e=>{
 const box=$('viz4').querySelector('svg').getBoundingClientRect();
 const x=(e.clientX-box.left)*620/box.width-310,y=(e.clientY-box.top)*410/box.height-208;
 let near=32,which=-1;
 for(const u of pts){
   const d=Math.hypot((u.x-region.x)*206/m.D-x,(region.y-u.y)*206/m.D-y);
   if(d<near){which=u.i;near=d}
 }
 if(which>=0)pickUser(which);
};
document.querySelector('[role=tablist]').onkeydown=e=>{
 const t={ArrowRight:(tab+1)%5,ArrowLeft:(tab+4)%5,Home:0,End:4}[e.key];
 if(t===undefined)return;
 e.preventDefault();go(t);$('t'+t).focus({preventScroll:true})
};
const nav=document.querySelector('.toprow nav');
function toggleMenu(open){nav.classList.toggle('open',open);$('menuToggle').setAttribute('aria-expanded',open)}
$('menuToggle').onclick=()=>toggleMenu(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('#menuToggle'))toggleMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){toggleMenu(false);stop()}});
window.addEventListener('hashchange',()=>{if(here()!==-1)go(here(),true,false);else stop()});
resetSample();go(tab,here()!==-1,false);

