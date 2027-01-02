(()=>{'use strict';const base=new URL('.',document.currentScript.src);function start(){const names=new Set([...document.querySelectorAll('.sw-calculator[data-sw-tool]')].map(e=>e.dataset.swTool));for(const name of names){if(!/^[a-z][a-z0-9-]{0,60}$/.test(name))continue;const s=document.createElement('script');s.src=new URL(name+'.js',base).href;s.onerror=()=>document.querySelectorAll('.sw-calculator[data-sw-tool]').forEach(e=>{if(e.dataset.swTool===name)e.querySelector('.sw-status').textContent='계산기 파일을 불러오지 못했습니다.'});document.head.append(s);}}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();})();
(() => {
  function loadWithholdingTaxCalculator() {
    if (!document.querySelector(
      '[data-sw-tool="withholding-tax-calculator"]'
    )) return;

    const script = document.createElement('script');
    script.src = 'https://skidweb-creator.github.io/skidweb/js/withholding-tax-calculator.js';
    document.head.appendChild(script);
  }

  if (document.readyState === 'loading') {
    document.addEventListener(
      'DOMContentLoaded',
      loadWithholdingTaxCalculator,
      { once: true }
    );
  } else {
    loadWithholdingTaxCalculator();
  }
})();