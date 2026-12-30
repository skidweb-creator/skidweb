(() => {
  'use strict';
  const fmt=new Intl.NumberFormat('ko-KR');
  const won=n=>fmt.format(n)+'원';
  const round=(n,d)=>(n*2n+d)/(d*2n);
  function integer(raw,max){
    const s=raw.trim().replace(/,/g,'');
    if(!/^\d{1,12}$/.test(s))return null;
    const n=Number(s);
    return n<=max?n:null;
  }
  function hundredths(raw){
    const s=raw.trim();
    if(!/^\d{1,3}(?:\.\d{1,2})?$/.test(s))return null;
    const [w,f='']=s.split('.');
    return Number(w)*100+Number(f.padEnd(2,'0'));
  }
  function init(root){
    if(root.dataset.swInitialized==='true')return;
    const $=s=>root.querySelector(s);
    const mode=$('[data-sw-mode]'), hourly=$('[data-sw-hourly]'), salary=$('[data-sw-salary]'), standard=$('[data-sw-standard]');
    const hgroup=$('[data-sw-hourly-group]'), mgroup=$('[data-sw-monthly-group]');
    const oh=$('[data-sw-holiday-hours]'), om=$('[data-sw-holiday-minutes]'), nh=$('[data-sw-night-hours]'), nm=$('[data-sw-night-minutes]');
    const calc=$('[data-sw-calc]'), reset=$('[data-sw-reset]'), status=$('.sw-status'), results=$('.sw-results');
    const out=Object.fromEntries(['total','rate','base','within','over','night'].map(k=>[k,$('[data-sw-out-'+k+']')]));
    if(![mode,hourly,salary,standard,hgroup,mgroup,oh,om,nh,nm,calc,reset,status,results,...Object.values(out)].every(Boolean))return;
    root.dataset.swInitialized='true';
    const fields=[hourly,salary,standard,oh,om,nh,nm];
    function clear(){
      results.hidden=true;status.classList.remove('sw-error');
      fields.forEach(e=>e.removeAttribute('aria-invalid'));
      status.textContent='통상임금과 근로시간을 입력한 뒤 계산하기를 누르세요.';
    }
    function fail(el,msg){
      status.classList.add('sw-error');status.textContent=msg;el.setAttribute('aria-invalid','true');el.focus();
    }
    function updateMode(){
      const direct=mode.value==='hourly';
      hgroup.hidden=!direct;mgroup.hidden=direct;hourly.disabled=!direct;salary.disabled=standard.disabled=direct;clear();
    }
    function duration(h,m,label){
      const a=integer(h.value,24), b=integer(m.value,59);
      if(a===null){fail(h,label+' 시간은 0~24 사이의 정수로 입력하세요.');return null;}
      if(b===null){fail(m,label+' 분은 0~59 사이의 정수로 입력하세요.');return null;}
      if(a===24&&b>0){fail(m,label+'은 최대 24시간까지 입력할 수 있습니다.');return null;}
      return BigInt(a*60+b);
    }
    function calculate(){
      clear();
      let p,q;
      if(mode.value==='hourly'){
        const n=integer(hourly.value,999999999);
        if(n===null||n===0)return fail(hourly,'통상시급을 1~999,999,999원 사이의 정수로 입력하세요.');
        p=BigInt(n);q=1n;
      }else{
        const n=integer(salary.value,999999999);
        if(n===null||n===0)return fail(salary,'월 통상임금을 1~999,999,999원 사이의 정수로 입력하세요.');
        const hrs=hundredths(standard.value);
        if(hrs===null||hrs<100||hrs>74400)return fail(standard,'월 통상임금 산정 기준시간은 1~744시간(소수점 둘째 자리까지)으로 입력하세요.');
        p=BigInt(n)*100n;q=BigInt(hrs);
      }
      const e=duration(oh,om,'휴일근로');
      if(e===null)return;
      const n=duration(nh,nm,'중복 야간근로');
      if(n===null)return;
      if(n>e)return fail(nh,'야간 중복시간은 전체 휴일근로시간을 초과할 수 없습니다.');
      if(n>480n)return fail(nh,'휴일 하루 기준 야간 중복시간은 최대 8시간입니다.');
      const within=e>480n?480n:e;
      const over=e-within;
      const denom=q*120n;
      const rateHund=round(p*100n,q);
      out.rate.textContent=fmt.format(rateHund/100n)+(rateHund%100n?'.'+String(rateHund%100n).padStart(2,'0'):'')+'원';
      out.total.textContent=won(round(p*(2n*e+within+2n*over+n),denom));
      out.base.textContent=won(round(p*2n*e,denom));
      out.within.textContent=won(round(p*within,denom));
      out.over.textContent=won(round(p*2n*over,denom));
      out.night.textContent=won(round(p*n,denom));
      results.hidden=false;status.textContent='계산 완료 · 세전 예상 금액(법정 최저 가산율)입니다.';
    }
    [hourly,salary].forEach(el=>el.addEventListener('input',()=>{
      const raw=el.value.replace(/,/g,'');
      if(/^\d{1,9}$/.test(raw))el.value=fmt.format(Number(raw));
      clear();
    }));
    [standard,oh,om,nh,nm].forEach(el=>el.addEventListener('input',clear));
    mode.addEventListener('change',updateMode);calc.addEventListener('click',calculate);
    reset.addEventListener('click',()=>{
      mode.value='hourly';hourly.value='12,000';salary.value='2,508,000';standard.value='209';oh.value='10';om.value='0';nh.value='2';nm.value='0';updateMode();
    });
    root.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();calculate();}});
    updateMode();
  }
  function start(){document.querySelectorAll('.sw-calculator[data-sw-tool="holiday-work-pay-calculator"]').forEach(init);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
