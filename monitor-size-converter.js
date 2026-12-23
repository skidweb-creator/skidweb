(()=>{'use strict';
const LIMIT=1e9, C=2.54;
function positive(n){if(!Number.isFinite(n)||n<=0||n>LIMIT)throw Error('모든 값은 0보다 크고 10억 이하여야 합니다.');return n;}
function fromInches(inches,a,b){positive(inches);positive(a);positive(b);const d=inches*C,r=Math.hypot(a,b);return {inches,diagonal:d,width:d*a/r,height:d*b/r,ratio:a/b};}
function fromDimensions(width,height){positive(width);positive(height);const d=Math.hypot(width,height);return {inches:d/C,diagonal:d,width,height,ratio:width/height};}
function parse(v){const s=v.trim().replace(/,/g,'');if(!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(s))throw Error('숫자를 정확히 입력하세요.');return positive(Number(s));}
if(typeof module!=='undefined'&&module.exports){module.exports={fromInches,fromDimensions,parse};return;}
const fmt=n=>n.toLocaleString('ko-KR',{minimumFractionDigits:2,maximumFractionDigits:2});
for(const root of document.querySelectorAll('.sw-calculator[data-sw-tool="monitor-size-converter"]')){
 if(root.dataset.ready)continue;root.dataset.ready='1';
 const q=s=>root.querySelector(s),input=n=>q('[name="'+n+'"]'),mode=input('mode'),ratio=input('ratio'),inch=input('inch'),rw=input('rw'),rh=input('rh'),width=input('width'),height=input('height'),error=q('.sw-error'),status=q('.sw-status'),copy=q('.sw-copy'),outs=[...root.querySelectorAll('output')],fields=[inch,rw,rh,width,height];
 let result='';
 function run(){
  const direct=mode.value==='inch',custom=ratio.value==='custom';
  for(const e of root.querySelectorAll('[data-ms-mode]'))e.hidden=e.dataset.msMode!==(direct?'inch':'size');
  for(const e of root.querySelectorAll('[data-ms-custom]'))e.hidden=!(direct&&custom);
  try{
   let r;
   if(direct){let a,b;if(custom){a=parse(rw.value);b=parse(rh.value);}else{[a,b]=ratio.value.split(':').map(Number);}r=fromInches(parse(inch.value),a,b);}
   else if(mode.value==='size'){r=fromDimensions(parse(width.value),parse(height.value));}
   else throw Error('변환 방향을 선택하세요.');
   const f=[direct?fmt(r.width)+' × '+fmt(r.height)+' cm':fmt(r.inches)+'인치',fmt(r.width)+' cm',fmt(r.height)+' cm',fmt(r.inches)+'인치',fmt(r.diagonal)+' cm',fmt(r.ratio)+':1'];
   outs.forEach((o,i)=>o.textContent=f[i]);error.hidden=true;copy.disabled=false;status.textContent='변환 완료 · 화면 영역 기준, 소수점 둘째 자리 반올림';
   result=['화면 가로: '+f[1],'화면 세로: '+f[2],'대각선: '+f[3]+' ('+f[4]+')','화면비: '+f[5]].join('\n');
  }catch(e){outs.forEach(o=>o.textContent='—');error.textContent=e.message;error.hidden=false;copy.disabled=true;status.textContent='입력값을 확인하세요.';result='';}
 }
 for(const el of fields){
  el.addEventListener('input',()=>{const old=el.value,pos=el.selectionStart,tail=old.slice(pos).replace(/,/g,'').length,s=old.replace(/,/g,'');if(/^\d*(?:\.\d*)?$/.test(s)){const p=s.split('.');p[0]=p[0].replace(/\B(?=(\d{3})+(?!\d))/g,',');el.value=p.join('.');let i=el.value.length,k=tail;while(i>0&&k>0){if(el.value[--i]!==',')k--;}el.setSelectionRange(i,i);}run();});
  el.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();run();}});
 }
 for(const e of [mode,ratio])e.addEventListener('change',run);
 q('.sw-calculate').addEventListener('click',run);
 q('.sw-reset').addEventListener('click',()=>{mode.value='inch';ratio.value='16:9';inch.value='27';rw.value='3,440';rh.value='1,440';width.value='59.77';height.value='33.62';run();});
 copy.addEventListener('click',async()=>{if(!result)return;try{await navigator.clipboard.writeText(result);status.textContent='변환 결과를 복사했습니다.';}catch{status.textContent='복사 권한이 없어 결과를 직접 선택해 복사하세요.';}});
 run();
}
})();
