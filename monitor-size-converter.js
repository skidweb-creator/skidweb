(() => {
  'use strict';
  const number = el => el.value.trim()==='' ? NaN : Number(el.value);
  const fmt = n => n.toLocaleString('ko-KR',{minimumFractionDigits:2,maximumFractionDigits:2});
  function init(root) {
    if (root.dataset.swMonitorReady) return;
    const get=s=>root.querySelector(s);
    const inch=get('[data-sw-monitor-inch]'),ratio=get('[data-sw-monitor-ratio]'),
      custom=get('[data-sw-monitor-custom]'),rw=get('[data-sw-monitor-rw]'),rh=get('[data-sw-monitor-rh]'),
      diagonal=get('[data-sw-monitor-diagonal]'),width=get('[data-sw-monitor-width]'),height=get('[data-sw-monitor-height]'),
      widthMm=get('[data-sw-monitor-width-mm]'),heightMm=get('[data-sw-monitor-height-mm]'),
      copy=get('[data-sw-monitor-copy]'),reset=get('[data-sw-monitor-reset]'),status=get('.sw-status');
    if (![inch,ratio,custom,rw,rh,diagonal,width,height,widthMm,heightMm,copy,reset,status].every(Boolean)) return;
    root.dataset.swMonitorReady='1';
    let revision=0,copyText='';
    const outputs=[diagonal,width,height,widthMm,heightMm];
    function render(message) {
      revision++;
      const isCustom=ratio.value==='custom';
      custom.hidden=!isCustom; custom.style.display=isCustom?'':'none';
      rw.disabled=rh.disabled=!isCustom;
      outputs.forEach(el=>el.value='');
      copy.disabled=true; copyText='';
      const d=number(inch);
      const [a,b]=isCustom?[number(rw),number(rh)]:ratio.value.split(':').map(Number);
      if (!Number.isFinite(d)||d<=0||d>1000) {status.textContent='대각선 길이를 0보다 크고 1,000 이하인 인치로 입력하세요.';return;}
      if (![a,b].every(n=>Number.isFinite(n)&&n>0&&n<=100000)) {status.textContent='가로와 세로 비율을 각각 0보다 큰 숫자로 입력하세요.';return;}
      const cm=d*2.54, hyp=Math.hypot(a,b), w=cm*a/hyp, h=cm*b/hyp;
      if (!Number.isFinite(w)||!Number.isFinite(h)) {status.textContent='유효한 화면 비율을 입력하세요.';return;}
      diagonal.value=fmt(cm)+' cm';
      width.value=fmt(w)+' cm';height.value=fmt(h)+' cm';
      widthMm.value=fmt(w*10)+' mm';heightMm.value=fmt(h*10)+' mm';
      copyText=d+'인치 / '+a+':'+b+'\n대각선: '+diagonal.value+'\n가로: '+width.value+' ('+widthMm.value+')\n세로: '+height.value+' ('+heightMm.value+')';
      copy.disabled=false;
      status.textContent=message||'계산 완료 · 베젤을 제외한 화면 영역의 이론값입니다.';
    }
    [inch,rw,rh].forEach(el=>el.addEventListener('input',()=>render()));
    ratio.addEventListener('change',()=>render());
    reset.addEventListener('click',()=>{
      inch.value='27';ratio.value='16:9';rw.value='16';rh.value='9';render('기본값으로 초기화했습니다.');inch.focus();
    });
    copy.addEventListener('click',async()=>{
      if(!copyText)return;const value=copyText,current=revision;let ok=false;
      try{if(window.isSecureContext&&navigator.clipboard){await navigator.clipboard.writeText(value);ok=true;}}catch(_){}
      if(current!==revision)return;
      if(!ok){
        const field=document.createElement('textarea');field.value=value;field.setAttribute('readonly','');
        field.style.position='fixed';field.style.left='-9999px';root.appendChild(field);field.select();
        try{ok=document.execCommand('copy');}catch(_){}finally{field.remove();}
      }
      status.textContent=ok?'변환 결과를 복사했습니다.':'자동 복사가 제한되었습니다. 결과 값을 직접 복사해 주세요.';
    });
    render();
  }
  function start(){document.querySelectorAll('[data-sw-tool="monitor-size-converter"]').forEach(init);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
