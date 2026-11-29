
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
function parseDate(id){
  var e=document.getElementById(id); if(!e||!e.value) return null;
  var p=e.value.split('-'); if(p.length!==3) return null;
  return new Date(parseInt(p[0],10), parseInt(p[1],10)-1, parseInt(p[2],10));
}
function days(a,b){ return Math.round((b-a)/86400000); }
function run(){
  var s=parseDate('v-start'), e=parseDate('v-end');
  var pay=cnum('v-pay'), bonus=cnum('v-bonus'), leave=cnum('v-leave');
  if(!s||!e){
    cset('vr-days','0'); cset('vr-m3days','0'); cset('vr-avg','0'); cset('vr-added','0');
    cset('vr-sev','0원'); cset('vr-sev2','0');
    var y0=document.getElementById('vr-year'); if(y0) y0.textContent='-';
    var b0=document.getElementById('vr-badge'); if(b0){ b0.className='badge'; b0.textContent='날짜 미입력'; }
    document.getElementById('vr-notice').textContent='입사일과 퇴사일을 넣으면 재직일수와 평균임금으로 퇴직금을 계산합니다.';
    return;
  }
  var total=days(s,e)+1;
  if(total<=0){
    cset('vr-days','0'); cset('vr-m3days','0'); cset('vr-avg','0'); cset('vr-added','0');
    cset('vr-sev','0원'); cset('vr-sev2','0');
    var y1=document.getElementById('vr-year'); if(y1) y1.textContent='-';
    var b1=document.getElementById('vr-badge'); if(b1){ b1.className='badge bad'; b1.textContent='날짜 확인'; }
    document.getElementById('vr-notice').textContent='퇴사일이 입사일보다 빠릅니다. 날짜를 다시 확인해 주세요.';
    return;
  }
  var m3s=new Date(e.getFullYear(), e.getMonth()-3, e.getDate()+1);
  var m3days=days(m3s,e);
  if(m3days<=0) m3days=90;
  var added=(bonus+leave)*3/12;
  var avg=(pay+added)/m3days;
  var sev=avg*30*total/365;
  var eligible = total>=365;
  cset('vr-days', cwon(total)+'일');
  cset('vr-m3days', cwon(m3days)+'일');
  cset('vr-avg', cwon(avg)+'원');
  cset('vr-added', cwon(added)+'원');
  cset('vr-sev', eligible?cwon(Math.floor(sev))+'원':'0원');
  cset('vr-sev2', eligible?cwon(Math.floor(sev)):'0');
  var el=document.getElementById('vr-badge');
  if(el){
    if(!eligible){ el.className='badge bad'; el.textContent='1년 미만 — 지급 대상 아님'; }
    else { el.className='badge'; el.textContent='1년 이상 — 지급 대상'; }
  }
  var nt=document.getElementById('vr-notice');
  nt.textContent = eligible
    ? ('재직 '+cwon(total)+'일 기준입니다. 세전 금액이며 퇴직소득세는 따로 떼어냅니다.')
    : '계속근로기간이 1년 미만이면 법정 퇴직금 지급 대상이 아닙니다(근로자퇴직급여 보장법 제4조).';
  var y=document.getElementById('vr-year');
  if(y) y.textContent = (eligible? cwon(Math.floor(avg*30))+'원' : '-');
}
var ids=['v-start','v-end','v-pay','v-bonus','v-leave'];
for(var i=0;i<ids.length;i++){var e=document.getElementById(ids[i]); if(e){e.addEventListener('input',run);e.addEventListener('change',run);}}
run();
})();
