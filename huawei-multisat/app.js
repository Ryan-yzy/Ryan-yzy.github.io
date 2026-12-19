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
const txt=(id,v)=>$(id).textContent=v, num=n=>n.toLocaleString('en-US'), pct=n=>(100*n).toFixed(1)+'%', dist=(p,q)=>Math.hypot(...p.map((v,i)=>v-q[i]));
const P=DATA.centres, range=n=>Array.from({length:n},(_,i)=>i), N=n=>1+3*n*(n-1), S=DATA.seven;
const L=({x,y})=>x+','+y, pair=p=>p.map(t=>t.toFixed(2)).join(','), sz=(w,desk,mob)=>w<500?mob:desk;
function svg(id,w,h,label,body){$(id).innerHTML='<svg viewBox="0 0 '+w+' '+h+'" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+label+'">'+body+'</svg>'}
function dot(x,y,r,c,stroke='none',sw=0){return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>'}
function line(x,y,X,Y,c,sw=1,dash=''){return '<line x1="'+x+'" y1="'+y+'" x2="'+X+'" y2="'+Y+'" stroke="'+c+'" stroke-width="'+sw+'" stroke-dasharray="'+dash+'"/>'}
function label(x,y,s,c='#415c76',f=14,anc='middle',bold=500){return '<text x="'+x+'" y="'+y+'" text-anchor="'+anc+'" font-size="'+f+'" fill="'+c+'" font-weight="'+bold+'">'+s+'</text>'}
function poly(points,fill,c,sw=1,dash=''){return '<polygon points="'+points.map(pair).join(' ')+'" stroke-linejoin="round" fill="'+fill+'" stroke="'+c+'" stroke-width="'+sw+'" stroke-dasharray="'+dash+'"/>'}
function hex(x,y,r,tilt=1){return range(6).map(i=>[x+r*Math.sin(i*Math.PI/3),y+r*tilt*Math.cos(i*Math.PI/3)])}
function seg(id,a,fn){all('#'+id+' button').forEach(e=>{e.setAttribute('aria-pressed',String(e.dataset.key===a));e.onclick=()=>{seg(id,e.dataset.key,fn);fn(e.dataset.key)}})}
function tint(e){e.style.setProperty('--pct',100*(e.value-e.min)/(e.max-e.min)+'%')}
function slider(id,fn){let e=$(id);tint(e);e.oninput=()=>{tint(e);fn(+e.value)}}
function setSlider(id,v){$(id).value=v;$(id).oninput()}
function size(id){return Math.max(270,$(id).clientWidth)}
function fromRing(total){return Math.ceil((Math.sqrt(12*total-3)+3)/6-1e-10)}
function ring(i){return fromRing(i+1)-1}
const blue='#1767d2',mint='#008b8b',orange='#e67c26',navy='#103153';
let section=0, mode='3d',stage=3,scene=0,spot=91,hopTimer=null,algo='dynamic',distrib='mixed',other=-1;
const names=['星座部署','地面网格','波位映射','动态跳波束','干扰时序'],slugs=['constellation','grid','mapping','hopping','timing'];
function go(k,scroll=true){
 if(k===5){$('audit').scrollIntoView();return}
 pause();if(k!==1)ground.stop();if(k!==0)flights.stop();section=k;
 all('[role="tabpanel"]').forEach((a,i)=>a.hidden=k!==i);
 all('[role="tab"]').forEach((a,i)=>{a.setAttribute('aria-selected',String(i===k));a.tabIndex=i===k?0:-1});
 $('prev').hidden=k===0;txt('prev','上一节 · '+(names[k-1]||''));txt('next',k===4?'查看复算核对':'下一节 · '+names[k+1]);
 draw();if(scroll){history.replaceState(null,'','#'+slugs[k]);$('lab').scrollIntoView({block:'start'})}
}
function draw(){[drawSat,drawGrid,drawMap,drawHop,drawTime][section]()}
$('prev').onclick=()=>go(section-1);$('next').onclick=()=>go(section+1);
all('[data-view]').forEach((b,i)=>{b.onclick=()=>go(i);b.onkeydown=e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();let k=e.key==='Home'?0:e.key==='End'?4:(i+(e.key==='ArrowRight'?1:4))%5;go(k);$('t'+k).focus({preventScroll:true})}}});
all('[data-go]').forEach(e=>e.onclick=()=>go(+e.dataset.go));
const nav=document.querySelector('nav');
$('menuToggle').onclick=()=>$('menuToggle').setAttribute('aria-expanded',nav.classList.toggle('open'));
nav.onclick=()=>{nav.classList.remove('open');$('menuToggle').setAttribute('aria-expanded','false')};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open'))$('menuToggle').click()});
all('.zoom').forEach(b=>b.onclick=()=>{$('full').src=b.dataset.img;$('lightbox').showModal()});
$('lightbox').onclick=e=>{if(e.target===$('lightbox'))$('lightbox').close()};
all('.scenepick').forEach(el=>{
 el.innerHTML='<div class="param">参考星座</div><div class="switch full"><button data-s="0">稀疏 · 22 × 45</button><button data-s="1">稠密 · 45 × 90</button></div>'
});
function changeScene(i,render=true){
 scene=i;
 if(spot>=(i?1141:4681))spot=91;
 if(render&&section===0){$('tiers').value=i?20:40;tint($('tiers'))}
 other=-1;
 all('button[data-s]').forEach(e=>e.setAttribute('aria-pressed',String(+e.dataset.s===i)));
 if(render)draw()
}
all('button[data-s]').forEach(e=>e.onclick=()=>changeScene(+e.dataset.s));
function drawGrid(){
 let n=+$('tiers').value,total=N(n),is3=mode==='3d';
 ground.render();
 txt('nLabel',n+' 层');txt('nSpots',num(total));txt('gridEq','N = 1 + 3n(n − 1) = '+num(total));
 all('#presets button').forEach(e=>e.setAttribute('aria-pressed',String(+e.dataset.n===n)));
 const w=size('gridViz'),h=Math.round(Math.min(w*.78,Math.max(306,w*.61))),cx=w/2,cy=h*.49,aspect=is3?.68:1;
 let R=Math.min((w-42)/2,(h-36)/1.74/aspect),step=R/(Math.max(n,3)-.3),f=step/43.301,rad=step/Math.sqrt(3);
 let back='',faces='',pts='',edges='',text='',c0=[cx,cy];
 if(is3){
   const bend=h*.105;
   for(let i=-10;i<=10;i++){
    let y=cy+i*h/9.3-bend*.45;
    back+='<path d="M -3 '+(y+bend)+' Q '+cx+' '+(y-bend*1.15)+' '+(w+3)+' '+(y+bend)+'" fill="none" stroke="#c1ddec" stroke-width=".85" stroke-opacity=".75"/>';
    let x=cx+i*w/11;
    back+='<path d="M '+(cx+(x-cx)*.7)+' 0 Q '+(cx+(x-cx)*1.22)+' '+cy+' '+(cx+(x-cx)*1.19)+' '+h+'" fill="none" stroke="#c9e3f0" stroke-width=".85"/>';
   }
 } else {
   for(let i=-10;i<=10;i++)back+=line(0,cy+30*i,w,cy+30*i,'#dce9f2')+line(cx+30*i,0,cx+30*i,h,'#dce9f2')
 }
 function project(x,y){return [cx+x*(is3?1+y/h*.12:1),cy+y*aspect+(is3?(x*x+y*y)/R*.078-5:0)]}
 let data=P.slice(0,total);
 c0=project(0,0);
 for(let i=0;i<total;i++){
   let row=data[i],r=ring(i),ax=!i||(i-N(r))%r===0;
   if((stage===0&&i>0)||(stage===1&&!ax))continue;
   let x=row[1]*f,y=-row[2]*f,[a,b]=project(x,y);
   if(stage===3){
     let color=!i?'#ffdab2':r===n-1?'#93e3e5':ax?'#a6cff9':'#d1eafa';
     faces+=poly(hex(x,y,rad*.989).map(p=>project(...p)),color,n<20?'#4999cc':'#4e94b3',Math.min(1.3,rad*.085));
   }
   if(stage!==3||n<=14||!i)pts+=dot(a,b,!i?5:Math.min(ax?4.1:3.1,Math.max(1,rad*.19)),!i?orange:ax?blue:mint,'#fff',n<12?1.1:0);
 }
 if(stage>0&&n>1){
   let ends=range(6).map(k=>data[N(n-1)+k*(n-1)]).map(p=>project(p[1]*f,-p[2]*f));
   for(let end of ends)edges+=line(...c0,...end,'#1d6fba',1.1,'4 4');
   if(stage<3)edges+=poly(ends,'none',mint,1.35,'5 4');
 }
 text+=dot(...c0,7.25,'none','#fff',2);
 let tx=c0[0]+Math.min(44,w*.1),ty=c0[1]-Math.min(57,h*.23);
 text+=line(c0[0]+3,c0[1]-4,tx,ty,'#805020',1.2)+line(tx,ty,tx+17,ty,'#805020',1.2);
 text+='<rect x="'+(tx+15)+'" y="'+(ty-13)+'" width="31" height="26" rx="6" fill="#fff" stroke="#e3a365"/>'+label(tx+30,ty+5,'P','#b85710',15,'middle',680);
 const frame='<defs><radialGradient id="fade"><stop stop-color="white"/><stop offset=".85" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></radialGradient><mask id="wire"><rect width="100%" height="100%" fill="url(#fade)"/></mask></defs>';
 svg('gridViz',w,h,'地面网格示意，当前 '+n+' 层，共 '+total+' 个波位',frame+'<g mask="url(#wire)">'+back+'</g>'+faces+edges+pts+text);
 txt('gridCaption',n===1?'第 1 层只有中心点 P。增加层数可查看外围波位。':['以 P 为中心，在地表沿三条大圆确定六个方向。','每层沿六个方向放置顶点，当前共有 '+(n-1)*6+' 个外围顶点。','在相邻顶点间做球面线性插值，本区域共补齐 '+num(total-1-6*(n-1))+' 个点。','从中心向外共 '+(n-1)+' 环，最外环有 '+6*(n-1)+' 个波位。'][stage]+(is3?' 立体视图增强了地表曲率。':' 俯视图按 y–z 坐标投影。'))
}
slider('tiers',drawGrid);
all('[data-n]').forEach(e=>e.onclick=()=>setSlider('tiers',e.dataset.n));
seg('gridMode','3d',v=>{mode=v;drawGrid()});seg('gridStage','3',v=>{stage=+v;drawGrid()});
const constellation=constellationLesson();
const flights=planeWalk(j=>constellation.selectStar(j));
const geolab=geometryLesson();
const ground=groundLesson();
const gridLinks=['beam-radius','grid-corners','slerp','grid-count'];
all('.groundNav a').forEach(link=>link.onclick=e=>{
 e.preventDefault();if(section!==1)go(1,false);
 history.replaceState(null,'',link.hash);$(link.hash.slice(1)).scrollIntoView({block:'start'})
});
function drawSat(){flights.update(scene);constellation.update()}
const lessonIds=['coordinates','frame','slots','cartesian','sevenDetail','link-geometry'];
function jumpLesson(id){
 if(section!==0)go(0,false);
 flights.stop();history.replaceState(null,'','#'+id);$(id).scrollIntoView({block:'start'});
}
all('.geoNav a, a.coordContinue').forEach(el=>el.onclick=e=>{e.preventDefault();jumpLesson(el.hash.slice(1))});
function prepare(s){
 const count=s?1141:4681,pts=P.slice(0,count),d=pts.map(p=>S[s].map(v=>dist(p,v)));
 const idx=d.map(row=>row.indexOf(Math.min(...row))),ref=d.filter((r,i)=>idx[i]===0).map(row=>row[0]);
 let far=0;idx.forEach((j,i)=>{if(d[i][j]>d[far][idx[far]])far=i});
 return {count,pts,d,idx,far,base:Math.max(...ref),refcount:ref.length}
}
const sets=[prepare(0),prepare(1)];
function calc(g,f){
 const limit=g.base*f,counts=[0,0,0,0,0];
 const lv=g.d.map(row=>{let x=row.filter(v=>v<=limit).length;counts[Math.min(x,4)]++;return x});
 return {limit,counts,lv}
}
const scheme=['#35445e','#87c9ed','#0ba89c','#f9ae49','#9468ce'];
let currentCoords=[];
function drawMap(){
 const g=sets[scene],f=+$('factor').value,{limit,counts,lv}=calc(g,f);
 txt('facVal',f.toFixed(2));txt('thEq','门限 = '+f.toFixed(2)+' × '+g.base.toFixed(2)+' ≈ '+limit.toFixed(2)+' km');
 txt('nTotal',num(g.count));txt('nocand',num(counts[0]));txt('overlap',pct(1-(counts[0]+counts[1])/g.count));
 txt('mapHint','S0 初始关联 '+num(g.refcount)+' 个波位。多星可选的比例按至少两颗卫星满足门限的波位数除以全部波位数计算。');
 let w=size('mapViz'),h=Math.min(465,w*.89),cx=w/2,cy=h/2;
 let z=Math.min((w/2-12)/Math.max(...g.pts.map(p=>Math.abs(p[1]))),(h/2-12)/Math.max(...g.pts.map(p=>Math.abs(p[2]))));
 let xy=p=>[cx+p[1]*z,cy-p[2]*z],r=z*22.1;
 currentCoords=g.pts.map(xy);
 let groups=['','','','',''];
 currentCoords.forEach(([x,y],i)=>{groups[Math.min(4,lv[i])]+='M'+hex(x,y,r).map(pair).join('L')+'Z'});
 let s=groups.map((d,i)=>'<path fill="'+scheme[i]+'" d="'+d+'"/>').join('');
 S[scene].forEach((v,j)=>{const [x,y]=xy(v.map(a=>a*6378/Math.hypot(...v))),a=sz(w,13,10);s+=dot(x,y,a,'#102d4c','#fff',1)+label(x,y+4,'S'+j,'white',sz(w,12,10),'middle',650)});
 s+=dot(...currentCoords[spot],8,'none','#fff',4)+dot(...currentCoords[spot],8,'none',navy,1.9);
 let unit=scene?200:400;
 s+=line(4,20,4+z*unit,20,navy,1.4)+label(4,15,unit+' km',navy,12,'start');
 svg('mapViz',w,h,'每个波位的候选星数量，当前选中附件第 '+(spot+2)+' 行',s);
 $('mapLegend').innerHTML=counts.map((q,i)=>'<span><b class="swatch" style="background:'+scheme[i]+'"></b>'+['无','1 星','2 星','3 星','≥4 星'][i]+' · '+num(q)+'</span>').join('');
 let row=g.d[spot],id=g.idx[spot],dmax=Math.max(limit,...row)*1.03;
 $('rownum').max=g.count+1;$('rownum').value=spot+2;txt('rowinfo','第 '+(spot+2)+' 行 · 第 '+(ring(spot)+1)+' 层 · ECEF ('+P[spot].map(q=>q.toFixed(3)).join(', ')+') km');
 $('bars').innerHTML='<p class="mini">橙线为当前斜距门限 '+limit.toFixed(2)+' km</p>'+row.map((q,j)=>'<div class="bar"><strong>S'+j+'</strong><div class="track" style="--mark:'+pct(limit/dmax)+'"><i class="'+(q<=limit?'ok':'')+'" style="width:'+pct(q/dmax)+'"></i></div><span>'+q.toFixed(2)+' km</span><span class="'+(q<=limit?'yes':'')+'">'+(q>limit?'门限外':id===j?'最近星':'可选')+'</span></div>').join('');
 let inside=row.map((d,i)=>d<=limit?'S'+i:'').filter(Boolean);
 const v=S[scene][id],vec=P[spot].map((x,a)=>x-v[a]),ext=g.d.findIndex((rr,ii)=>g.idx[ii]===0&&rr[0]===g.base);
 txt('slantExample','当前第 '+(spot+2)+' 行，最近星为 S'+id+'。波位坐标减去卫星坐标为 ('+vec.map(v=>v.toFixed(3)).join(', ')+') km。取长度得到 '+row[id].toFixed(3)+' km。');
 txt('thresholdExample','S0 初次分到 '+num(g.refcount)+' 个波位，其中第 '+(ext+2)+' 行达到最大斜距 '+g.base.toFixed(3)+' km。乘以 '+f.toFixed(2)+' 后，共同门限为 '+limit.toFixed(3)+' km。');
 txt('directionExample','对第 '+(spot+2)+' 行，满足门限的卫星为 '+(inside.join('、')||'零颗')+'。S'+id+' 指向这个波位的单位向量为 ('+vec.map(v=>(v/row[id]).toFixed(4)).join(', ')+')。'+(!inside.length?'这是几何方向，该波位未通过筛选。':''));
 let least=Math.min(...row)/g.base;
 let two=range(7).sort((a,b)=>row[a]-row[b]).slice(0,2);
 $('livePoint').innerHTML='<strong>第 '+(spot+2)+' 行 · '+inside.length+' 星可选</strong><span>最近两星　'+two.map(j=>'S'+j+'　'+row[j].toFixed(1)+' km').join('　')+'</span>';
 txt('pointReadout',inside.length?'共有 '+inside.length+' 颗候选星，分别为 '+inside.join('、')+'。最近的是 S'+id+'。几何筛选只决定可服务范围，实际服务星还要结合关联和调度选择。':'最近的 S'+id+' 也超出门限。该波位需要 F 至少约为 '+least.toFixed(4)+' 才能入选。这里保留空缺，以便核对提案。')
}
function chooseSpot(i){spot=i;other=-1;drawMap()}
$('mapViz').addEventListener('click',e=>{
 let svg=$('mapViz').firstElementChild,pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
 let a=0,best=1e9;currentCoords.forEach(([x,y],i)=>{let q=Math.hypot(x-pt.x,y-pt.y);if(q<best){a=i;best=q}});
 if(best<18)chooseSpot(a)
});
$('chooseRow').onclick=()=>{let el=$('rownum');if(!el.reportValidity()||!el.value)return;chooseSpot(+el.value-2)};
$('rownum').required=true;$('rownum').onkeydown=e=>{if(e.key==='Enter')$('chooseRow').click()};
$('samplePoint').onclick=()=>chooseSpot(91);$('centerPoint').onclick=()=>chooseSpot(0);$('boundaryPoint').onclick=()=>chooseSpot(sets[scene].far);
$('resetF').onclick=()=>setSlider('factor',1.25);slider('factor',drawMap);
$('saveMap').onclick=()=>{
 let g=sets[scene],F=+$('factor').value,{limit,lv}=calc(g,F);
 let csv=['附件行号,层数,X_km,Y_km,Z_km,最邻近卫星,F,门限_km,候选数,候选星,'+range(7).map(i=>'S'+i+'_km').join(',')];
 g.d.forEach((row,i)=>csv.push([i+2,ring(i)+1,...g.pts[i],'S'+g.idx[i],F,limit.toFixed(7),lv[i],row.map((q,j)=>q<=limit?'S'+j:'').filter(Boolean).join('|'),...row.map(x=>x.toFixed(7))].join(',')));
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+csv.join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download='NTN_'+(scene?'45x90':'22x45')+'_F'+F.toFixed(2)+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
};
$('auditTable').innerHTML=sets.map((g,i)=>{let t=calc(g,1.25);return '<tr><td>'+(i?'稠密 · 20 层':'稀疏 · 40 层')+'</td><td>'+t.limit.toFixed(2)+'</td>'+t.counts.map(n=>'<td>'+num(n)+'</td>').join('')+'</tr>'}).join('');
const mixed=[5,0,1,8,3,9,0,6,2,4,8,7,0,10,5,3,0,6,1];
function schedule(load,k,kind){
 const hits=Array(19).fill(0),slots=[];
 for(let t=0;t<12;t++){
  let active=kind==='rr'?range(k).map(i=>(t*k+i)%19):range(19).filter(i=>load[i]>0).sort((a,b)=>load[b]/(hits[b]+1)-load[a]/(hits[a]+1)||a-b).slice(0,k);
  slots.push(active);active.forEach(i=>hits[i]++)
 }
 return {slots,hits,empty:hits.reduce((s,n,i)=>s+(load[i]?0:n),0),all:hits.reduce((a,b)=>a+b,0)}
}
function drawHop(){
 const load=distrib==='mixed'?mixed:Array(19).fill(10),k=+$('limitB').value,t=+$('slot').value-1;
 const rr=schedule(load,k,'rr'),dyn=schedule(load,k,'dynamic'),active=(algo==='rr'?rr:dyn).slots[t],busy=load.indexOf(Math.max(...load));
 const hits=dyn.slots.slice(0,t).filter(v=>v.includes(busy)).length;
 txt('weightExample','看按需求分配策略中的第 '+(busy+2)+' 行。第 '+(t+1)+' 个时刻开始前有 '+load[busy]+' 人，已激活 '+hits+' 次。分数为 '+load[busy]+' ÷ (1 + '+hits+') ≈ '+(load[busy]/(1+hits)).toFixed(2)+'，本时刻'+(dyn.slots[t].includes(busy)?'入选':'未入选')+'。'+(algo==='rr'?'当前图中采用固定轮询，分数供对照。':''));
 txt('limitLabel',k+' 束');
 let w=size('hopViz'),h=Math.min(340,w*.84),z=Math.min((h-14)/202,(w-20)/220),r=23.7*z,s='';
 P.slice(0,19).forEach((p,i)=>{
  let x=w/2+p[1]*z,y=h/2-p[2]*z,on=active.includes(i);
  s+=poly(hex(x,y,r),on?'#1767d2':load[i]?'#e1ecf6':'#f7f9fc',on?'#1454ad':'#adc3d7',1)+label(x,y+5,load[i],on?'white':'#294b6e',w<410?16:19,'middle',610)
 });
 svg('hopViz',w,h,'局部十九个波位，点亮 '+active.length+' 束',s);
 txt('slotReadout','时刻 '+(t+1)+' / 12 · 已激活 '+active.length+' 个波位，格内共有 '+active.reduce((s,i)=>s+load[i],0)+' 个用户，其中 '+active.filter(i=>load[i]===0).length+' 束对应空载格。');
 $('hopTable').innerHTML=[rr,dyn].map((v,i)=>'<tr><td>'+(i?'按需求分配':'固定轮询')+'</td><td>'+v.all+'</td><td>'+v.empty+'</td><td>'+v.hits[busy]+'</td></tr>').join('');
 txt('hopFine','当前 19 个波位共 '+load.reduce((a,b)=>a+b,0)+' 人。最繁忙格取人数最多且行号最小者，对应附件第 '+(busy+2)+' 行，共 '+load[busy]+' 人。激活次数只反映调度机会，不代表吞吐量。');
}
function pause(){clearInterval(hopTimer);hopTimer=null;txt('runSlot','播放调度')}
$('runSlot').onclick=()=>{if(hopTimer){pause();return}if(+$('slot').value===12)setSlider('slot',1);txt('runSlot','暂停调度');hopTimer=setInterval(()=>{let t=+$('slot').value;if(t>=12){pause();return}setSlider('slot',t+1);if(t+1===12)pause()},850)};
$('backSlot').onclick=()=>{pause();setSlider('slot',(+$('slot').value+10)%12+1)};
$('nextSlot').onclick=()=>{pause();setSlider('slot',(+$('slot').value)%12+1)};
slider('slot',drawHop);slider('limitB',drawHop);seg('algo',algo,v=>{algo=v;drawHop()});seg('distMode',distrib,v=>{distrib=v;drawHop()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
function intersect(t){return Math.max(0,Math.min(1,t+1)-Math.max(0,t))}
function drawTime(){
 const g=sets[scene],row=g.d[spot],serv=g.idx[spot],tx=+$('txOffset').value;
 let options=range(7).filter(j=>j!==serv).sort((a,b)=>row[a]-row[b]);
 if(!options.includes(other))other=options[0];
 const a=row[serv],b=row[other],delay=(b-a)/299.792458,rx=tx+delay,over=intersect(rx),near=g.base*(+$('factor').value);
 txt('rxPoint','第 '+(spot+2)+' 行 · 服务星 S'+serv+' · 斜距 '+a.toFixed(2)+' km');
 $('rxSat').innerHTML=options.map(j=>'<option value="'+j+'">S'+j+' · '+row[j].toFixed(2)+' km</option>').join('');
 $('rxSat').value=other;txt('txLabel',tx.toFixed(1)+' ms');
 const w=size('timeViz'),h=318,x0=w<430?68:101,x1=w-18,lo=Math.min(tx,rx,0)-.28,hi=Math.max(tx,rx,0)+1.28,z=(x1-x0)/(hi-lo),x=t=>x0+(t-lo)*z;
 let s='',fs=w<400?12:14;
 function rect(left,y,width,ht,fill,r=4){return '<rect x="'+left+'" y="'+y+'" width="'+width+'" height="'+ht+'" rx="'+r+'" fill="'+fill+'"/>'}
 for(let tick=Math.ceil(lo);tick<=Math.floor(hi);tick++){
  let stride=Math.max(1,Math.ceil(35/z));if(tick%stride!==0)continue;
  s+=line(x(tick),30,x(tick),284,tick===0?'#889eb8':'#d0dfed',1,tick===0?'':'3 3')+label(x(tick),304,tick,'#49627c',fs)
 }
 s+=label(0,19,'卫星发射 · ms',navy,14,'start',670)+label(0,155,'UE 接收 · 以服务信号到达为零点',navy,14,'start',670);
 let track=(y,t,c,name)=>{
   s+=rect(x0,y,x1-x0,25,'#dee9f3')+rect(x(t),y,z,25,c,3)+label(1,y+17,name,navy,fs,'start')
 };
 track(39,0,blue,'服务 S'+serv);track(82,tx,mint,'干扰 S'+other);track(175,0,blue,'服务 S'+serv);track(218,rx,mint,'干扰 S'+other);
 if(over>.00001){
   const start=x(Math.max(rx,0));s+=rect(start,171,over*z,78,'#f59a3255',0)+rect(start,260,over*z,9,'#ed9230',2)
 }
 s+=label(1,270,'重叠','#b96614',fs,'start',640)+label(x1,18,'发射重叠 '+pct(intersect(tx)),'#56677a',fs,'end');
 svg('timeViz',w,h,'收发时间轴，服务星 S'+serv+'，干扰星 S'+other+'，到达重叠 '+pct(over),s);
 $('delta').innerHTML=delay.toFixed(3)+' <i>ms</i>';$('rxOverlap').innerHTML=(over*1000).toFixed(1)+' <i>μs</i>';txt('rxRatio',pct(over));
 txt('timeExplain','邻星信号到达于 '+rx.toFixed(3)+' ms，到 '+(rx+1).toFixed(3)+' ms 结束。'+(over>1e-6?'橙色表示与服务信号在 UE 侧的重叠。':'此时 UE 侧没有重叠。')+(a>near?'该点超出当前映射门限，本节仅作假设链路的时延计算。':b>near?'干扰星在映射门限外，本例假设它的其他波束在该位置仍产生干扰。':''));
 $('timeEq').innerHTML='τₛᵤ ≈ '+(a/299.792458).toFixed(4)+' ms　 τⱼᵤ ≈ '+(b/299.792458).toFixed(4)+' ms<br>Δτ = ('+b.toFixed(3)+' − '+a.toFixed(3)+') / 299.792458 ≈ '+delay.toFixed(4)+' ms<br>Δt<sub>rx</sub> = Δt<sub>tx</sub> + Δτ ≈ '+tx.toFixed(1)+' ms + '+delay.toFixed(4)+' ms ≈ '+rx.toFixed(4)+' ms';
 txt('overExample','当前较早的结束时刻为 '+Math.min(1,rx+1).toFixed(4)+' ms，较晚的开始时刻为 '+Math.max(0,rx).toFixed(4)+' ms。接收端重叠 '+(1000*over).toFixed(1)+' μs，重叠比例 η 为 '+pct(over)+'。1 ms 等于 1,000 μs。');
}
$('rxSat').onchange=()=>{other=+$('rxSat').value;drawTime()};
$('rx93').onclick=()=>{spot=91;other=-1;drawTime()};
$('resetTime').onclick=()=>{spot=91;changeScene(0,false);setSlider('txOffset',-1)};
slider('txOffset',drawTime);
let lastWidth=window.innerWidth;
window.addEventListener('resize',()=>{if(window.innerWidth!==lastWidth){lastWidth=window.innerWidth;draw()}});
const deep=location.hash.slice(1);
changeScene(0,false);if(deep!=='grid'&&!gridLinks.includes(deep)){$('tiers').value=40;tint($('tiers'))}const start=gridLinks.includes(deep)?1:deep==='planes'?0:slugs.indexOf(deep);
go(Math.max(start,0),false);
if(lessonIds.includes(deep)||gridLinks.includes(deep))$(deep).scrollIntoView({behavior:'instant'});
else if(start>=0)$('lab').scrollIntoView({behavior:'instant'});
