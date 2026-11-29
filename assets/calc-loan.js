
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
function run(){
  var P=cnum('l-amount'), rate=cnum('l-rate')/100, unit=document.getElementById('l-unit').value;
  var term=cnum('l-term'); var n=Math.round(unit==='year'?term*12:term);
  var grace=Math.round(cnum('l-grace'));
  var way=document.getElementById('l-way').value;
  if(n<=0){
    cset('lr-first','0'); cset('lr-last','0'); cset('lr-int','0'); cset('lr-total','0'); cset('lr-count','0');
    cset('lr-rows',''); cset('lr-yearly','');
    cset('lr-grace-txt','대출 기간을 1개월 이상 입력하면 상환 스케줄을 계산합니다.');
    return;
  }
  n=Math.min(n,600); if(grace>=n) grace=Math.max(0,n-1);
  var i=rate/12, rows=[], bal=P, totalInt=0, totalPay=0, amort=n-grace;
  var m0=0;
  if(way==='equal'){ m0 = i>0 ? P*i*Math.pow(1+i,amort)/(Math.pow(1+i,amort)-1) : P/amort; }
  for(var m=1;m<=n;m++){
    var interest=0, principal=0, pay=0;
    interest = bal*i;
    if(m<=grace){
      pay=interest;
    }else if(way==='equal'){
      pay=m0; principal=pay-interest;
    }else if(way==='principal'){
      principal=P/amort; pay=principal+interest;
    }else{
      if(m<n){ pay=interest; } else { principal=bal; pay=principal+interest; }
    }
    if(principal>bal) principal=bal;
    if(m===n && way!=='bullet'){ /* 마지막 회차 잔액 정리 */ }
    bal = bal-principal;
    if(Math.abs(bal)<0.5) bal=0;
    totalInt+=interest; totalPay+=pay;
    rows.push([m,pay,principal,interest,bal]);
  }
  // 위 계산에서 반올림 오차가 남으면 마지막 회차에서 정리
  var capt = way==='equal' ? (grace>0?'월 납입액(거치 종료 후)':'매달 같은 납입액')
           : (way==='principal' ? '첫 달 납입액(이후 매달 감소)' : '매달 내는 이자(만기에 원금)');
  cset('lr-cap', capt);
  cset('lr-first', cwon(rows[Math.min(grace,rows.length-1)][1]));
  cset('lr-last', cwon(rows[rows.length-1][1]));
  cset('lr-int', cwon(totalInt));
  cset('lr-total', cwon(totalPay));
  cset('lr-count', cwon(n));
  cset('lr-grace-txt', grace>0 ? ('거치 '+grace+'개월 동안 이자만 냅니다.') : '거치기간 없이 첫 달부터 원금을 갚습니다.');
  // 연차 요약
  var yearly=[], yInt=0, yPri=0, yPay=0, cnt=0;
  for(var k=0;k<rows.length;k++){
    yInt+=rows[k][3]; yPri+=rows[k][2]; yPay+=rows[k][1]; cnt++;
    if(cnt%12===0||k===rows.length-1){ yearly.push([Math.ceil((k+1)/12),yPay,yPri,yInt,rows[k][4]]); yInt=0;yPri=0;yPay=0; }
  }
  var h=['<table><thead><tr><th>연차</th><th class="num">연 납입액</th><th class="num">원금</th><th class="num">이자</th><th class="num">남은 원금</th></tr></thead><tbody>'];
  for(var a=0;a<yearly.length;a++){
    h.push('<tr><td>'+yearly[a][0]+'년</td><td class="num">'+cwon(yearly[a][1])+'</td><td class="num">'+cwon(yearly[a][2])+'</td><td class="num">'+cwon(yearly[a][3])+'</td><td class="num">'+cwon(yearly[a][4])+'</td></tr>');
  }
  h.push('</tbody></table>');
  cset('lr-yearly', h.join(''));
  // 회차 상세(첫 24회 + 더보기)
  var limit = window.__loanAll ? rows.length : Math.min(24, rows.length);
  var h2=['<table><thead><tr><th>회차</th><th class="num">납입액</th><th class="num">원금</th><th class="num">이자</th><th class="num">남은 원금</th></tr></thead><tbody>'];
  for(var b=0;b<limit;b++){
    h2.push('<tr><td>'+rows[b][0]+'</td><td class="num">'+cwon(rows[b][1])+'</td><td class="num">'+cwon(rows[b][2])+'</td><td class="num">'+cwon(rows[b][3])+'</td><td class="num">'+cwon(rows[b][4])+'</td></tr>');
  }
  h2.push('</tbody></table>');
  cset('lr-rows', h2.join(''));
  var more=document.getElementById('lr-more');
  if(more){ more.textContent = window.__loanAll ? '접기' : '전체 '+rows.length+'회 보기'; }
}
var ids=['l-amount','l-rate','l-term','l-unit','l-grace','l-way'];
for(var i=0;i<ids.length;i++){var e=document.getElementById(ids[i]); if(e){e.addEventListener('input',run);e.addEventListener('change',run);}}
var more=document.getElementById('lr-more');
if(more){ more.addEventListener('click',function(){window.__loanAll=!window.__loanAll;run();}); }
run();
})();
