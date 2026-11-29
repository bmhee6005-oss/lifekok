
function cnum(id){var e=document.getElementById(id);if(!e)return 0;var v=String(e.value).replace(/[^0-9.]/g,'');if(!v)return 0;var n=parseFloat(v);return isFinite(n)?n:0;}
function cwon(n){if(!isFinite(n))n=0;return Math.round(n).toLocaleString('ko-KR');}
function c10(n){return Math.floor(n/10)*10;}
function cset(id,txt){var e=document.getElementById(id);if(e)e.innerHTML=txt;}
function cfmt(el){
  var dec = el.getAttribute('step')==='0.01';
  var pos = el.selectionStart||el.value.length;
  var head = el.value.slice(0,pos);
  var headDigits = (head.match(dec?/[\d.]/g:/[\d]/g)||[]).length;
  var raw = el.value.replace(dec?/[^\d.]/g:/[^\d]/g,'');
  if(dec){
    var ps=raw.split('.'); raw=(ps.shift()||''); if(ps.length) raw=raw+'.'+ps.join('').slice(0,2);
    ps=raw.split('.'); ps[0]=ps[0].replace(/\B(?=(\d{3})+(?!\d))/g,','); el.value=ps.join('.');
  }else{
    el.value = raw.replace(/\B(?=(\d{3})+(?!\d))/g,',');
  }
  var cnt=0, np=0;
  for(var i=0;i<el.value.length;i++){ if((dec?/[\d.]/:/[\d]/).test(el.value.charAt(i))){ cnt++; if(cnt===headDigits){ np=i+1; break; } } }
  if(headDigits===0) np=0;
  try{ el.setSelectionRange(np,np); }catch(e){}
}
function cinit(){
  var els=document.querySelectorAll('input[type=number]');
  for(var i=0;i<els.length;i++){
    (function(el){
      el.setAttribute('type','text');
      el.setAttribute('inputmode', el.getAttribute('step')==='0.01' ? 'decimal' : 'numeric');
      cfmt(el);
      el.addEventListener('input',function(){ cfmt(el); });
    })(els[i]);
  }
}

(function(){
cinit();
var CAP=5.25;
function tab(mode){
  var a=document.getElementById('rc-a'), b=document.getElementById('rc-b');
  if(a) a.style.display = mode==='A' ? '' : 'none';
  if(b) b.style.display = mode==='B' ? '' : 'none';
  var btns=document.querySelectorAll('[data-rc]');
  for(var i=0;i<btns.length;i++){ btns[i].classList.toggle('on', btns[i].getAttribute('data-rc')===mode); }
  window.__rcMode=mode; run();
}
function run(){
  var mode=window.__rcMode||'A';
  if(mode==='A'){
    var dep1=cnum('rc-dep1'), dep2=cnum('rc-dep2'), rent0=cnum('rc-rent0'), rate=cnum('rc-rate');
    if(!rate) rate=CAP;
    var moved=Math.max(0,dep1-dep2);
    var cap=Math.floor(moved*rate/100/12);
    var proposed=cnum('rc-proposed');
    cset('ra-moved', cwon(moved));
    cset('ra-cap', cwon(cap));
    cset('ra-total', cwon(rent0+cap));
    cset('ra-rate-used', rate.toFixed(2)+'%');
    var eff=cnum('rc-proposed');
    if(eff>0){
      var effRate = moved>0 ? (eff*12/moved*100) : 0;
      cset('ra-effrate', effRate.toFixed(2)+'%');
      var over = Math.floor(eff - cap);
      if(over>0){
        cset('ra-judge','<span class="bad">법정 상한보다 월 '+cwon(over)+'원 많습니다. 연 '+cwon(over*12)+'원 초과입니다.</span>');
      }else{
        cset('ra-judge','<span class="em">법정 상한 이내입니다.</span>');
      }
    }else{ cset('ra-effrate','-'); cset('ra-judge','집주인이 제시한 월세를 넣으면 상한 초과 여부를 판정합니다.'); }
    // 환산보증금: 바꾼 뒤 조건(보증금 + 늘어난 월세)을 전환율로 환산
    var conv = rate>0 ? Math.floor((dep2 + (rent0+cap)*12/(rate/100))) : 0;
    cset('ra-conv', cwon(conv));
  }else{
    var jeonse=cnum('rc-jeonse'), cash=cnum('rc-cash'), lrate=cnum('rc-lrate')/100;
    var wdep=cnum('rc-wdep'), wrent=cnum('rc-wrent');
    var loan=Math.max(0,jeonse-cash);
    var interest=Math.floor(loan*lrate/12);
    var diff=wrent-interest;
    cset('rb-loan', cwon(loan));
    cset('rb-int', cwon(interest));
    cset('rb-rent', cwon(wrent));
    cset('rb-year-int', cwon(interest*12));
    cset('rb-year-rent', cwon(wrent*12));
    if(interest===0&&wrent===0){ cset('rb-judge','금액을 입력하면 비교합니다.'); }
    else if(diff>0){ cset('rb-judge','<span class="em">전세대출 이자가 월 '+cwon(diff)+'원 적습니다.</span> 연 '+cwon(diff*12)+'원 차이입니다. (보증금 차액은 돌려받는 돈)'); }
    else if(diff<0){ cset('rb-judge','<span class="bad">월세가 월 '+cwon(-diff)+'원 적습니다.</span> 연 '+cwon(-diff*12)+'원 차이입니다.'); }
    else { cset('rb-judge','두 비용이 같습니다.'); }
    cset('rb-diff', (diff>=0?'-':'+')+cwon(Math.abs(diff)));
  }
}
var btns=document.querySelectorAll('[data-rc]');
for(var i=0;i<btns.length;i++){ btns[i].addEventListener('click',function(){ tab(this.getAttribute('data-rc')); }); }
var ids=['rc-dep1','rc-dep2','rc-rent0','rc-rate','rc-proposed','rc-jeonse','rc-cash','rc-lrate','rc-wdep','rc-wrent'];
for(var j=0;j<ids.length;j++){var e=document.getElementById(ids[j]); if(e){e.addEventListener('input',run);e.addEventListener('change',run);}}
tab('A');
})();
