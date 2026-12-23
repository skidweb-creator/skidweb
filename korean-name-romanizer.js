(()=>{'use strict';
const L=['g','kk','n','d','tt','r','m','b','pp','s','ss','','j','jj','ch','k','t','p','h'];
const V=['a','ae','ya','yae','eo','e','yeo','ye','o','wa','wae','oe','yo','u','wo','we','wi','yu','eu','ui','i'];
const T=['','k','k','k','n','n','n','t','l','k','m','l','l','l','p','l','m','p','p','t','t','ng','t','t','k','t','p','t'];
// Common liaison before a vowel: preserve the spelling boundary for the optional hyphen.
const LINK=['','g','kk','ks','n','nj','n','d','r','lg','lm','lb','ls','lt','lp','l','m','b','bs','s','ss','ng','j','ch','k','t','p',''];
const S={
 '김':['Kim','Gim'],'이':['Lee','Yi','Rhee','I'],'박':['Park','Bak','Pak'],'최':['Choi','Choe'],'정':['Jung','Jeong','Chung'],
 '강':['Kang','Gang'],'조':['Cho','Jo'],'윤':['Yoon','Yun'],'장':['Jang','Chang'],'임':['Lim','Im'],'한':['Han'],
 '오':['Oh','O'],'서':['Seo','Suh'],'신':['Shin','Sin'],'권':['Kwon','Gwon'],'황':['Hwang'],'안':['Ahn','An'],
 '송':['Song'],'전':['Jeon','Jun','Chun'],'홍':['Hong'],'유':['Yoo','Yu'],'고':['Ko','Go'],'문':['Moon','Mun'],
 '양':['Yang'],'손':['Son'],'배':['Bae','Pae'],'백':['Baek','Paik'],'허':['Heo','Hur','Huh'],'남':['Nam'],'심':['Shim','Sim'],
 '노':['Noh','No','Roh'],'하':['Ha'],'곽':['Kwak','Gwak'],'성':['Sung','Seong'],'차':['Cha'],'주':['Joo','Ju'],
 '우':['Woo','U'],'구':['Koo','Gu'],'민':['Min'],'류':['Ryu','Yu'],'나':['Na'],'진':['Jin'],'지':['Ji'],
 '엄':['Eom','Um'],'채':['Chae'],'원':['Won'],'천':['Cheon','Chun'],'방':['Bang'],'공':['Gong','Kong'],'현':['Hyun','Hyeon'],
 '함':['Ham'],'변':['Byeon','Byun'],'염':['Yeom','Yum'],'여':['Yeo'],'추':['Chu','Choo'],'도':['Do'],'소':['So'],
 '석':['Seok','Suk'],'선':['Seon','Sun'],'설':['Seol','Sul'],'마':['Ma'],'길':['Gil','Kil'],'연':['Yeon'],
 '남궁':['Namgung','Namgoong'],'황보':['Hwangbo'],'제갈':['Jegal','Jaegal'],'선우':['Seonu','Sunwoo'],'사공':['Sagong'],'독고':['Dokgo'],'서문':['Seomun'],'동방':['Dongbang']
};
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1).toLowerCase();
function clean(value){return String(value).normalize('NFC').trim().replace(/\s+/g,'');}
function parts(word){
 if(!/^[가-힣]+$/.test(word))throw Error('완성된 한글 이름만 입력하세요.');
 const codes=[...word].map(c=>{const n=c.charCodeAt(0)-0xac00;return [Math.floor(n/588),Math.floor(n%588/28),n%28];});
 return codes.map(([l,v,t],i)=>{
  const next=codes[i+1],prev=codes[i-1];
  const onset=l===5&&prev&&prev[2]===8?'l':L[l];
  const end=next&&next[0]===11?LINK[t]:T[t];
  return onset+V[v]+end;
 });
}
function split(full,length){
 const name=clean(full);
 if(!/^[가-힣]{2,20}$/.test(name))throw Error('한글 성명을 2~20글자로 입력하세요.');
 if(![1,2].includes(length)||name.length<=length)throw Error('성씨 글자 수와 이름을 확인하세요.');
 return [name.slice(0,length),name.slice(length)];
}
function surnameOptions(surname){
 return [...new Set([...(S[surname]||[]),cap(parts(surname).join(''))])];
}
function convert(full,length,choice,order,separator,letterCase){
 const [surname,given]=split(full,length),choices=surnameOptions(surname);
 if(!['surname-first','given-first'].includes(order)||!['','-',' '].includes(separator)||!['title','upper','lower'].includes(letterCase))throw Error('표기 옵션을 확인하세요.');
 const family=choices.includes(choice)?choice:choices[0],givenName=cap(parts(given).join(separator));
 const fmt=s=>letterCase==='upper'?s.toUpperCase():letterCase==='lower'?s.toLowerCase():s;
 const display=(f,g)=>fmt(order==='surname-first'?f+' '+g:g+' '+f);
 return {surname:fmt(family),given:fmt(givenName),full:display(family,givenName),choices,alternatives:choices.filter(x=>x!==family).map(x=>display(x,givenName))};
}
if(typeof module!=='undefined'&&module.exports){module.exports={convert,parts,split,surnameOptions};return;}
for(const root of document.querySelectorAll('.sw-calculator[data-sw-tool="korean-name-romanizer"]')){
 if(root.dataset.ready)continue;
 root.dataset.ready='1';
 const q=s=>root.querySelector(s),name=q('[name=fullname]'),length=q('[name=surname-length]'),choice=q('[name=surname-choice]'),order=q('[name=order]'),sep=q('[name=separator]'),letterCase=q('[name=letter-case]'),error=q('.sw-error'),status=q('.sw-status'),copy=q('.sw-copy'),outputs=[...root.querySelectorAll('output')];
 let result='',lastSurname='';
 function run(){
  try{
   const [surname]=split(name.value,Number(length.value));
   if(surname!==lastSurname||!choice.options.length){
    const opts=surnameOptions(surname);
    choice.replaceChildren(...opts.map(t=>{const o=document.createElement('option');o.value=t;o.textContent=t;return o;}));
    lastSurname=surname;
   }
   const r=convert(name.value,Number(length.value),choice.value,order.value,sep.value,letterCase.value);
   outputs[0].textContent=r.full;outputs[1].textContent=r.surname;outputs[2].textContent=r.given;outputs[3].textContent=r.alternatives.join(' / ')||'추가 성씨 후보 없음';
   error.hidden=true;copy.disabled=false;choice.disabled=false;result=r.full;
   status.textContent='변환했습니다. 실제 여권 표기는 기존 서류와 대조하세요.';
  }catch(e){
   error.textContent=e.message;error.hidden=false;status.textContent='입력값을 확인하세요.';
   outputs.forEach(o=>o.textContent='—');copy.disabled=true;choice.disabled=true;result='';lastSurname='';
  }
 }
 name.addEventListener('input',e=>{if(!e.isComposing)run();});
 name.addEventListener('compositionend',run);
 name.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();run();}});
 for(const f of [length,choice,order,sep,letterCase])f.addEventListener('change',run);
 q('.sw-calculate').addEventListener('click',run);
 q('.sw-reset').addEventListener('click',()=>{name.value='김민수';length.value='1';order.value='surname-first';sep.value='';letterCase.value='title';lastSurname='';run();});
 copy.addEventListener('click',async()=>{if(!result)return;try{await navigator.clipboard.writeText(result);status.textContent='영문 이름을 복사했습니다.';}catch{status.textContent='복사 권한이 없어 결과를 직접 선택해 복사하세요.';}});
 run();
}
})();
