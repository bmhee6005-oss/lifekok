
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
var T=window.__TAX2026;
function f10(n){return Math.floor(n/10+1e-9)*10;}
function incomeTax(w,fam,kids){
  var base=0;
  if(w>=770000){
    var k=Math.floor(w/1000);
    if(k<10000){
      var idx = k<1500 ? Math.floor((k-770)/5) : (k<3000 ? 146+Math.floor((k-1500)/10) : 296+Math.floor((k-3000)/20));
      var r=T.rows[idx];
      base = fam<=11 ? r[fam-1] : r[10]-(r[9]-r[10])*(fam-11);
    }else{
      var b = T.row10000[fam<=11?fam-1:10];
      if(fam>11) b = b-(T.row10000[9]-T.row10000[10])*(fam-11);
      var e=w-10000000;
      if(e<=4000000) base=b+e*0.98*0.35+25000;
      else if(e<=8000000) base=b+1397000+(e-4000000)*0.98*0.38;
      else if(e<=10000000) base=b+6610600+(e-8000000)*0.98*0.40;
      else if(e<=15000000) base=b+7394600+(e-10000000)*0.40;
      else if(e<=57000000) base=b+13394600+(e-15000000)*0.42;
      else base=b+31034600+(e-57000000)*0.45;
    }
  }
  var kd = kids<=0?0:(kids===1?T.kid[1]:(kids===2?T.kid[2]:T.kid[2]+(kids-2)*T.kid[3]));
  return Math.max(0,f10(base-kd));
}
function run(){
  var mode=document.getElementById('s-mode').value;
  var pay=cnum('s-pay'), nontax=cnum('s-nontax');
  var fam=Math.max(1,Math.round(cnum('s-fam'))), kids=Math.max(0,Math.round(cnum('s-kids')));
  if(kids>fam-1) kids=Math.max(0,fam-1);
  var gross = mode==='year' ? Math.floor(pay/12) : Math.floor(pay);
  var taxable = Math.max(0, gross-nontax);
  if(gross<=0){
    cset('r-gross','0'); cset('r-net','0'); cset('r-deduct','0'); cset('r-rate','0.0%');
    cset('r-pen','0'); cset('r-health','0'); cset('r-care','0'); cset('r-emp','0');
    cset('r-tax','0'); cset('r-local','0'); cset('r-taxable','0'); cset('r-year','0');
    document.getElementById('r-note').textContent='급여를 입력하면 4대보험·소득세를 빼고 실수령액을 계산합니다.';
    return;
  }
  var pb = Math.min(Math.max(Math.floor(taxable/1000)*1000, 410000), 6590000);
  var pen = f10(pb*0.0475);
  var health = Math.min(Math.max(f10(taxable*0.03595), 10080), 4591740);
  var care = f10(health*0.9448/7.19);
  var emp = f10(taxable*0.009);
  var itax = incomeTax(taxable, fam, kids);
  var ltax = f10(itax/10);
  var deduct = pen+health+care+emp+itax+ltax;
  var net = gross-deduct;
  if(net<0) net=0;
  cset('r-gross', cwon(gross));
  cset('r-net', cwon(net));
  cset('r-deduct', cwon(deduct));
  cset('r-rate', (gross>0?(Math.min(deduct/gross*100,100)).toFixed(1):'0.0')+'%');
  cset('r-pen', cwon(pen)); cset('r-health', cwon(health)); cset('r-care', cwon(care));
  cset('r-emp', cwon(emp)); cset('r-tax', cwon(itax)); cset('r-local', cwon(ltax));
  cset('r-taxable', cwon(taxable));
  cset('r-year', cwon(net*12));
  var note=document.getElementById('r-note');
  if(net===0 && gross<31000){ note.textContent='건강보험·국민연금 하한액이 급여보다 커서 공제 후 금액이 0원으로 표시됩니다.'; }
  else if(gross<1060000){ note.textContent='월 과세 급여가 106만 원 미만이라 근로소득세가 0원으로 계산됩니다.'; }
  else if(kids>0){ note.textContent='8세 이상 20세 이하 자녀 '+kids+'명 공제('+cwon(kids===1?T.kid[1]:(kids===2?T.kid[2]:T.kid[2]+(kids-2)*T.kid[3]))+'원)를 반영했습니다.'; }
  else { note.textContent='부양가족은 본인을 포함해 셉니다. 자녀 수는 8세 이상 20세 이하만 넣습니다.'; }
}
var ids=['s-mode','s-pay','s-nontax','s-fam','s-kids'];
for(var i=0;i<ids.length;i++){
  var e=document.getElementById(ids[i]);
  if(e){ e.addEventListener('input',run); e.addEventListener('change',run); }
}
run();
})();
