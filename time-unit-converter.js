(() => {
  'use strict';
  const S=1000000n,fmt=new Intl.NumberFormat('ko-KR'),MAX=999999999999n;
  const round=(n,d)=>(2n*n+d)/(2n*d);
  function decimal(raw){
    const s=raw.trim();
    if(!/^(?:\d{1,12}|\d{1,3}(?:,\d{3}){1,3})(?:\.\d{1,6})?$/.test(s))return null;
    const [w,f='']=s.replace(/,/g,'').split('.');
    const a=BigInt(w);
    return a<=MAX ? a*S+BigInt(f.padEnd(6,'0')) : null;
  }
  function display(n){
    const f=String(n%S).padStart(6,'0').replace(/0+$/,'');
    return fmt.format(n/S)+(f?'.'+f:'');
  }
  function converted(sec, divisor, label){
    const n=round(sec,divisor);
    return sec>0n&&n===0n?'0.000001'+label+' 미만':display(n)+label;
  }
  function init(root){
    if(root.dataset.swInitialized==='true') return;
    const $=s=>root.querySelector(s);
    const mode=$('[data-sw-mode]'),value=$('[data-sw-value]'),unit=$('[data-sw-unit]'),hours=$('[data-sw-hours]'),minutes=$('[data-sw-minutes]'),seconds=$('[data-sw-seconds]');
    const single=$('[data-sw-single-group]'),mixed=$('[data-sw-mixed-group]');
    const calc=$('[data-sw-calc]'),reset=$('[data-sw-reset]'),copy=$('[data-sw-copy]'),status=$('.sw-status'),results=$('.sw-results');
    const out=Object.fromEntries(['hms','seconds','minutes','hours'].map(k=>[k,$('[data-sw-out-'+k+']')]));
    if(![mode,value,unit,hours,minutes,seconds,single,mixed,calc,reset,copy,status,results,...Object.values(out)].every(Boolean))return;
    root.dataset.swInitialized='true';
    let last='';
    const fields=[value,hours,minutes,seconds];
    function clear(){last='';copy.disabled=true;results.hidden=true;status.classList.remove('sw-error');fields.forEach(e=>e.removeAttribute('aria-invalid'));status.textContent='변환할 시간과 단위를 입력한 뒤 변환하기를 누르세요.';}
    function fail(el,msg){status.classList.add('sw-error');status.textContent=msg;el.setAttribute('aria-invalid','true');el.focus();}
    function update(){const isSingle=mode.value==='single';single.hidden=!isSingle;mixed.hidden=isSingle;value.disabled=unit.disabled=!isSingle;hours.disabled=minutes.disabled=seconds.disabled=isSingle;clear();}
    function calculate(){
      clear();
      let sec;
      if(mode.value==='single'){
        const val=decimal(value.value);
        if(val===null)return fail(value,'0 이상, 정수부 12자리 및 소수점 6자리 이내의 숫자를 입력하세요.');
        const factor={seconds:1n,minutes:60n,hours:3600n}[unit.value];
        if(!factor)return fail(unit,'변환할 시간 단위를 선택하세요.');
        sec=val*factor;
      }else{
        const h=decimal(hours.value),m=decimal(minutes.value),s=decimal(seconds.value);
        if(h===null||h%S!==0n)return fail(hours,'시간은 0 이상, 12자리 이내 정수로 입력하세요.');
        if(m===null||m%S!==0n||m>=60n*S)return fail(minutes,'분은 0~59 사이의 정수로 입력하세요.');
        if(s===null||s>=60n*S)return fail(seconds,'초는 0 이상 60 미만(소수점 6자리까지)으로 입력하세요.');
        sec=h*3600n+m*60n+s;
      }
      const h=sec/(3600n*S),m=sec%(3600n*S)/(60n*S),s=sec%(60n*S);
      out.hms.textContent=fmt.format(h)+'시간 '+m+'분 '+display(s)+'초';
      out.seconds.textContent=converted(sec,1n,'초');
      out.minutes.textContent=converted(sec,60n,'분');
      out.hours.textContent=converted(sec,3600n,'시간');
      last=['시·분·초: '+out.hms.textContent,'초: '+out.seconds.textContent,'분: '+out.minutes.textContent,'시간: '+out.hours.textContent].join('\n');
      results.hidden=false;copy.disabled=false;status.textContent='시간 단위 변환이 완료되었습니다.';
    }
    function formatInput(e){
      const raw=e.value.replace(/,/g,'');
      if(/^\d{1,12}(?:\.\d{0,6})?$/.test(raw)){
        const [w,f]=raw.split('.');
        e.value=fmt.format(BigInt(w))+(f!==undefined?'.'+f:'');
      }
      clear();
    }
    fields.forEach(e=>e.addEventListener('input',()=>formatInput(e)));
    mode.addEventListener('change',update);unit.addEventListener('change',clear);
    calc.addEventListener('click',calculate);
    reset.addEventListener('click',()=>{mode.value='single';unit.value='seconds';value.value='90';hours.value='1';minutes.value='30';seconds.value='45';update();});
    copy.addEventListener('click',async()=>{
      if(!last)return;
      try{await navigator.clipboard.writeText(last);status.textContent='변환 결과를 복사했습니다.';}
      catch(e){status.textContent='자동 복사를 할 수 없습니다. 결과를 직접 선택하여 복사하세요.';}
    });
    root.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();calculate();}});
    update();
  }
  function start(){document.querySelectorAll('.sw-calculator[data-sw-tool="time-unit-converter"]').forEach(init);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
