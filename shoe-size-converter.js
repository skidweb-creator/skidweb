(() => {
  'use strict';
  // Official adult reference charts: Nike KR men's/women's, adidas US/JP.
  // Korean Nike labels are distinct from measured foot length.
  const nikeMenMM=[225,230,235,235,240,240,245,250,255,260,265,270,275,280,285,290,295,300,305,310,315,320,325,330,335,340,345,350,355,360,365,370,375,380,385,390,395,400];
  const nikeMenEU=[35.5,36,36.5,37.5,38,38.5,39,40,40.5,41,42,42.5,43,44,44.5,45,45.5,46,47,47.5,48,48.5,49,49.5,50,50.5,51,51.5,52,52.5,53,53.5,54,54.5,55,55.5,56,56.5];
  const nikeWomenMM=[210,210,215,220,225,230,235,240,245,250,255,260,265,270,275,280,285,290,295,300,305,310,315,320,325,330,335,340,345,350,355,360,365,370,375,380,385,390,395];
  const nikeWomenEU=[33.5,34.5,35,35.5,36,36.5,37.5,38,38.5,39,40,40.5,41,42,42.5,43,44,44.5,45,45.5,46,47,47.5,48,48.5,49,50,50.5,51,51.5,52,52.5,53,53.5,54,54.5,55,55.5,56];
  const adidasEU=['36','36 2/3','37 1/3','38','38 2/3','39 1/3','40','40 2/3','41 1/3','42','42 2/3','43 1/3','44','44 2/3','45 1/3','46','46 2/3','47 1/3','48','48 2/3','49 1/3','50'];
  function nike(men){
    const mm=men?nikeMenMM:nikeWomenMM, eu=men?nikeMenEU:nikeWomenEU;
    return mm.map((n,i)=>({mm:String(n),us:String(3.5+i*.5),uk:String(men?(i<=6?3+i*.5:2.5+i*.5):(i===0?1.5:1+i*.5)),eu:String(eu[i]),jp:String(n/10)}));
  }
  function adidas(men){return adidasEU.map((eu,i)=>({mm:String(220+5*i),us:String((men?4:5)+i*.5),uk:String(3.5+i*.5),eu,jp:String((220+5*i)/10)}));}
  const tables={'nike-men':nike(true),'nike-women':nike(false),'adidas-men':adidas(true),'adidas-women':adidas(false)};
  const labels={'nike-men':'나이키 남성','nike-women':'나이키 여성','adidas-men':'아디다스 남성','adidas-women':'아디다스 여성'};
  function init(root){
    if(root.dataset.swShoeReady)return;
    const get=s=>root.querySelector(s);
    const brand=get('[data-sw-shoe-brand]'),system=get('[data-sw-shoe-system]'),size=get('[data-sw-shoe-size]'),
      output=get('[data-sw-shoe-output]'),source=get('[data-sw-shoe-source]'),copy=get('[data-sw-shoe-copy]'),
      reset=get('[data-sw-shoe-reset]'),status=get('.sw-status');
    if(![brand,system,size,output,source,copy,reset,status].every(Boolean))return;
    root.dataset.swShoeReady='1';
    let revision=0;
    function render(message){
      revision++;
      const rows=(tables[brand.value]||[]).filter(r=>r[system.value]===size.value);
      output.value='';copy.disabled=true;
      const ad=brand.value.startsWith('adidas');
      source.textContent=ad?'아디다스 공식 성인표의 JP(mm) 라벨 기준입니다. 한국 매장의 표기는 제품별 확인이 필요합니다.':'나이키 코리아의 해당 성별 공식 KR(mm) 라벨 기준입니다.';
      if(!rows.length){status.textContent='지원되는 사이즈를 선택하세요.';return;}
      output.value=rows.map((r,i)=>(rows.length>1?'후보 '+(i+1)+'\n':'')+(ad?'JP(mm)':'KR(mm)')+': '+r.mm+' mm | US: '+r.us+' | UK: '+r.uk+' | EU: '+r.eu+' | JP(cm 환산): '+r.jp).join('\n\n');
      copy.disabled=false;
      status.textContent=message||(rows.length>1?'동일한 입력값에 해당하는 사이즈가 '+rows.length+'개입니다. 구매할 제품의 라벨을 확인하세요.':'사이즈 변환 완료 · 제품별 착화감은 다를 수 있습니다.');
    }
    function refresh(preferred){
      const rows=tables[brand.value]||[], key=system.value;
      const values=[...new Set(rows.map(r=>r[key]))];
      size.replaceChildren();
      if(!values.length){render();return;}
      values.forEach(v=>{const option=document.createElement('option');option.value=v;option.textContent=v+(key==='mm'?' mm':key==='jp'?' cm':'');size.appendChild(option);});
      const fallback=key==='mm'?'260':key==='jp'?'26':key==='us'?'8':key==='uk'?'7':'41';
      size.value=values.includes(preferred)?preferred:values.includes(fallback)?fallback:values[0];
      render();
    }
    brand.addEventListener('change',()=>refresh(size.value));
    system.addEventListener('change',()=>refresh(''));
    size.addEventListener('change',()=>render());
    reset.addEventListener('click',()=>{brand.value='nike-men';system.value='mm';refresh('260');render('기본값으로 초기화했습니다.');brand.focus();});
    copy.addEventListener('click',async()=>{
      if(!output.value)return;const value=labels[brand.value]+'\n'+output.value,current=revision;let ok=false;
      try{if(window.isSecureContext&&navigator.clipboard){await navigator.clipboard.writeText(value);ok=true;}}catch(_){}
      if(current!==revision)return;
      if(!ok){output.focus();output.select();try{ok=document.execCommand('copy');}catch(_){}}
      status.textContent=ok?'변환 결과를 복사했습니다.':'결과가 선택되었습니다. 직접 복사해 주세요.';
    });
    refresh('260');
  }
  function start(){document.querySelectorAll('[data-sw-tool="shoe-size-converter"]').forEach(init);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
