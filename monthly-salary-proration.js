(() => {
  'use strict';
  const format = new Intl.NumberFormat('ko-KR');
  const currency = n => format.format(n) + '원';
  const validDate = value => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
    const [y,m,d] = value.split('-').map(Number);
    if (y < 1900 || y > 9999 || m < 1 || m > 12) return null;
    const max = new Date(Date.UTC(y,m,0)).getUTCDate();
    return d >= 1 && d <= max ? {y,m,d,max} : null;
  };
  function init(root) {
    if (root.dataset.swInitialized === 'true') return;
    const $ = selector => root.querySelector(selector);
    const salary = $('[data-sw-salary]'), method = $('[data-sw-method]');
    const start = $('[data-sw-start]'), end = $('[data-sw-end]');
    const total = $('[data-sw-total]'), paid = $('[data-sw-paid]');
    const dates = $('[data-sw-dates]'), manual = $('[data-sw-manual]');
    const status = $('.sw-status'), results = $('.sw-results');
    const calc = $('[data-sw-calc]'), reset = $('[data-sw-reset]');
    if (![salary,method,start,end,total,paid,dates,manual,status,results,calc,reset].every(Boolean)) return;
    root.dataset.swInitialized = 'true';
    const fields = [salary,method,start,end,total,paid];
    const clear = () => {
      results.hidden = true;
      fields.forEach(el => el.removeAttribute('aria-invalid'));
      status.classList.remove('sw-error');
      status.textContent = '입력값을 확인한 뒤 계산하기를 눌러주세요.';
    };
    const fail = (el,message) => {
      results.hidden = true;
      status.classList.add('sw-error');
      status.textContent = message;
      el.setAttribute('aria-invalid','true');
      el.focus();
    };
    const updateMode = () => {
      const isCalendar = method.value === 'calendar';
      dates.hidden = !isCalendar;
      manual.hidden = isCalendar;
      [start,end].forEach(el => el.disabled = !isCalendar);
      [total,paid].forEach(el => el.disabled = isCalendar);
      clear();
    };
    function calculate() {
      clear();
      const raw = salary.value.replace(/,/g,'').trim();
      const amount = Number(raw);
      if (!/^\d+$/.test(raw) || !Number.isSafeInteger(amount) || amount <= 0 || amount > 999999999999) {
        return fail(salary,'월급은 1원 이상 999,999,999,999원 이하의 정수로 입력하세요.');
      }
      let denominator, numerator;
      if (method.value === 'calendar') {
        const a = validDate(start.value), b = validDate(end.value);
        if (!a) return fail(start,'올바른 시작일을 입력하세요.');
        if (!b) return fail(end,'올바른 종료일을 입력하세요.');
        if (a.y !== b.y || a.m !== b.m) return fail(end,'한 달씩 계산해야 합니다. 시작일과 종료일을 같은 달로 입력하세요.');
        if (b.d < a.d) return fail(end,'종료일은 시작일과 같거나 이후여야 합니다.');
        denominator = a.max;
        numerator = b.d - a.d + 1;
      } else {
        denominator = Number(total.value);
        numerator = Number(paid.value);
        if (!/^\d+$/.test(total.value) || !Number.isInteger(denominator) || denominator < 1 || denominator > 31) return fail(total,'월 전체 산정일수는 1~31일로 입력하세요.');
        if (!/^\d+$/.test(paid.value) || !Number.isInteger(numerator) || numerator < 0 || numerator > denominator) return fail(paid,'인정일수는 0일부터 월 전체 산정일수 이하로 입력하세요.');
      }
      const result = Math.round(amount * numerator / denominator);
      $('[data-sw-result]').textContent = currency(result);
      $('[data-sw-daily]').textContent = currency(Math.round(amount / denominator));
      $('[data-sw-days]').textContent = numerator + '일 / ' + denominator + '일';
      $('[data-sw-ratio]').textContent = (numerator / denominator * 100).toFixed(2) + '%';
      $('[data-sw-difference]').textContent = currency(amount - result);
      results.hidden = false;
      status.textContent = '계산 완료 · 세전 예상 금액입니다.';
    }
    salary.addEventListener('input', () => {
      const raw = salary.value.replace(/,/g,'');
      if (/^\d{1,12}$/.test(raw)) salary.value = format.format(Number(raw));
      clear();
    });
    method.addEventListener('change',updateMode);
    [start,end,total,paid].forEach(el => el.addEventListener('input',clear));
    calc.addEventListener('click',calculate);
    reset.addEventListener('click',() => {
      salary.value = '3,000,000';
      method.value = 'calendar';
      start.value = start.defaultValue;
      end.value = end.defaultValue;
      total.value = '22';
      paid.value = '11';
      updateMode();
    });
    root.addEventListener('keydown',e => {
      if (e.key === 'Enter' && e.target.tagName === 'INPUT') {
        e.preventDefault();
        calculate();
      }
    });
    updateMode();
  }
  function start() {
    document.querySelectorAll('.sw-calculator[data-sw-tool="monthly-salary-proration"]').forEach(init);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',start,{once:true});
  else start();
})();
