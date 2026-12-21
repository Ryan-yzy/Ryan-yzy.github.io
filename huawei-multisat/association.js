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
 let stage=0,focus=0,coordinates=[];
 for(const g of sets){
  g.edge=g.d.findIndex((r,i)=>g.idx[i]===0&&r[0]===g.base);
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
 bind('footStars',j=>{focus=j;drawMap()});
 const places=()=>[91,0,sets[scene].edge,sets[scene].far];
 bind('placePicks',k=>chooseSpot(places()[k]));
 $('unitF').onclick=()=>setSlider('factor',1);
 $('resetF').onclick=()=>setSlider('factor',1.25);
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
   ['同一个 G，连向七颗星','先只看一个波位','从地面中心 G 连到每颗卫星，直线长度就是斜距。金色实线最短，表示 G 离 '+which+' 最近。','最近的两颗星',order.slice(0,2).map(j=>'S'+j+'　'+fmt(row[j])+' km').join('<br>'),'这七条线表示待比较的距离。真正发射时，波束从卫星指向地面。'],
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
  txt('mapHint',stage===0?'上下两层分开展示，距离按三维坐标计算。可用下方按钮换一个 G。':(stage===2?'虚线连接星下点 P 和 E，两点间的地表距离与卫星到 E 的斜距不同。':'S0 等标记对应星下点，金色圆环标出 G。')+'点按地图可更换 G。');
  $('mapViz').style.cursor=stage?'crosshair':'default';
  if(stage===0)links(g,nearest,order[1]);else footprint(g,hits);
 }
 function render(){
  const g=sets[scene],f=+$('factor').value,hits=calc(g,f),{limit,counts}=hits;
  const row=g.d[spot],near=g.idx[spot],order=range(7).sort((a,b)=>row[a]-row[b]||a-b);
  const chosen=order.filter(j=>row[j]<=limit),nIn=g.d.reduce((s,r)=>s+(r[focus]<=limit),0);
  const pLabel='第 '+(ring(spot)+1)+' 层',key=places().indexOf(spot);
  txt('livePoint','G · '+pLabel+(spot===91?'的 +Y 拐点':spot===0?' · 星下点 P':spot===g.edge?' · 基准点 E':spot===g.far?' · 区域边缘':'')+'　|　'+(chosen.length?stars(chosen)+' 入选':'无候选星'));
  txt('rowinfo','附件第 '+(spot+2)+' 行 · ECEF '+vec(P[spot])+' km');
  mark('placePicks',key);$('saveMap').hidden=stage!==4;
  txt('facVal',fmt(f));story(g,f,hits,row,near,order,chosen,nIn);
 }
 return {render};
}
