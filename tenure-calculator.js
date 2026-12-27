(() => {
  'use strict';
  const DAY = 86400000;
  const fmt = new Intl.NumberFormat('ko-KR');
  function parseDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
    const [y,m,d] = value.split('-').map(Number);
    if (y < 1900 || y > 9998) return null;
    const t = Date.UTC(y,m-1,d);
    const x = new Date(t);
    return x.getUTCFullYear()===y && x.getUTCMonth()===m-1 && x.getUTCDate()===d ? t : null;
  }
  function today() {
    const parts = new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
    const get = type => parts.find(p=>p.type===type).value;
    return get('year')+'-'+get('month')+'-'+get('day');
  }
  // Anchor to the starting day of month, clamping only when that month's day is absent.
  function addMonths(start, months) {
    const d = new Date(start);
    const y = d.getUTCFullYear();
    const m = d.getUTCMonth()+months;
    const last = new Date(Date.UTC(y,m+1,0)).getUTCDate();
    return Date.UTC(y,m,Math.min(d.getUTCDate(),last));
  }
  function duration(start, end, inclusive) {
    const target = end+(inclusive?DAY:0);
    const a = new Date(start), b = new Date(target);
    let months = (b.getUTCFullYear()-a.getUTCFullYear())*12+b.getUTCMonth()-a.getUTCMonth();
    if (addMonths(start,months)>target) months--;
    const days = Math.round((target-addMonths(start,months))/DAY);
    const total = Math.round((target-start)/DAY);
    return {years:Math.floor(months/12),months:months%12,days,total,completeMonths:months,weeks:Math.floor(total/7),weekDays:total%7};
  }
  function init(root) {
    if (root.dataset.swInitialized==='true') return;
    const $=s=>root.querySelector(s);
    const start=$('[data-sw-start]'), end=$('[data-sw-end]'), method=$('[data-sw-method]');
    const now=$('[data-sw-today]'), calc=$('[data-sw-calc]'), reset=$('[data-sw-reset]');
    const status=$('.sw-status'), results=$('.sw-results');
    const out=Object.fromEntries(['period','days','months','weeks'].map(k=>[k,$('[data-sw-out-'+k+']')]));
    if (![start,end,method,now,calc,reset,status,results,...Object.values(out)].every(Boolean)) return;
    root.dataset.swInitialized='true';
    function clear() {
      results.hidden=true;
      status.classList.remove('sw-error');
      [start,end].forEach(el=>el.removeAttribute('aria-invalid'));
      status.textContent='입사일과 기준일을 입력한 뒤 계산하기를 누르세요.';
    }
    function fail(el,msg) {
      status.classList.add('sw-error');status.textContent=msg;el.setAttribute('aria-invalid','true');el.focus();
    }
    function calculate() {
      clear();
      const a=parseDate(start.value), b=parseDate(end.value);
      if (a===null) return fail(start,'입사일을 1900~9998년 사이의 유효한 날짜로 입력하세요.');
      if (b===null) return fail(end,'기준일을 1900~9998년 사이의 유효한 날짜로 입력하세요.');
      if (b<a) return fail(end,'기준일은 입사일보다 빠를 수 없습니다.');
      const d=duration(a,b,method.value==='inclusive');
      out.period.textContent=fmt.format(d.years)+'년 '+d.months+'개월 '+d.days+'일';
      out.days.textContent=fmt.format(d.total)+'일';
      out.months.textContent=fmt.format(d.completeMonths)+'개월';
      out.weeks.textContent=fmt.format(d.weeks)+'주 '+d.weekDays+'일';
      results.hidden=false;status.textContent='계산 완료 · 달력 기준 참고용 결과입니다.';
    }
    [start,end,method].forEach(el=>el.addEventListener('input',clear));
    method.addEventListener('change',clear);
    now.addEventListener('click',()=>{end.value=today();clear();});
    calc.addEventListener('click',calculate);
    reset.addEventListener('click',()=>{start.value='';end.value=today();method.value='elapsed';clear();});
    root.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();calculate();}});
    if (!end.value) end.value=today();
    clear();
  }
  function startAll(){document.querySelectorAll('.sw-calculator[data-sw-tool="tenure-calculator"]').forEach(init);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',startAll,{once:true});else startAll();
})();
