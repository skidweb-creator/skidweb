(() => {
  'use strict';
  const fmt=new Intl.NumberFormat('ko-KR'),MAX=999999999999n;
  const won=n=>fmt.format(n)+'원';
  function money(s){s=s.trim();if(!/^(?:\d{1,12}|\d{1,3}(?:,\d{3}){1,3})$/.test(s))return null;const n=BigInt(s.replace(/,/g,''));return n<=MAX?n:null;}
  // Estimate a single payment, truncating each tax to 10 won.
  function taxes(gross,rate){
    const income=(gross*rate/1000n)*10n;
    const local=(income/100n)*10n;
    return {gross,income,local,total:income+local,net:gross-income-local};
  }
  // Net values can repeat around 10-won tax steps. Return the greatest gross
  // amount yielding the selected net under this rounding model.
  function reverse(net,rate){
    const theoretical=net*1000n/(1000n-11n*rate);
    for(let i=0n;i<=32n&&theoretical>=i;i++){
      const r=taxes(theoretical-i,rate);
      if(r.net===net)return r;
    }
    return null;
  }
  function init(root){
    if(root.dataset.swInitialized==='true')return;
    const $=s=>root.querySelector(s);
    const mode=$('[data-sw-mode]'),rate=$('[data-sw-rate]'),amount=$('[data-sw-amount]'),label=$('[data-sw-amount-label]');
    const calc=$('[data-sw-calc]'),reset=$('[data-sw-reset]'),status=$('.sw-status'),results=$('.sw-results');
    const mainLabel=$('[data-sw-main-label]'),otherLabel=$('[data-sw-other-label]');
    const out=Object.fromEntries(['main','other','income','local','total'].map(k=>[k,$('[data-sw-out-'+k+']')]));
    if(![mode,rate,amount,label,calc,reset,status,results,mainLabel,otherLabel,...Object.values(out)].every(Boolean))return;
    root.dataset.swInitialized='true';
    function clear(){results.hidden=true;status.classList.remove('sw-error');amount.removeAttribute('aria-invalid');status.textContent='적용 세율과 금액을 입력한 뒤 계산하기를 누르세요.';}
    function fail(msg){status.classList.add('sw-error');status.textContent=msg;amount.setAttribute('aria-invalid','true');amount.focus();}
    function update(){const gross=mode.value==='gross';label.textContent=gross?'세전 지급액':'목표 실수령액';mainLabel.textContent=gross?'예상 실수령액':'예상 세전 지급액';otherLabel.textContent=gross?'세전 지급액':'목표 실수령액';clear();}
    function calculate(){
      clear();const n=money(amount.value);
      if(n===null)return fail('금액은 0~999,999,999,999원 사이의 정수로 입력하세요.');
      const r=rate.value==='3.3'?3n:rate.value==='2.2'?2n:null;
      if(r===null)return fail('원천징수 세율을 선택하세요.');
      const direct=mode.value==='gross',t=direct?taxes(n,r):reverse(n,r);
      if(!t)return fail('입력 금액으로 역산할 수 없습니다.');
      out.main.textContent=won(direct?t.net:t.gross);out.other.textContent=won(direct?t.gross:t.net);
      out.income.textContent=won(t.income);out.local.textContent=won(t.local);out.total.textContent=won(t.total);
      results.hidden=false;
      status.textContent=direct?'계산 완료 · 선택한 세율의 예상 원천징수액입니다.':'계산 완료 · 선택한 절사 방식에 따른 역산 금액입니다.';
    }
    amount.addEventListener('input',()=>{const s=amount.value.replace(/,/g,'');if(/^\d{1,12}$/.test(s))amount.value=fmt.format(BigInt(s));clear();});
    mode.addEventListener('change',update);rate.addEventListener('change',clear);
    calc.addEventListener('click',calculate);
    reset.addEventListener('click',()=>{mode.value='gross';rate.value='2.2';amount.value='1,000,000';update();});
    root.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();calculate();}});
    update();
  }
  function start(){document.querySelectorAll('.sw-calculator[data-sw-tool="withholding-tax-calculator"]').forEach(init);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
