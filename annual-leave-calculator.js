(() => {
  'use strict';
  const DAY = 86400000;
  const pad = n => String(n).padStart(2,'0');
  const dateText = d => d.getUTCFullYear()+'-'+pad(d.getUTCMonth()+1)+'-'+pad(d.getUTCDate());
  const today = () => new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Seoul',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).reduce((o,p)=>(o[p.type]=p.value,o),{});
  function todayText(){ const t=today();return t.year+'-'+t.month+'-'+t.day; }
  function parse(value) {
    if(!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
    const [y,m,d]=value.split('-').map(Number);
    if(y<1900||y>2099||m<1||m>12||d<1||d>31) return null;
    const x=new Date(Date.UTC(y,m-1,d));
    return dateText(x)===value ? x : null;
  }
  // 월/년의 대응일이 없으면 말일에 기간 만료, 다음 날 발생.
  function anniversary(start, months){
    const y=start.getUTCFullYear(), m=start.getUTCMonth()+months, d=start.getUTCDate();
    const last=new Date(Date.UTC(y,m+1,0)).getUTCDate();
    return d<=last?new Date(Date.UTC(y,m,d)):new Date(Date.UTC(y,m+1,1));
  }
  function elapsedYears(a,b) {
    let y=b.getUTCFullYear()-a.getUTCFullYear();
    if(anniversary(a,y*12)>b)y--;
    return Math.max(0,y);
  }
  const annual = years => Math.min(25,15+Math.floor((years-1)/2));
  function init(root){
    if(root.dataset.swInitialized==='true')return;
    const $=s=>root.querySelector(s);
    const hire=$('[data-sw-hire]'), base=$('[data-sw-base]'), months=$('[data-sw-months]'), attendance=$('[data-sw-attendance]');
    const calc=$('[data-sw-calc]'), reset=$('[data-sw-reset]'), status=$('.sw-status'), results=$('.sw-results');
    const output=$('[data-sw-entitlement]'), yearsOut=$('[data-sw-years]'), first=$('[data-sw-first]'), sum=$('[data-sw-total]'), next=$('[data-sw-next]'), hint=$('[data-sw-month-note]');
    if(![hire,base,months,attendance,calc,reset,status,results,output,yearsOut,first,sum,next,hint].every(Boolean))return;
    root.dataset.swInitialized='true';
    function clear(){
      results.hidden=true;status.classList.remove('sw-error');
      [hire,base,months,attendance].forEach(e=>e.removeAttribute('aria-invalid'));
      status.textContent='입사일과 기준일을 입력한 뒤 계산하기를 누르세요.';
      const a=parse(hire.value),b=parse(base.value);
      if(a&&b&&b>=a){
        let maximum=0;
        for(let i=1;i<=11;i++)if(anniversary(a,i)<=b)maximum++;
        months.max=String(maximum);
        hint.textContent='첫해 개근 인정 월수: 0~'+maximum+'개월 입력 가능 (비워두면 모두 개근 가정)';
      }else{
        months.max='11';
        hint.textContent='비워두면 첫해 경과한 대상 월을 모두 개근했다고 가정합니다.';
      }
      if(a&&b&&b>=a&&a<new Date(Date.UTC(2017,4,30))){
        months.disabled=true;
      }else{months.disabled=false;}
      if(a&&b&&b>=a&&elapsedYears(a,b)===0)attendance.disabled=true;
      else attendance.disabled=false;
    }
    function fail(el,message){
      status.classList.add('sw-error');status.textContent=message;
      el.setAttribute('aria-invalid','true');el.focus();
    }
    function calculate(){
      clear();
      const a=parse(hire.value), b=parse(base.value);
      if(!a)return fail(hire,'입사일을 1900~2099년 사이의 올바른 날짜로 입력하세요.');
      if(!b)return fail(base,'기준일을 1900~2099년 사이의 올바른 날짜로 입력하세요.');
      if(b<a)return fail(base,'기준일은 입사일보다 빠를 수 없습니다.');
      if(b<new Date(Date.UTC(2020,2,31)))return fail(base,'현행 기준으로 계산하므로 2020년 3월 31일 이후의 기준일을 입력하세요.');
      const y=elapsedYears(a,b);
      if(y>=1&&attendance.value!=='yes')return fail(attendance,'80% 미만 또는 확인되지 않은 연도는 개근 월수 등 별도 산정이 필요합니다.');
      let max=0;for(let i=1;i<=11;i++)if(anniversary(a,i)<=b)max++;
      const modern=a>=new Date(Date.UTC(2017,4,30));
      let count=max;
      if(modern&&months.value.trim()!==''){
        if(!/^\d+$/.test(months.value)||Number(months.value)>max)return fail(months,'개근 월수를 0~'+max+'개월 사이의 정수로 입력하세요.');
        count=Number(months.value);
      }
      const grant=y===0?count:annual(y);
      let total=count;
      for(let i=1;i<=y;i++)total+=annual(i);
      output.textContent=grant+'일';
      yearsOut.textContent=y+'년';
      first.textContent=modern?count+'일':'과거 입사자 · 미산정';
      sum.textContent=modern?total.toLocaleString('ko-KR')+'일':'과거 법령 · 미산정';
      let due;
      if(y===0&&max<11)due=anniversary(a,max+1);
      else due=anniversary(a,(y+1)*12);
      next.textContent=dateText(due);
      results.hidden=false;
      status.textContent='계산 완료 · '+(y===0?'첫 근속연도 발생분':'최근 근속연도 연차 부여분')+'입니다. 잔여 연차가 아닙니다.';
    }
    [hire,base,months,attendance].forEach(e=>e.addEventListener('input',clear));
    attendance.addEventListener('change',clear);
    calc.addEventListener('click',calculate);
    reset.addEventListener('click',()=>{
      hire.value=hire.defaultValue; base.value=todayText();months.value='';attendance.value='yes';clear();
    });
    root.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();calculate();}});
    base.value=todayText();clear();
  }
  function start(){document.querySelectorAll('.sw-calculator[data-sw-tool="annual-leave-calculator"]').forEach(init);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
