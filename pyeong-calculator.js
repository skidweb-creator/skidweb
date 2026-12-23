(()=>{'use strict';
const RATIO=121/400;
function calc(area,unit){
 if(!Number.isFinite(area)||area<0||area>1e12)throw Error('면적은 0 이상 1조 이하로 입력하세요.');
 if(unit!=='m2'&&unit!=='pyeong')throw Error('변환 방향을 선택하세요.');
 return unit==='m2'?{m2:area,pyeong:area*RATIO}:{m2:area/RATIO,pyeong:area};
}
function parse(s){s=s.trim().replace(/,/g,'');if(!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(s))throw Error('면적을 숫자로 입력하세요.');return Number(s);}
if(typeof module!=='undefined'&&module.exports){module.exports={calc,parse};return;}
for(const root of document.querySelectorAll('.sw-calculator[data-sw-tool="pyeong-calculator"]')){
 if(root.dataset.ready)continue;
 root.dataset.ready='1';
 const q=s=>root.querySelector(s),area=q('[name=area]'),unit=q('[name=unit]'),precision=q('[name=precision]'),label=q('#pc-area-label'),error=q('.sw-error'),status=q('.sw-status'),copy=q('.sw-copy'),outputs=[...root.querySelectorAll('output')];
 let result='';
 function run(){
  label.textContent=unit.value==='m2'?'면적 (㎡)':'면적 (평)';
  try{
   const n=Number(precision.value);if(![2,3,4].includes(n))throw Error('소수점 자릿수를 선택하세요.');
   const r=calc(parse(area.value),unit.value),f=v=>v.toLocaleString('ko-KR',{minimumFractionDigits:n,maximumFractionDigits:n});
   const a=f(r.m2)+'㎡',b=f(r.pyeong)+'평';
   outputs[0].textContent=unit.value==='m2'?b:a;
   outputs[1].textContent=a;outputs[2].textContent=b;
   error.hidden=true;area.removeAttribute('aria-invalid');copy.disabled=false;result=a+' = '+b;
   status.textContent='변환이 완료되었습니다. 표시값은 선택한 소수점 자릿수로 반올림했습니다.';
  }catch(e){outputs.forEach(o=>o.textContent='—');error.textContent=e.message;error.hidden=false;area.setAttribute('aria-invalid','true');status.textContent='입력값을 확인하세요.';copy.disabled=true;result='';}
 }
 area.addEventListener('input',()=>{
  const old=area.value,pos=area.selectionStart,tail=old.slice(pos).replace(/,/g,'').length,s=old.replace(/,/g,'');
  if(/^\d*(?:\.\d*)?$/.test(s)){
   const p=s.split('.');p[0]=p[0].replace(/\B(?=(\d{3})+(?!\d))/g,',');area.value=p.join('.');
   let i=area.value.length,k=tail;while(i>0&&k>0){if(area.value[--i]!==',')k--;}area.setSelectionRange(i,i);
  }
  run();
 });
 area.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();run();}});
 for(const el of [unit,precision])el.addEventListener('change',run);
 q('.sw-calculate').addEventListener('click',run);
 q('.sw-reset').addEventListener('click',()=>{area.value='84';unit.value='m2';precision.value='2';run();});
 copy.addEventListener('click',async()=>{if(!result)return;try{await navigator.clipboard.writeText(result);status.textContent='계산 결과를 복사했습니다.';}catch{status.textContent='복사 권한이 없어 결과를 직접 선택해 복사하세요.';}});
 run();
}
})();
