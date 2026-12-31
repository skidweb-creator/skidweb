(() => {
  'use strict';
  const fmt=new Intl.NumberFormat('ko-KR');
  const SCALE=10000n, MAX=999999999999n;
  const won=n=>fmt.format(n)+'원';
  const round=(n,d)=>n<0n?-round(-n,d):(2n*n+d)/(2n*d);
  const ceil=(n,d)=>(n+d-1n)/d;
  function money(s){
    s=s.trim();
    if(!/^(?:\d{1,12}|\d{1,3}(?:,\d{3}){1,3})$/.test(s))return null;
    const n=BigInt(s.replace(/,/g,''));
    return n<=MAX?n:null;
  }
  function rate(s){
    s=s.trim();
    if(!/^\d{1,3}(?:\.\d{1,2})?$/.test(s))return null;
    const [w,f='']=s.split('.');
    const n=BigInt(w)*100n+BigInt(f.padEnd(2,'0'));
    return n<=SCALE?n:null;
  }
  function percent(n){
    const a=n<0n?-n:n;
    const f=String(a%100n).padStart(2,'0').replace(/0+$/,'');
    return (n<0n?'-':'')+fmt.format(a/100n)+(f?'.'+f:'')+'%';
  }
  function init(root){
    if(root.dataset.swInitialized==='true')return;
    const $=s=>root.querySelector(s);
    const mode=$('[data-sw-mode]'),cost=$('[data-sw-cost]'),extra=$('[data-sw-extra]'),fee=$('[data-sw-fee]'),sale=$('[data-sw-sale]'),target=$('[data-sw-target]');
    const saleGroup=$('[data-sw-sale-group]'),targetGroup=$('[data-sw-target-group]');
    const calc=$('[data-sw-calc]'),reset=$('[data-sw-reset]'),status=$('.sw-status'),results=$('.sw-results');
    const out=Object.fromEntries(['margin','profit','sale','fee','cost'].map(k=>[k,$('[data-sw-out-'+k+']')]));
    if(![mode,cost,extra,fee,sale,target,saleGroup,targetGroup,calc,reset,status,results,...Object.values(out)].every(Boolean))return;
    root.dataset.swInitialized='true';
    function clear(){results.hidden=true;status.classList.remove('sw-error');[cost,extra,fee,sale,target].forEach(e=>e.removeAttribute('aria-invalid'));status.textContent='원가와 비용, 판매가 또는 목표 마진율을 입력한 뒤 계산하기를 누르세요.';}
    function fail(el,msg){status.classList.add('sw-error');status.textContent=msg;el.setAttribute('aria-invalid','true');el.focus();}
    function update(){const direct=mode.value==='margin';saleGroup.hidden=!direct;targetGroup.hidden=direct;sale.disabled=!direct;target.disabled=direct;clear();}
    function calculate(){
      clear();
      const c=money(cost.value), x=money(extra.value), f=rate(fee.value);
      if(c===null)return fail(cost,'상품 원가는 0~999,999,999,999원 사이의 정수로 입력하세요.');
      if(x===null)return fail(extra,'추가 비용은 0~999,999,999,999원 사이의 정수로 입력하세요.');
      if(f===null)return fail(fee,'판매 수수료율은 0~100% 사이에서 소수점 둘째 자리까지 입력하세요.');
      const fixed=c+x;
      let p;
      if(mode.value==='margin'){
        p=money(sale.value);
        if(p===null||p===0n)return fail(sale,'판매가는 1~999,999,999,999원 사이의 정수로 입력하세요.');
      }else{
        const m=rate(target.value);
        if(m===null||m===SCALE)return fail(target,'목표 마진율은 0~99.99% 사이에서 소수점 둘째 자리까지 입력하세요.');
        if(m+f>=SCALE)return fail(target,'목표 마진율과 수수료율의 합은 100% 미만이어야 합니다.');
        if(fixed===0n)return fail(cost,'목표 판매가를 계산하려면 원가와 추가 비용의 합이 0원보다 커야 합니다.');
        p=ceil(fixed*SCALE,SCALE-f-m);
      }
      const feeScaled=p*f, totalCostScaled=fixed*SCALE+feeScaled, profitScaled=p*SCALE-totalCostScaled;
      out.margin.textContent=percent(round(profitScaled,p));
      out.profit.textContent=won(round(profitScaled,SCALE));
      out.sale.textContent=won(p);
      out.fee.textContent=won(round(feeScaled,SCALE));
      out.cost.textContent=won(round(totalCostScaled,SCALE));
      results.hidden=false;
      status.textContent=profitScaled<0n?'계산 완료 · 입력 조건에서 손실이 예상됩니다.':profitScaled===0n?'계산 완료 · 입력 조건에서 손익분기입니다.':'계산 완료 · 입력 비용을 반영한 예상 이익입니다.';
    }
    [cost,extra,sale].forEach(e=>e.addEventListener('input',()=>{
      const s=e.value.replace(/,/g,'');if(/^\d{1,12}$/.test(s))e.value=fmt.format(BigInt(s));clear();
    }));
    [fee,target].forEach(e=>e.addEventListener('input',clear));
    mode.addEventListener('change',update);calc.addEventListener('click',calculate);
    reset.addEventListener('click',()=>{mode.value='margin';cost.value='10,000';extra.value='1,000';fee.value='5';sale.value='15,000';target.value='25';update();});
    root.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();calculate();}});
    update();
  }
  function start(){document.querySelectorAll('.sw-calculator[data-sw-tool="margin-calculator"]').forEach(init);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
