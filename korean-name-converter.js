(() => {
  'use strict';
  const initials = ['g','kk','n','d','tt','r','m','b','pp','s','ss','','j','jj','ch','k','t','p','h'];
  const vowels = ['a','ae','ya','yae','eo','e','yeo','ye','o','wa','wae','oe','yo','u','wo','we','wi','yu','eu','ui','i'];
  const finals = ['', 'k','k','k','n','n','n','t','l','k','m','l','l','l','p','l','m','p','p','t','t','ng','t','t','k','t','p','t'];
  const surnameExamples = {
    김:['Kim','Gim'], 이:['Lee','Yi','I'], 박:['Park','Bak'], 최:['Choi','Choe'],
    정:['Jung','Jeong','Chung'], 강:['Kang','Gang'], 조:['Cho','Jo'],
    윤:['Yoon','Yun'], 장:['Jang','Chang'], 임:['Lim','Im'], 한:['Han'],
    오:['Oh','O'], 서:['Seo','Suh'], 신:['Shin','Sin'], 권:['Kwon','Gwon'],
    황:['Hwang'], 안:['Ahn','An'], 송:['Song'], 전:['Jeon','Jun'],
    홍:['Hong'], 유:['Yoo','Yu'], 고:['Ko','Go'], 문:['Moon','Mun'],
    양:['Yang'], 손:['Son'], 배:['Bae'], 백:['Baek','Paik'],
    허:['Heo','Hur'], 남:['Nam'], 심:['Shim','Sim'], 노:['Noh','No'],
    하:['Ha'], 곽:['Kwak','Gwak'], 성:['Sung','Seong'], 차:['Cha'],
    주:['Joo','Ju'], 우:['Woo','U'], 구:['Koo','Gu'], 민:['Min'],
    류:['Ryu','Ru'], 나:['Na'], 진:['Jin'], 지:['Ji'], 엄:['Um','Eom'],
    남궁:['Namgung','Namgoong'], 황보:['Hwangbo'], 제갈:['Jegal','Chegal'],
    선우:['Seonu','Sunwoo'], 사공:['Sagong'], 서문:['Seomun'], 독고:['Dokgo']
  };
  const complex = new Set([3,5,6,9,10,11,12,13,14,15,18]);
  const clean = s => s.normalize('NFC').trim();
  const valid = (s,max) => /^[가-힣]+$/.test(s) && s.length<=max;
  const cap = s => s.charAt(0).toUpperCase()+s.slice(1);
  function syllables(s) {
    let prev = -1;
    return [...s].map(ch => {
      const code = ch.charCodeAt(0)-0xac00, l=Math.floor(code/588), v=Math.floor((code%588)/28), t=code%28;
      const start = l===5 && prev===8 ? 'l' : initials[l];
      prev=t;
      return start+vowels[v]+finals[t];
    });
  }
  function hasComplex(s) { return [...s].some(ch=>complex.has((ch.charCodeAt(0)-0xac00)%28)); }
  function getSurnameOptions(s) {
    const basic=cap(syllables(s).join(''));
    return [...new Set([...(surnameExamples[s]||[]), basic])];
  }
  function init(root) {
    if (root.dataset.swNameReady) return;
    const surname=root.querySelector('[data-sw-surname]'), given=root.querySelector('[data-sw-given]'),
      choice=root.querySelector('[data-sw-surname-choice]'), custom=root.querySelector('[data-sw-surname-custom]'),
      separator=root.querySelector('[data-sw-name-separator]'), order=root.querySelector('[data-sw-name-order]'),
      format=root.querySelector('[data-sw-name-format]'), output=root.querySelector('[data-sw-name-output]'),
      copy=root.querySelector('[data-sw-name-copy]'), example=root.querySelector('[data-sw-name-example]'),
      reset=root.querySelector('[data-sw-name-reset]'), status=root.querySelector('.sw-status');
    if (![surname,given,choice,custom,separator,order,format,output,copy,example,reset,status].every(Boolean)) return;
    root.dataset.swNameReady='1';
    let previousSurname=null, revision=0;
    function render(message) {
      revision++;
      const family=clean(surname.value), first=clean(given.value);
      if (family!==previousSurname) {
        previousSurname=family;
        choice.replaceChildren();
        const options=valid(family,2)?getSurnameOptions(family):[];
        if (!options.length) options.push('');
        options.forEach(s=>{
          const opt=document.createElement('option');
          opt.value=s;
          opt.textContent=s||'성을 입력하세요';
          choice.appendChild(opt);
        });
        custom.value='';
      }
      output.value='';
      copy.disabled=true;
      if (!family || !first) { status.textContent=message||'성과 이름을 각각 입력하세요.';return; }
      if (!valid(family,2)||!valid(first,10)) { status.textContent='성은 한글 1~2자, 이름은 한글 1~10자로 입력하세요.';return; }
      const manual=custom.value.trim();
      if (manual && !/^[A-Za-z]+(?:[- ][A-Za-z]+)*$/.test(manual)) { status.textContent='직접 입력하는 성은 영문, 공백 또는 붙임표만 사용하세요.';return; }
      const familyRoman=manual||choice.value;
      const split=separator.value==='hyphen'?'-':separator.value==='space'?' ':'';
      const nameRoman=cap(syllables(first).join(split));
      let result=order.value==='western'?nameRoman+' '+familyRoman:familyRoman+' '+nameRoman;
      if(format.value==='upper') result=result.toUpperCase();
      output.value=result;
      copy.disabled=false;
      status.textContent=(hasComplex(family)||hasComplex(first))?'참고 표기입니다. 겹받침이 포함되어 실제 발음을 별도로 확인하세요.':(message||'참고용 영문 표기가 생성되었습니다.');
    }
    [surname,given,custom].forEach(el=>el.addEventListener('input',()=>render()));
    [choice,separator,order,format].forEach(el=>el.addEventListener('change',()=>render()));
    example.addEventListener('click',()=>{
      surname.value='김';given.value='민수';separator.value='joined';order.value='korean';format.value='normal';
      previousSurname=null;render();surname.focus();
    });
    reset.addEventListener('click',()=>{
      surname.value='';given.value='';custom.value='';separator.value='joined';order.value='korean';format.value='normal';
      previousSurname=null;render('초기화되었습니다.');surname.focus();
    });
    copy.addEventListener('click',async()=>{
      const value=output.value,current=revision;
      if(!value)return;
      let ok=false;
      try{if(window.isSecureContext&&navigator.clipboard){await navigator.clipboard.writeText(value);ok=true;}}catch(_){}
      if(!ok&&current===revision){output.focus();output.select();try{ok=document.execCommand('copy');}catch(_){}}
      if(current===revision)status.textContent=ok?'결과를 복사했습니다.':'결과가 선택되었습니다. 직접 복사해 주세요.';
    });
    render();
  }
  function start(){document.querySelectorAll('[data-sw-tool="korean-name-converter"]').forEach(init);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
