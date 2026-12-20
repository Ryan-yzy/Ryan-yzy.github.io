'use strict';
function radioLesson(){
 const seq=range(7),buttons=id=>[...$(id).children],fmt=(n,k=2)=>n.toFixed(k);
 const mark=(id,i)=>buttons(id).forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)));
 const on=(id,fn)=>buttons(id).forEach((b,n)=>b.onclick=()=>fn(n));
 let K=32,satFocus=0;
 const current=()=>sets[scene],factor=()=>+$('factor').value;
 function mapped(g){
  const lists=seq.map(()=>[]),limit=factor()*g.base;
  g.d.forEach((r,i)=>{for(const j of seq)if(r[j]<=limit)lists[j].push(i)});
  return lists
 }
 function cap(v){K=v?32:16;draw()}
 on('rfK',cap);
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
  $('rfDuty').innerHTML='瞬时点亮比例 = '+K+' / '+num(M[j])+' ≈ '+pct(K/M[j])+'<br>每个波位至少访问一次，最快需要<br>⌈'+num(M[j])+' / '+K+'⌉ = '+Math.ceil(M[j]/K)+' 轮';
 }
 return {hop}
}
