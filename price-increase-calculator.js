(() => {
  'use strict';
  const fmt = new Intl.NumberFormat('ko-KR');
  const SCALE=10000n, PERCENT=100n*SCALE, MAX=999999999999n;
  function round(n,d){return n<0n?-round(-n,d):(2n*n+d)/(2n*d);}
  function amount(s){
    s=s.trim();
    if(!/^(?:\d{1,12}|\d{1,3}(?:,\d{3}){1,3})$/.test(s))return null;
    const n=BigInt(s.replace(/,/g,''));
    return n<=MAX?n:null;
  }
  function rate(s){
    s=s.trim();
    if(!/^[+-]?\d{1,7}(?:\.\d{1,4})?$/.test(s))return null;
    const neg=s[0]==='-';
    const [w,f='']=s.replace(/^[+-]/,'').split('.');
    const n=(BigInt(w)*SCALE+BigInt(f.padEnd(4,'0')))*(neg?-1n:1n);
    return n>=-PERCENT&&n<=1000000n*SCALE?n:null;
  }
  function signed(n){return (n>0n?'+':n<0n?'-':'')+fmt.format(n<0n?-n:n);}
  function percent(n){
    const a=n<0n?-n:n;
    const f=String(a%SCALE).padStart(4,'0').replace(/0+$/,'');
    return (n>0n?'+':n<0n?'-':'')+fmt.format(a/SCALE)+(f?'.'+f:'')+'%';
  }
  function init(root){
    if(root.dataset.swInitialized==='true')return;
    const $=s=>root.querySelector(s);
    const mode=$('[data-sw-mode]'), old=$('[data-sw-old]'), next=$('[data-sw-new]'), target=$('[data-sw-rate]');
    const newgroup=$('[data-sw-new-group]'),rategroup=$('[data-sw-rate-group]');
    const calc=$('[data-sw-calc]'),reset=$('[data-sw-reset]'),status=$('.sw-status'),results=$('.sw-results');
    const out=Object.fromEntries(['rate','change','new','old'].map(k=>[k,$('[data-sw-out-'+k+']')]));
    if(![mode,old,next,target,newgroup,rategroup,calc,reset,status,results,...Object.values(out)].every(Boolean))return;
    root.dataset.swInitialized='true';
    function clear(){results.hidden=true;status.classList.remove('sw-error');[old,next,target].forEach(e=>e.removeAttribute('aria-invalid'));status.textContent='가격 또는 목표 인상률을 입력한 뒤 계산하기를 누르세요.';}
    function fail(el,msg){status.classList.add('sw-error');status.textContent=msg;el.setAttribute('aria-invalid','true');el.focus();}
    function update(){const direct=mode.value==='rate';newgroup.hidden=!direct;rategroup.hidden=direct;next.disabled=!direct;target.disabled=direct;clear();}
    function calculate(){
      clear();
      const original=amount(old.value);
      if(original===null||original===0n)return fail(old,'기존 가격은 1~999,999,999,999원 사이의 정수로 입력하세요.');
      let changed;
      if(mode.value==='rate'){
        changed=amount(next.value);
        if(changed===null)return fail(next,'변경 가격은 0~999,999,999,999원 사이의 정수로 입력하세요.');
      } else {
        const r=rate(target.value);
        if(r===null)return fail(target,'목표 인상률은 -100~1,000,000% 사이에서 소수점 넷째 자리까지 입력하세요.');
        changed=round(original*(PERCENT+r),PERCENT);
      }
      const delta=changed-original;
      const actual=round(delta*PERCENT,original);
      out.rate.textContent=percent(actual);out.change.textContent=signed(delta)+'원';
      out.new.textContent=fmt.format(changed)+'원';out.old.textContent=fmt.format(original)+'원';
      results.hidden=false;status.textContent=delta>0n?'계산 완료 · 가격 인상':delta<0n?'계산 완료 · 가격 인하':'계산 완료 · 가격 변동 없음';
    }
    [old,next].forEach(e=>e.addEventListener('input',()=>{
      const s=e.value.replace(/,/g,'');if(/^\d{1,12}$/.test(s))e.value=fmt.format(BigInt(s));clear();
    }));
    target.addEventListener('input',clear);mode.addEventListener('change',update);
    calc.addEventListener('click',calculate);
    reset.addEventListener('click',()=>{mode.value='rate';old.value='10,000';next.value='12,000';target.value='20';update();});
    root.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();calculate();}});
    update();
  }
  function start(){document.querySelectorAll('.sw-calculator[data-sw-tool="price-increase-calculator"]').forEach(init);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
