(() => {
  'use strict';
  const DAY=86400000,fmt=new Intl.NumberFormat('ko-KR');
  const pad=n=>String(n).padStart(2,'0');
  function parse(value){
    if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return null;
    const [y,m,d]=value.split('-').map(Number);
    if(y<1900||y>9998)return null;
    const t=Date.UTC(y,m-1,d), test=new Date(t);
    return test.getUTCFullYear()===y&&test.getUTCMonth()===m-1&&test.getUTCDate()===d?{y,m,d,t}:null;
  }
  function today(){
    const p=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
    const get=k=>p.find(x=>x.type===k).value;
    return get('year')+'-'+get('month')+'-'+get('day');
  }
  // UTC normalizes a non-existent February 29 to March 1 in non-leap years.
  function anniversary(born,year){return Date.UTC(year,born.m-1,born.d);}
  function formatDate(t){const d=new Date(t);return d.getUTCFullYear()+'년 '+(d.getUTCMonth()+1)+'월 '+d.getUTCDate()+'일';}
  function calculateAge(born,ref){
    const current=anniversary(born,ref.y);
    const age=ref.y-born.y-(ref.t<current?1:0);
    const next=ref.t<=current?current:anniversary(born,ref.y+1);
    return {age,yearAge:ref.y-born.y,counting:ref.y-born.y+1,next,days:Math.round((next-ref.t)/DAY)};
  }
  function init(root){
    if(root.dataset.swInitialized==='true')return;
    const $=s=>root.querySelector(s);
    const birth=$('[data-sw-birth]'),reference=$('[data-sw-reference]'),now=$('[data-sw-today]'),calc=$('[data-sw-calc]'),reset=$('[data-sw-reset]'),status=$('.sw-status'),results=$('.sw-results');
    const out=Object.fromEntries(['age','year','counting','birthday','dday'].map(k=>[k,$('[data-sw-out-'+k+']')]));
    if(![birth,reference,now,calc,reset,status,results,...Object.values(out)].every(Boolean))return;
    root.dataset.swInitialized='true';
    function clear(){results.hidden=true;status.classList.remove('sw-error');[birth,reference].forEach(e=>e.removeAttribute('aria-invalid'));status.textContent='생년월일과 기준일을 입력한 뒤 계산하기를 누르세요.';}
    function fail(el,msg){status.classList.add('sw-error');status.textContent=msg;el.setAttribute('aria-invalid','true');el.focus();}
    function calculate(){
      clear();const b=parse(birth.value),r=parse(reference.value);
      if(!b)return fail(birth,'생년월일을 1900~9998년 사이의 유효한 날짜로 입력하세요.');
      if(!r)return fail(reference,'기준일을 1900~9998년 사이의 유효한 날짜로 입력하세요.');
      if(r.t<b.t)return fail(reference,'기준일은 생년월일보다 빠를 수 없습니다.');
      const v=calculateAge(b,r);
      out.age.textContent='만 '+fmt.format(v.age)+'세';
      out.year.textContent=fmt.format(v.yearAge)+'세';
      out.counting.textContent=fmt.format(v.counting)+'세';
      out.birthday.textContent=formatDate(v.next);
      out.dday.textContent=v.days===0?'D-Day (오늘)':'D-'+fmt.format(v.days);
      results.hidden=false;status.textContent='계산 완료 · 입력한 기준일의 만 나이입니다.';
    }
    [birth,reference].forEach(e=>e.addEventListener('input',clear));
    now.addEventListener('click',()=>{reference.value=today();clear();});
    calc.addEventListener('click',calculate);
    reset.addEventListener('click',()=>{birth.value='';reference.value=today();clear();});
    root.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();calculate();}});
    if(!reference.value)reference.value=today();clear();
  }
  function start(){document.querySelectorAll('.sw-calculator[data-sw-tool="full-age-calculator"]').forEach(init);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
