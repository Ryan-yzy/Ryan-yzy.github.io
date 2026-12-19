'use strict';
// The lesson and the CSV share prepare() and calc(). G is the selected centre, E is the fixed reference.
function associationLesson(){
 const ids=range(7), fmt=(v,n=2)=>v.toFixed(n);
 const stars=a=>a.map(j=>'S'+j).join('、')||'无';
 const vec=(v,n=3)=>'('+v.map(x=>fmt(x,n)).join(', ')+')';
 const sky='#8bd3ff',sea='#50e4c3',gold='#ffcc66',white='#f5fbff';
 const zones=['#258b9a','#c79046','#7382d5','#369acb','#ae759a','#7973b2','#659480'];
 const colors=['#344761','#73ccac','#4a99ed','#ee7469','#ac83e2'];
 const legend=(c,v)=>v.map((t,k)=>'<span><b class="swatch" style="background:'+c[k]+'"></b>'+t+'</span>').join('');
 let stage=0,focus=0,inspect=null,coordinates=[];
 for(const g of sets){
  g.edge=g.d.findIndex((r,i)=>g.idx[i]===0&&r[0]===g.base);
  g.one=calc(g,1);
  g.first=ids.map(j=>g.idx.reduce((s,n)=>s+(n===j),0));
 }
 function mark(id,k){[...$(id).children].forEach((b,j)=>b.setAttribute('aria-pressed',String(j===k)))}
 function bind(id,cb){[...$(id).children].forEach((b,j)=>b.onclick=()=>cb(j))}
 function pickStage(k,back=false){
  stage=k;drawMap();
  if(back||window.innerWidth<825)$('mapSteps').scrollIntoView({block:'start'})
 }
 bind('mapSteps',k=>pickStage(k));
 $('assocBack').onclick=()=>pickStage(stage-1);
 $('assocNext').onclick=()=>pickStage((stage+1)%5);
 bind('rangeStars',j=>{inspect=j;focus=j;drawMap()});
 bind('footStars',j=>{focus=j;inspect=j;drawMap()});
 const places=()=>[91,0,sets[scene].edge,sets[scene].far];
 for(let id of ['placePicks','checkPicks'])bind(id,k=>chooseSpot(places()[k]));
 $('showMany').onclick=()=>pickStage(4,true);
 $('showOne').onclick=()=>pickStage(3,true);
 const pickRow=()=>{
  const el=$('rownum');
  if(!el.value||!el.reportValidity())return;
  stage=4;chooseSpot(+el.value-2);$('mapSteps').scrollIntoView({block:'start'})
 };
 $('chooseRow').onclick=pickRow;
 $('rownum').onkeydown=e=>{if(e.key==='Enter')pickRow()};
 for(let id of ['unitF','barOne','cutOne'])$(id).onclick=()=>setSlider('factor',1);
 for(let id of ['resetF','barReset','cutReset'])$(id).onclick=()=>setSlider('factor',1.25);
 for(let id of ['barF','cutF'])slider(id,v=>setSlider('factor',v));
 slider('factor',drawMap);
 $('mapViz').addEventListener('click',e=>{
  if(stage===0)return;
  let el=$('mapViz').firstElementChild,pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(el.getScreenCTM().inverse());
  let a=0,best=Infinity;
  coordinates.forEach(([x,y],i)=>{const r=Math.hypot(x-pt.x,y-pt.y);if(r<best){a=i;best=r}});
  if(best<16)chooseSpot(a)
 });
 const stroked=(x,y,t,c,f=15,a='middle')=>label(x,y,t,c,f,a,700).replace('<text ','<text stroke="#071d34" stroke-width="3.5" stroke-linejoin="round" paint-order="stroke" ');
 const sat=(x,y,c)=>'<g transform="translate('+x+' '+y+') rotate(-21)" fill="#125479" stroke="'+c+'" stroke-width="1.4"><rect x="-6" y="-7" width="12" height="14" rx="2" fill="'+c+'"/><path d="M-9 -5H-22V5H-9Z M9 -5H22V5H9Z M-15 -5V5 M15 -5V5 M-9 0H-6M6 0H9"/><path d="M-5 9Q0 14 5 9" fill="none"/></g>';
 // Oblique view with vertically separated layers. All link lengths use the original ECEF coordinates.
 function links(g,nearest,second){
  const w=560,h=350,horiz=scene?840:1690;
  const ground=p=>[w/2+238*p[1]/horiz,258-74*p[2]/horiz+12*(6378-p[0])/(scene?55:222)];
  const orbit=v=>[w/2+202*v[1]/S[scene][4][1],94-61*v[2]/S[scene][3][2]+7*(6978-v[0])/(scene?21:85)];
  const grid=g.pts.map(ground),t=grid[spot],satXY=S[scene].map(orbit);
  const corners=range(6).map(k=>grid[N((scene?20:40)-1)+k*(scene?19:39)]);
  let s=poly(corners,'#0b3c56','#23607b',1);
  let dots='';
  grid.forEach(([x,y])=>{dots+='M'+pair([x,y])+'h.1'});
  s+='<path d="'+dots+'" fill="none" stroke="#3884a2" stroke-linecap="round" stroke-width="'+(scene?2.4:1.45)+'"/>';
  s+=poly([1,2,3,4,5,6].map(k=>satXY[k]),'none','#365974',1,'5 5');
  for(let j of [...ids.filter(j=>j!==nearest),nearest]){
   s+=line(...satXY[j],...t,j===nearest?gold:j===second?sea:'#82b7df',j===nearest?3:j===second?2.4:1.25,j===nearest?'':'5 4')
  }
  satXY.forEach(([x,y],j)=>{
   const c=j===nearest?gold:j===second?sea:white;
   s+=sat(x,y,c)+stroked(x+(j===5?-32:j===6?32:0),y-18,'S'+j,c,18)
  });
  const q=t[0]>w-70?-23:22;
  s+=dot(...t,12,'#ffc55745')+dot(...t,6,gold,'#062139',2)+stroked(t[0]+q,t[1]+(t[1]>320?3:15),'G',gold,20);
  svg('mapViz',w,h,'七颗卫星与波位 G 的连线，金色实线指向最近星 S'+nearest,s)
 }
 // Project the common ground grid to Y–Z. Labels denote sub-satellite points only.
 function footprint(g,hits){
  let w=Math.min(730,size('mapViz')),h=Math.min(407,Math.round(w*.88)),cx=w/2,cy=h/2;
  const scale=Math.min((w/2-18)/Math.max(...g.pts.map(p=>Math.abs(p[1]))),(h/2-13)/Math.max(...g.pts.map(p=>Math.abs(p[2]))));
  const xy=p=>[cx+p[1]*scale,cy-p[2]*scale],r=scale*24.6;
  const sub=S[scene].map(v=>xy(v.map(a=>a*6378/Math.hypot(...v))));
  coordinates=g.pts.map(xy);
  const palette=stage===1?zones:stage===2?['#234462','#159e9b']:stage===3?['#234462','#248da6','#51dfbd','#e97974']:colors;
  let groups=palette.map(()=>'');
  coordinates.forEach(([x,y],i)=>{
   const was=g.idx[i]===focus,ok=g.d[i][focus]<=hits.limit;
   const k=stage===1?g.idx[i]:stage===2?+(g.idx[i]===0):stage===3?(ok?(was?1:2):(was?3:0)):Math.min(4,hits.lv[i]);
   groups[k]+='M'+hex(x,y,r).map(pair).join('L')+'Z'
  });
  let s=groups.map((d,i)=>d?'<path fill="'+palette[i]+'" d="'+d+'"/>':'').join('');
  const [ex,ey]=coordinates[g.edge],[gx,gy]=coordinates[spot],font=w<400?11:13;
  if(stage===2)s+=line(cx,cy,ex,ey,white,1.6,'3 3');
  if(stage===3)s+=line(...sub[focus],gx,gy,white,1.25,'4 3');
  sub.forEach(([x,y],j)=>{
   if((stage===2&&j!==0)||(stage===3&&j!==focus))return;
   let near=Math.hypot(x-gx,y-gy)<22,dx=near?(gx>=x?-25:25):0;
   if(near)s+=line(x+dx,y,x,y,white,1)+dot(x,y,2,white);
   s+=dot(x+dx,y,font+1,'#071d34',white,1.1)+label(x+dx,y+font*.36,'S'+j,white,font,'middle',700)
  });
  const markPoint=(x,y,name,c,dx,dy)=>{
   s+=dot(x,y,7,'none','#06182e',5)+dot(x,y,7,'none',c,2.6)+dot(x,y,2.25,c)+stroked(x+dx,y+dy,name,c,font+3)
  };
  if(stage===2&&g.edge!==spot)markPoint(ex,ey,'E',white,10,-11);
  markPoint(gx,gy,stage===2&&g.edge===spot?'G=E':'G',gold,gx>w-36?-13:12,gy<23?20:-13);
  const unit=scene?100:200;
  s+=line(5,23,5+unit*scale,23,sky,1.7)+label(5,17,unit+' km',sky,font,'start',500);
  svg('mapViz',w,h,$('assocFigTitle').textContent+'，选中 G 为第 '+(spot+2)+' 行',s)
 }
 function story(g,f,hits,row,nearest,order,chosen,nIn){
  const {limit,counts}=hits,which='S'+nearest,ref='S'+focus;
  const ok=row[focus]<=limit,old=g.first[focus],removed=g.d.filter((r,i)=>g.idx[i]===focus&&r[focus]>limit).length;
  const added=nIn-old+removed;
  const stages=[
   ['同一个 G，连向七颗星','先只看一个波位','从地面中心 G 到每颗卫星各连一条直线。金色实线最短，表示 G 离 '+which+' 最近。','最近的两颗星',order.slice(0,2).map(j=>'S'+j+'　'+fmt(row[j])+' km').join('<br>'),'这七条线表示待比较的距离。真正发射时，波束从卫星指向地面。'],
   ['每种颜色表示一颗最近星','每个波位先分给一颗星','把刚才的比较重复 '+num(g.count)+' 次。取每个波位的最短距离，按对应的卫星编号上色。','G 暂时分给 '+which,which+' 分到 '+num(g.first[nearest])+' 个波位','现在每个点只有一个归属。下一步先单独看中央星 S0 分到的区域。'],
   ['只保留 S0 最初分到的中心','从 S0 的分区里找 E','这里换个视角。固定 S0，比较它到青色区域内 '+num(g.refcount)+' 个中心的斜距。最远的一个记作 E。','共同的基准距离','d = S0 到 E 的斜距<br>≈ '+fmt(g.base)+' km','E 由整个初始分区决定。换一个 G，基准距离 d 仍然不变。'],
   [ref+' 的候选波位','放宽斜距，重画 '+ref+' 的范围','所有卫星共用 S0 给出的基准 d。把它乘以 F，得到允许的最大斜距。现在让 '+ref+' 重新检查全部波位。','门限 '+fmt(f)+' × '+fmt(g.base)+' km','≈ '+fmt(limit)+' km　·　'+num(nIn)+' 个波位','相比初分，新增 '+num(added)+' 个'+(removed?'，移出 '+num(removed)+' 个':'')+'。'+ref+' 到 G 为 '+fmt(row[focus])+' km，'+(ok?'在门限内。':'超出门限。')],
   ['七星叠加后的候选数','再回到 G 看结果','把七颗星的范围叠起来。每有一颗星的斜距不超过 '+fmt(limit)+' km，G 的候选数就加一。','G 最初分给 '+which+'，现在有 '+chosen.length+' 颗候选星',chosen.length?stars(chosen):'最近星也超出门限','全图有 '+num(g.count-counts[0]-counts[1])+' 个波位可选多颗星。入选表示可以安排波束，具体何时发射由调度决定。']
  ];
  const [figure,title,description,tag,result,why]=stages[stage];
  mark('mapSteps',stage);mark('footStars',focus);
  txt('assocFigTitle',figure);txt('assocFigInfo',stage===0?'斜视示意 · 间隔已放大':'地面俯视 · Y–Z');
  txt('assocKicker','0'+(stage+1)+' / 05　·　'+(scene?'45 × 90':'22 × 45')+'　·　'+num(g.count)+' 个波位');
  txt('assocTitle',title);txt('assocText',description);
  $('assocResult').innerHTML='<small>'+tag+'</small><b>'+result+'</b>';
  txt('assocReason',stage===0&&spot===91?'从 P 沿 +Y 方向走 6 个中心间距，就到达第 7 层的 G。它距 P 约 259.81 km，这是地表弧长。':why);
  $('footControls').hidden=stage!==3;$('mapAdjust').hidden=stage<3;
  $('assocBack').disabled=stage===0;txt('assocNext',['给全图分区 →','找最远点 E →','画出单星范围 →','叠加七星 →','从头看 ↺'][stage]);
  const dark='#234462';
  $('stageLegend').innerHTML=[
   legend([gold,sea,sky],['最近 S'+nearest,'次近 S'+order[1],'其余五星']),
   legend(zones,ids.map(j=>'S'+j+' · '+num(g.first[j]))),
   legend(['#159e9b',dark],['S0 初始分区','其他分区']),
   legend(['#248da6','#51dfbd',dark,...(removed?['#e97974']:[])],['保留','新增','范围外',...(removed?['移出']:[])]),
   legend(colors,['无','1 星','2 星','3 星','≥ 4 星'])
  ][stage];
  txt('mapHint',stage===0?'上下两层分开展示，距离按三维坐标计算。可用下方按钮换一个 G。':(stage===2?'虚线连接星下点 P 和 E，斜距 d 见下方截面图。':'S0 等标记对应星下点，金色圆环标出 G。')+'点按地图可更换 G。');
  $('mapViz').style.cursor=stage?'crosshair':'default';
  if(stage===0)links(g,nearest,order[1]);else footprint(g,hits);
 }
 // Meridian through the reference subpoint and E. Infer the intersection with an ideal sphere.
 function cut(g,f,limit){
  const R=6378,H=600,a=R+H,angle=d=>Math.acos((a*a+R*R-d*d)/(2*a*R));
  const e=angle(g.base),t=angle(limit),mx=angle(g.base*1.5);
  const w=494,h=324,x=51,y=47,zoom=Math.min(.347,396/(R*Math.sin(mx)));
  const surf=b=>[x+zoom*R*Math.sin(b),y+zoom*(H+R*(1-Math.cos(b)))];
  const E=surf(e),T=surf(t),P0=surf(0),same=f===1;
  const curve=(x0,x1)=>range(52).map(i=>surf(x0+(x1-x0)*i/51));
  const earth=curve(-.06,.37);
  let s=poly([...earth,[earth[51][0],h],[earth[0][0],h]],'#123c55','none');
  s+='<polyline points="'+earth.map(pair).join(' ')+'" fill="none" stroke="#527e9a" stroke-width="2"/>';
  s+='<polyline points="'+curve(0,t).map(pair).join(' ')+'" stroke="'+sea+'" stroke-width="4" fill="none"/>';
  s+=line(x,y,...P0,'#b5cadd',1.7,'4 4')+line(x,y,...T,gold,3.4)+line(x,y,...E,sky,2.6,same?'6 5':'');
  s+=sat(x,y,white)+stroked(x,22,'S0',white,18);
  s+=dot(...P0,5,white)+stroked(x,P0[1]+24,'P',white,18);
  s+='<g transform="translate('+(x-13)+' '+((y+P0[1])/2)+') rotate(-90)">'+stroked(0,0,'h = 600 km',white,17)+'</g>';
  s+=dot(...E,5,sky,'#051a32',1.5)+stroked(E[0]-5,E[1]+26,same?'E = T':'E',sky,18,same?'middle':'end');
  if(!same)s+=dot(...T,5,gold,'#051a32',1.5)+stroked(T[0]+7,T[1]+22,'T',gold,18,'start');
  const [dx,dy]=[x+(E[0]-x)*.59,y+(E[1]-y)*.59];
  s+=stroked(dx-10,dy+16,'d',sky,19);
  const tx=x+(T[0]-x)*.43,ty=y+(T[1]-y)*.43;
  s+=line(tx,ty,tx+33,ty-32,gold,1.1,'3 3')+stroked(tx+35,ty-37,'F × d',gold,18,'start');
  svg('refCut',w,h,'从卫星 S0 到 P 是 600 km，到 E 为 '+fmt(g.base)+' km，到 T 为 '+fmt(limit)+' km。',s);
  $('refLegend').innerHTML='<span>蓝线 S0E　'+fmt(g.base)+' km</span><span>黄线 S0T　'+fmt(limit)+' km</span><span>绿弧 PT　'+fmt(R*t)+' km</span>';
  txt('arcChange','F 从 1 变到 '+fmt(f)+' 时，地面弧长从约 '+fmt(R*e)+' km 变为 '+fmt(R*t)+' km，增加约 '+pct(t/e-1)+'。')
 }
 function render(){
  const g=sets[scene],f=+$('factor').value,hits=calc(g,f),{limit,counts}=hits;
  const row=g.d[spot],near=g.idx[spot],order=range(7).sort((a,b)=>row[a]-row[b]||a-b);
  const chosen=order.filter(j=>row[j]<=limit),nIn=g.d.reduce((s,r)=>s+(r[focus]<=limit),0);
  const totalMany=g.count-counts[0]-counts[1],pLabel='第 '+(ring(spot)+1)+' 层',key=places().indexOf(spot);
  txt('livePoint','G · '+pLabel+(spot===91?'的 +Y 拐点':spot===0?' · 星下点 P':spot===g.edge?' · 基准点 E':spot===g.far?' · 区域边缘':'')+'　|　'+(chosen.length?stars(chosen)+' 入选':'无候选星'));
  txt('rowinfo','附件第 '+(spot+2)+' 行 · ECEF '+vec(P[spot])+' km');
  $('rownum').max=g.count+1;$('rownum').value=spot+2;
  mark('placePicks',key);mark('checkPicks',key);
  for(const id of ['cutF','barF']){$(id).value=f;tint($(id));txt(id+'Value',fmt(f))}
  txt('facVal',fmt(f));story(g,f,hits,row,near,order,chosen,nIn);
  const j=inspect??near,sv=S[scene][j],v=P[spot].map((p,k)=>p-sv[k]),unit=v.map(q=>q/row[j]);
  mark('rangeStars',j);
  $('rayValues').innerHTML=[['卫星 S'+j+' 的位置 sⱼ',vec(sv)+' km'],['波位 G 的位置 bᵢ',vec(P[spot])+' km'],['G 减去 S'+j+'，得到 vⱼᵢ',vec(v)+' km'],['斜距 dᵢⱼ',fmt(row[j],3)+' km'],['单位方向 uⱼᵢ',vec(unit,5)]].map(([k,v])=>'<div><small>'+k+'</small><strong>'+v+'</strong></div>').join('');
  txt('slantExample',j===near?'S'+j+' 是距离 G 最近的卫星。换一颗星，地面目标保持不动，波束指向随出发位置改变。':'这条链路比最近星 S'+near+' 到 G 的斜距长 '+fmt(row[j]-row[near])+' km。两颗星指向同一波位，各自需要不同的方向。');
  txt('baseRead','在 '+num(g.refcount)+' 个波位中取最大值，d ≈ '+fmt(g.base,3)+' km。');
  cut(g,f,limit);
  txt('thresholdExample','S0 的最远点 E 位于第 '+(ring(g.edge)+1)+' 层。'+(spot===g.edge?'当前 G 恰好选在 E。':'当前 G 到 S0 的斜距为 '+fmt(row[0])+' km，E 到 S0 的斜距为 '+fmt(g.base)+' km。')+'无论你查看哪一个 G，这套星座都用同一个 d。改变星座或卫星位置时，需要重新分区并计算 d。');
  txt('pointTitle','波位 G　·　'+pLabel+'　·　最近星 S'+near);
  txt('localScene',(scene?'稠密 · 45 × 90':'稀疏 · 22 × 45')+'　|　S0 的基准距离 d ≈ '+fmt(g.base)+' km');
  $('thEq').innerHTML='d<sub>th</sub> = F × d = '+fmt(f)+' × '+fmt(g.base,3)+'<br>≈ '+fmt(limit,3)+' km';
  txt('pointReadout',chosen.length?'G 有 '+chosen.length+' 颗候选星，按距离从近到远为 '+stars(chosen)+'。':'离 G 最近的 S'+near+' 也超过门限 '+fmt(row[near]-limit)+' km，本轮没有候选星。');
  const max=Math.max(1.5*g.base,...row)*1.035;
  $('bars').innerHTML=order.map(k=>'<div class="bar"><strong>S'+k+'</strong><div class="track" style="--mark:'+pct(limit/max)+'"><i class="'+(row[k]<=limit?'ok':'')+'" style="width:'+pct(row[k]/max)+'"></i></div><span>'+fmt(row[k])+' km</span><span class="'+(row[k]<=limit?'yes':'')+'">'+(row[k]>limit?'超出':k===near?'最近 · 入选':'入选')+'</span></div>').join('');
  const next=order.find(k=>row[k]>limit),crit=next===undefined?Infinity:row[next]/g.base,reachable=next!==undefined&&crit<=1.50;
  const advance=reachable?Math.min(1.5,Math.ceil(crit*100)/100):1;
  const gain=order.filter(k=>row[k]>limit&&row[k]<=advance*g.base);
  txt('nextReason',next===undefined?'七颗星均通过门限。降低 F，可以观察较远的星依次退出。':'下一颗是 S'+next+'。由 dᵢⱼ ≤ F × d 可知，要让它入选，F 至少要达到 '+fmt(row[next])+' / '+fmt(g.base)+' ≈ '+fmt(crit,4)+'。'+(reachable?'滑块按 0.01 递增。':'这个值超出本页滑块范围。'));
  txt('nextAssociation',reachable?'调到 '+fmt(advance)+'，加入 '+stars(gain):'回到 F = 1');
  $('nextAssociation').disabled=!reachable&&f===1;
  $('nextAssociation').onclick=()=>setSlider('factor',advance);
  const standard=g.d[91];
  txt('fContrast',scene?'稠密星座中，第 7 层示例离 S4 最近。S0 在 F = 1 时也达标。把 F 调到 1.16，等距的 S3、S5 会一起入选。由此可见，F 控制斜距上限，入选数量取决于星位和波位。':'看第 7 层的 +Y 拐点。若误用最近距离 '+fmt(standard[0])+' km 乘 1.25，门限只有 '+fmt(standard[0]*1.25)+' km，会漏掉 '+fmt(standard[4])+' km 外的 S4。华为用 S0 分区的最大斜距 '+fmt(g.base)+' km 乘 1.25，得到 '+fmt(g.base*1.25)+' km，S4 也能入选。');
  txt('gapsExplained','当前星座在 F = 1 时有 '+num(g.count-g.one.counts[0]-g.one.counts[1])+' 个波位可选多颗星，另有 '+num(g.one.counts[0])+' 个没有候选星。例如边缘示例的最近星为 S'+g.idx[g.far]+'，斜距为 '+fmt(g.d[g.far][g.idx[g.far]])+' km，超过了 '+fmt(g.base)+' km。');
  txt('directionExample','固定波位编号 i，收集过门限的卫星编号 j。当前 G '+(chosen.length?'可以选 '+stars(chosen)+'，一共 '+chosen.length+' 颗。':'没有候选星，集合为空。'));
  txt('satRead','固定卫星编号 j，收集过门限的波位编号 i。S'+focus+' 初分到 '+num(g.first[focus])+' 个波位，现在有 '+num(nIn)+' 个候选波位，'+(row[focus]<=limit?'其中包括 G。':'其中不含 G。'));
  txt('showOne','看 S'+focus+' 的范围或换一颗星 ↑');
  txt('statTitle',(scene?'稠密 · 20 层':'稀疏 · 40 层')+'　F = '+fmt(f));
  txt('nTotal',num(g.count));txt('nocand',num(counts[0]));txt('overlap',pct(totalMany/g.count));
  $('mapLegend').innerHTML=legend(colors,counts.map((n,i)=>['无','1 星','2 星','3 星','≥ 4 星'][i]+' · '+num(n)));
  txt('statNote','多星可选占比 = 至少有两颗候选星的波位数 / 所有波位数 = '+num(totalMany)+' / '+num(g.count)+' ≈ '+pct(totalMany/g.count)+'。每个地面波位只计一次。')
 }
 return {render};
}
