(() => {
  'use strict';
  const format = new Intl.NumberFormat('ko-KR');
  const won = value => format.format(value) + '원';
  function parseRate(value) {
    const raw = value.trim();
    if (!/^\d{1,3}(?:\.\d{1,2})?$/.test(raw)) return null;
    const [whole, decimal = ''] = raw.split('.');
    return Number(whole) * 100 + Number(decimal.padEnd(2, '0'));
  }
  function init(root) {
    if (root.dataset.swInitialized === 'true') return;
    const $ = selector => root.querySelector(selector);
    const price = $('[data-sw-price]'), rate = $('[data-sw-rate]');
    const calc = $('[data-sw-calc]'), reset = $('[data-sw-reset]');
    const status = $('.sw-status'), results = $('.sw-results');
    const original = $('[data-sw-original]'), saved = $('[data-sw-saved]');
    const paid = $('[data-sw-paid]'), remaining = $('[data-sw-remaining]');
    if (![price,rate,calc,reset,status,results,original,saved,paid,remaining].every(Boolean)) return;
    root.dataset.swInitialized = 'true';
    function clear() {
      results.hidden = true;
      status.classList.remove('sw-error');
      [price,rate].forEach(el => el.removeAttribute('aria-invalid'));
      status.textContent = '할인 후 가격과 할인율을 입력하고 계산하기를 누르세요.';
    }
    function fail(el, message) {
      results.hidden = true;
      status.classList.add('sw-error');
      status.textContent = message;
      el.setAttribute('aria-invalid','true');
      el.focus();
    }
    function calculate() {
      clear();
      const raw = price.value.trim().replace(/,/g,'');
      if (!/^\d{1,12}$/.test(raw)) {
        return fail(price,'할인 후 가격을 0원 이상 999,999,999,999원 이하의 정수로 입력하세요.');
      }
      const basis = parseRate(rate.value);
      if (basis === null || basis > 10000) {
        return fail(rate,'할인율은 0~100% 범위에서 소수점 둘째 자리까지 입력하세요.');
      }
      if (basis === 10000) {
        return fail(rate,'100% 할인은 할인 후 가격으로 원래 가격을 역산할 수 없습니다.');
      }
      const finalPrice = BigInt(raw);
      const denominator = BigInt(10000 - basis);
      const numerator = finalPrice * 10000n;
      // 반올림은 정수 분수의 마지막 단계에서 한 번만 수행한다.
      const amount = (numerator * 2n + denominator) / (denominator * 2n);
      original.textContent = won(amount);
      saved.textContent = won(amount - finalPrice);
      paid.textContent = won(finalPrice);
      remaining.textContent = ((10000-basis)/100).toLocaleString('ko-KR',{maximumFractionDigits:2}) + '%';
      results.hidden = false;
      status.textContent = '계산 완료 · 원 단위 반올림 결과입니다.';
    }
    price.addEventListener('input', () => {
      const raw = price.value.replace(/,/g,'');
      if (/^\d{1,12}$/.test(raw)) price.value = format.format(BigInt(raw));
      clear();
    });
    rate.addEventListener('input',clear);
    calc.addEventListener('click',calculate);
    reset.addEventListener('click',() => {
      price.value = '70,000';
      rate.value = '30';
      clear();
    });
    root.addEventListener('keydown', event => {
      if (event.key === 'Enter' && event.target.tagName === 'INPUT') {
        event.preventDefault();
        calculate();
      }
    });
    clear();
  }
  function start() {
    document.querySelectorAll('.sw-calculator[data-sw-tool="original-price-calculator"]').forEach(init);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',start,{once:true});
  else start();
})();
