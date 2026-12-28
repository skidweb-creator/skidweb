(() => {
  'use strict';
  const SDK='https://t1.kakaocdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js';
  let sdkPromise;
  function getSDK() {
    if (typeof window.kakao?.Postcode === 'function') return Promise.resolve(window.kakao.Postcode);
    if (sdkPromise) return sdkPromise;
    sdkPromise = new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src=SDK; script.async=true;
      const timer=setTimeout(()=>fail(),15000);
      function fail(){
        clearTimeout(timer);script.remove();reject(new Error('주소 검색 서비스를 불러오지 못했습니다.'));
      }
      script.onload=()=>{
        clearTimeout(timer);
        if(typeof window.kakao?.Postcode==='function')resolve(window.kakao.Postcode);
        else fail();
      };
      script.onerror=fail;
      document.head.appendChild(script);
    }).catch(err=>{sdkPromise=null;throw err;});
    return sdkPromise;
  }
  const trim=v=>typeof v==='string'?v.trim():'';
  function selectAddress(data) {
    const requested=data.userSelectedType;
    const primary=data.addressType==='J'?'J':data.addressType==='R'?'R':'';
    const road={kr:trim(data.roadAddress),en:trim(data.roadAddressEnglish)};
    const lot={kr:trim(data.jibunAddress),en:trim(data.jibunAddressEnglish)};
    let type=primary,kr=trim(data.address),en=trim(data.addressEnglish);
    if(requested==='R' && road.kr && road.en){type='R';({kr,en}=road);}
    else if(requested==='J' && lot.kr && lot.en){type='J';({kr,en}=lot);}
    else if(primary==='R'){kr=kr||road.kr;en=en||road.en;}
    else if(primary==='J'){kr=kr||lot.kr;en=en||lot.en;}
    const zip=trim(data.zonecode);
    return {kr,en,zip:/^\d{5}$/.test(zip)?zip:'',type};
  }
  function composeAddress(base,building,unit,extra){
    const detail=[];
    if(building)detail.push('Bldg. '+building);
    if(unit)detail.push('Unit '+unit);
    if(extra)detail.push(extra);
    const street=base.en.replace(/,\s*(?:Republic of Korea|South Korea|Korea)\s*$/i,'');
    return [...detail,street,base.zip,'Republic of Korea'].filter(Boolean).join(', ');
  }
  function init(root){
    if(root.dataset.swAddressReady)return;
    const get=s=>root.querySelector(s);
    const query=get('[data-sw-address-query]'),search=get('[data-sw-address-search]'),close=get('[data-sw-address-close]'),
      panel=get('[data-sw-address-panel]'),frame=get('[data-sw-address-frame]'),kr=get('[data-sw-address-kr]'),
      zip=get('[data-sw-address-zip]'),english=get('[data-sw-address-english]'),building=get('[data-sw-address-building]'),
      unit=get('[data-sw-address-unit]'),extra=get('[data-sw-address-extra]'),output=get('[data-sw-address-output]'),
      copy=get('[data-sw-address-copy]'),reset=get('[data-sw-address-reset]'),status=get('.sw-status');
    if(![query,search,close,panel,frame,kr,zip,english,building,unit,extra,output,copy,reset,status].every(Boolean))return;
    root.dataset.swAddressReady='1';
    let selected=null,generation=0,revision=0;
    function hideSearch(){
      generation++; panel.hidden=true;panel.style.display='none';frame.replaceChildren();search.disabled=false;
    }
    function render(msg){
      revision++;
      output.value='';copy.disabled=true;
      if(!selected){status.textContent=msg||'주소 검색 버튼을 눌러 실제 주소를 선택하세요.';return;}
      if(!selected.en){status.textContent='선택한 주소의 영문 정보가 없습니다. 다른 검색 결과를 선택하세요.';return;}
      if(!selected.zip){status.textContent='우편번호를 확인할 수 없습니다. 다른 주소를 선택해 주세요.';return;}
      const b=building.value.trim(),u=unit.value.trim(),e=extra.value.trim();
      if((b&&!/^[A-Za-z0-9-]+$/.test(b))||(u&&!/^[A-Za-z0-9-]+$/.test(u))){
        status.textContent='동·호 입력란에는 숫자, 영문 또는 붙임표만 사용하세요.';return;
      }
      if(e&&!/^[A-Za-z0-9 ,.'()#\/-]+$/.test(e)){
        status.textContent='추가 상세주소는 영문과 숫자로 입력하세요.';return;
      }
      output.value=composeAddress(selected,b,u,e);
      copy.disabled=false;
      status.textContent=msg||'영문 주소가 생성되었습니다. 배송지의 상세주소를 확인하세요.';
    }
    async function openSearch(){
      hideSearch();const token=generation;
      search.disabled=true;status.textContent='주소 검색 서비스를 불러오는 중입니다.';
      try{
        const Postcode=await getSDK();
        if(token!==generation)return;
        panel.hidden=false;panel.style.display='block';frame.style.height='450px';
        const widget=new Postcode({
          width:'100%',height:'100%',
          onresize:size=>{
            if(token===generation && Number.isFinite(Number(size.height)))frame.style.height=Math.max(300,Number(size.height))+'px';
          },
          oncomplete:data=>{
            if(token!==generation)return;
            selected=selectAddress(data);hideSearch();
            kr.value=selected.kr;zip.value=selected.zip;english.value=selected.en;
            building.value=unit.value=extra.value='';render();building.focus();
          }
        });
        widget.embed(frame,{q:query.value.trim(),autoClose:true});
        status.textContent='검색 결과에서 실제 주소를 선택하세요.';
      }catch(_){
        if(token!==generation)return;
        hideSearch();render('주소 검색을 열지 못했습니다. 네트워크 상태를 확인하고 다시 시도하세요.');
      }
    }
    search.addEventListener('click',openSearch);
    query.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();if(!search.disabled)void openSearch();}});
    close.addEventListener('click',()=>{hideSearch();render('주소 검색을 닫았습니다.');});
    [building,unit,extra].forEach(el=>el.addEventListener('input',()=>render()));
    reset.addEventListener('click',()=>{
      hideSearch();selected=null;
      [query,kr,zip,english,building,unit,extra,output].forEach(el=>el.value='');
      render('초기화되었습니다.');query.focus();
    });
    copy.addEventListener('click',async()=>{
      const value=output.value,version=revision;if(!value)return;
      let ok=false;
      try{if(window.isSecureContext&&navigator.clipboard){await navigator.clipboard.writeText(value);ok=true;}}catch(_){}
      if(!ok&&version===revision){output.focus();output.select();try{ok=document.execCommand('copy');}catch(_){}}
      if(version===revision)status.textContent=ok?'영문 주소를 복사했습니다.':'결과가 선택되었습니다. 직접 복사해 주세요.';
    });
    hideSearch();render();
  }
  function start(){document.querySelectorAll('[data-sw-tool="english-address-converter"]').forEach(init);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
