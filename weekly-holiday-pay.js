(()=>{'use strict';
function calc(wage,hours,days,attended,fullWeek){
  if(!Number.isFinite(wage)||wage<=0||wage>1e8)throw Error('시급은 0원 초과 1억원 이하로 입력하세요.');
  if(!Number.isFinite(hours)||hours<0||hours>40)throw Error('주 소정근로시간은 0~40시간으로 입력하세요.');
  if(![5,6].includes(days)||typeof attended!=='boolean'||typeof fullWeek!=='boolean')throw Error('근무 조건을 확인하세요.');
  const eligible=hours>=15&&attended&&fullWeek;
  const paidHours=eligible?hours/days:0, base=wage*hours, holiday=wage*paidHours;
  return {eligible,paidHours,base:Math.round(base),holiday:Math.round(holiday),total:Math.round(base+holiday)};
}
if(typeof module!=='undefined'&&module.exports){module.exports={calc};return;}
const fmt=(n,d=0)=>n.toLocaleString('ko-KR',{maximumFractionDigits:d});
const parse=s=>{s=s.trim().replace(/,/g,'');if(!/^\d+(?:\.\d+)?$/.test(s))throw Error('숫자를 정확히 입력하세요.');return Number(s);};
for(const root of document.querySelectorAll('.sw-calculator[data-sw-tool="weekly-holiday-pay"]')){
  if(root.dataset.ready)continue;
  root.dataset.ready='1';
  const q=s=>root.querySelector(s), fields=[...root.querySelectorAll('input,select')], outputs=[...root.querySelectorAll('output')], err=q('.sw-error'),status=q('.sw-status'),copy=q('.sw-copy'),defaults=fields.map(f=>f.value);
  let result='';
  function run(){
    try{
      const wage=parse(q('[name=wage]').value),hours=parse(q('[name=hours]').value),days=Number(q('[name=days]').value);
      const a=q('[name=attendance]').value,b=q('[name=fullweek]').value;
      if(!['yes','no'].includes(a)||!['yes','no'].includes(b))throw Error('지급 조건을 선택하세요.');
      const r=calc(wage,hours,days,a==='yes',b==='yes');
      const values=[fmt(r.holiday)+'원',fmt(r.paidHours,3)+'시간',fmt(r.base)+'원',fmt(r.total)+'원'];
      outputs.forEach((o,i)=>o.textContent=values[i]);
      err.hidden=true;
      status.textContent=r.eligible?'기본 지급 요건 충족 가정의 세전 예상액입니다.':(hours<15?'주 평균 소정근로시간이 15시간 미만입니다.':a==='no'?'소정근로일 개근 요건 미충족으로 계산했습니다.':'1주 근로관계 존속 요건 미충족으로 계산했습니다.');
      result=values.map((v,i)=>['예상 주휴수당','유급 주휴시간','약정 기준 기본 주급','약정 기준 합계'][i]+': '+v).join('\n');
      copy.disabled=false;
    }catch(e){err.textContent=e.message;err.hidden=false;status.textContent='입력값을 확인하세요.';outputs.forEach(o=>o.textContent='—');copy.disabled=true;result='';}
  }
  for(const f of fields){
    f.addEventListener('input',()=>{
      if(f.name==='wage'){
        const old=f.value,pos=f.selectionStart,tail=old.slice(pos).replace(/,/g,'').length,s=old.replace(/,/g,'');
        if(/^\d*(?:\.\d*)?$/.test(s)){
          const p=s.split('.');p[0]=p[0].replace(/\B(?=(\d{3})+(?!\d))/g,',');f.value=p.join('.');
          let i=f.value.length,k=tail;while(i>0&&k>0){if(f.value[--i]!==',')k--;}f.setSelectionRange(i,i);
        }
      }
      run();
    });
    f.addEventListener('change',run);
  }
  q('.sw-calculate').addEventListener('click',run);
  q('.sw-reset').addEventListener('click',()=>{fields.forEach((f,i)=>f.value=defaults[i]);run();});
  copy.addEventListener('click',async()=>{if(!result)return;try{await navigator.clipboard.writeText(result);status.textContent='복사했습니다.';}catch{status.textContent='복사할 수 없습니다. 결과를 직접 선택해 복사하세요.';}});
  run();
}
})();
