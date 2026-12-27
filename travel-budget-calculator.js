(() => {
  'use strict';
  const fmt=new Intl.NumberFormat('ko-KR');
  const won=n=>fmt.format(n)+'원';
  const round=(n,d)=>(2n*n+d)/(2n*d);
  const moneyKeys=['roomprice','transport','food','local','activities','other','budget'];
  const defaults={people:'2',days:'3',nights:'2',rooms:'1',roomprice:'100,000',transport:'70,000',food:'35,000',local:'60,000',activities:'30,000',other:'40,000',reserve:'10',budget:'800,000'};
  const rules={
    people:[1,100,'여행 인원'], days:[1,365,'여행 일수'], nights:[0,365,'숙박 일수'], rooms:[0,100,'객실 수'],
    roomprice:[0,999999999,'객실 1개당 1박 요금'], transport:[0,999999999,'1인 왕복 교통비'], food:[0,999999999,'1인 1일 식비'], 
    local:[0,999999999,'현지 교통비'], activities:[0,999999999,'1인 관광·체험비'], other:[0,999999999,'기타 경비'],
    reserve:[0,100,'예비비 비율'],budget:[0,999999999999,'목표 예산']
  };
  function read(value,lo,hi){
    const s=value.trim();
    if(!/^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(s))return null;
    const n=Number(s.replace(/,/g,''));
    return Number.isSafeInteger(n)&&n>=lo&&n<=hi?BigInt(n):null;
  }
  function totals(v){
    const accommodation=v.nights*v.rooms*v.roomprice;
    const transport=v.people*v.transport;
    const food=v.people*v.days*v.food;
    const activities=v.people*v.activities;
    const subtotal=accommodation+transport+food+v.local+activities+v.other;
    const reserve=round(subtotal*v.reserve,100n);
    const total=subtotal+reserve;
    return {subtotal,reserve,total,person:round(total,v.people),daily:round(total,v.people*v.days),
      variance:v.budget===null?null:v.budget-total};
  }
  function init(root){
    if(root.dataset.swInitialized==='true')return;
    const $=s=>root.querySelector(s);
    const fields=Object.fromEntries(Object.keys(defaults).map(k=>[k,$('[data-sw-'+k+']')]));
    const outputs=Object.fromEntries(['total','subtotal','reserve','person','daily','variance'].map(k=>[k,$('[data-sw-out-'+k+']')]));
    const calc=$('[data-sw-calc]'),reset=$('[data-sw-reset]'),status=$('.sw-status'),results=$('.sw-results');
    if(![calc,reset,status,results,...Object.values(fields),...Object.values(outputs)].every(Boolean))return;
    root.dataset.swInitialized='true';
    function clear(){
      results.hidden=true;status.classList.remove('sw-error');
      Object.values(fields).forEach(e=>e.removeAttribute('aria-invalid'));
      status.textContent='여행 조건과 비용을 입력한 뒤 계산하기를 누르세요.';
    }
    function fail(k,msg){const e=fields[k];status.classList.add('sw-error');status.textContent=msg;e.setAttribute('aria-invalid','true');e.focus();}
    function calculate(){
      clear();
      const v={};
      for(const [k,[lo,hi,label]] of Object.entries(rules)){
        if(k==='budget'&&fields[k].value.trim()===''){v[k]=null;continue;}
        const n=read(fields[k].value,lo,hi);
        if(n===null)return fail(k,label+'은 '+fmt.format(lo)+'~'+fmt.format(hi)+' 사이의 정수로 입력하세요.');
        v[k]=n;
      }
      if(v.nights>v.days)return fail('nights','숙박 일수는 여행 일수를 초과할 수 없습니다.');
      const r=totals(v);
      for(const k of ['total','subtotal','reserve','person','daily'])outputs[k].textContent=won(r[k]);
      outputs.variance.textContent=r.variance===null?'예산 미입력':r.variance===0n?'예산 일치':r.variance>0n?'잔여 '+won(r.variance):'초과 '+won(-r.variance);
      results.hidden=false;status.textContent='계산 완료 · 입력한 금액을 기준으로 예상 경비를 산정했습니다.';
    }
    for(const [k,e] of Object.entries(fields)){
      e.addEventListener('input',()=>{
        if(moneyKeys.includes(k)){
          const s=e.value.replace(/,/g,'');
          if(/^\d{1,12}$/.test(s))e.value=fmt.format(Number(s));
        }
        clear();
      });
    }
    calc.addEventListener('click',calculate);
    reset.addEventListener('click',()=>{Object.entries(defaults).forEach(([k,v])=>fields[k].value=v);clear();});
    root.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();calculate();}});
    clear();
  }
  function start(){document.querySelectorAll('.sw-calculator[data-sw-tool="travel-budget-calculator"]').forEach(init);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
