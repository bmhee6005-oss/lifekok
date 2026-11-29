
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
var SALE=[[50000000,0.006,250000],[200000000,0.005,800000],[900000000,0.004,0],[1200000000,0.005,0],[1500000000,0.006,0],[Infinity,0.007,0]];
var LEASE=[[50000000,0.005,200000],[100000000,0.004,300000],[600000000,0.003,0],[1200000000,0.004,0],[1500000000,0.005,0],[Infinity,0.006,0]];
function pick(tbl,amount){
  for(var i=0;i<tbl.length;i++){ if(amount<tbl[i][0]) return tbl[i]; }
  return tbl[tbl.length-1];
}
function run(){
  var type=document.getElementById('b-type').value;
  var kind=document.getElementById('b-kind').value;
  var tax=document.getElementById('b-tax').value;
  var amount=0, detail='';
  if(type==='wolse'){
    var dep=cnum('b-dep'), rent=cnum('b-rent');
    var gas=dep+rent*100;
    if(gas<50000000){ gas=dep+rent*70; detail='보증금 '+cwon(dep)+'원 + 월세 '+cwon(rent)+'원 × 70 = '+cwon(gas)+'원 (보증금+월세×100이 5천만 원 미만이라 ×70을 적용)'; }
    else { detail='보증금 '+cwon(dep)+'원 + 월세 '+cwon(rent)+'원 × 100 = '+cwon(gas)+'원'; }
    amount=gas;
  }else{
    amount=cnum('b-amount');
    detail=(type==='sale'?'매매 거래금액 ':'전세 거래금액 ')+cwon(amount)+'원';
  }
  var rate=0, limit=0, label='';
  if(kind==='house'){
    var r=pick(type==='sale'?SALE:LEASE, amount);
    rate=r[1]; limit=r[2]; label='주택 '+(type==='sale'?'매매·교환':'임대차');
  }else if(kind==='officetel'){
    rate=type==='sale'?0.005:0.004; limit=0; label='주거용 오피스텔(전용 85㎡ 이하·설비 요건 충족)';
  }else{
    rate=0.009; limit=0; label='오피스텔 요건 미충족·상가·토지 등(9‰ 이내 협의)';
  }
  var cap=amount*rate;
  var capped=false;
  if(limit>0&&cap>limit){ cap=limit; capped=true; }
  var agreed=cnum('b-agreed');
  var raw = agreed>0 ? amount*agreed/100 : cap;
  var use = agreed>0 ? Math.min(raw, cap) : cap;
  var overCap = agreed>0 && raw > cap+0.5;
  var appliedRate = amount>0 ? use/amount*100 : 0;
  var vat = tax==='general' ? Math.floor(use*0.1) : 0;
  cset('br-amount', cwon(amount)+'원');
  cset('br-detail', detail);
  cset('br-label', label);
  cset('br-rate', appliedRate.toFixed(2)+'%');
  cset('br-cap', cwon(Math.floor(cap))+'원'+(capped?' (한도액 적용)':''));
  cset('br-use', cwon(Math.floor(use))+'원');
  cset('br-vat', vat>0?cwon(vat)+'원':'없음 (간이과세자·면세)');
  cset('br-total', cwon(Math.floor(use)+vat)+'원');
  cset('br-both', cwon(Math.floor(use)+vat)+'원씩');
  cset('br-both-label', type==='sale' ? '매도인·매수인 각각' : '임대인·임차인 각각');
  var stat = '법정 상한 요율 '+(rate*100).toFixed(1)+'%';
  if(agreed>0){
    if(overCap){
      cset('br-note', '협의 요율 '+agreed.toFixed(2)+'%를 넣었지만 '+(capped?'한도액·법정 상한':'법정 상한')+'('+cwon(Math.floor(cap))+'원)을 초과해 상한액이 적용되었습니다. 실제 적용 요율은 '+appliedRate.toFixed(2)+'%입니다.');
    }else{
      cset('br-note', '협의 요율 '+agreed.toFixed(2)+'%를 적용했습니다. '+stat+'('+cwon(Math.floor(cap))+'원) 이내입니다.');
    }
  }else{
    cset('br-note', '법정 상한액입니다. '+stat+' 기준이며, 실제 금액은 이 안에서 중개사와 협의해 정합니다.');
  }
}
var ids=['b-type','b-kind','b-tax','b-dep','b-rent','b-amount','b-agreed'];
for(var i=0;i<ids.length;i++){var e=document.getElementById(ids[i]); if(e){e.addEventListener('input',run);e.addEventListener('change',run);}}
function toggle(){
  var t=document.getElementById('b-type').value;
  document.getElementById('b-monthly').style.display = (t==='wolse')?'':'none';
  document.getElementById('b-lump').style.display = (t==='wolse')?'none':'';
  run();
}
document.getElementById('b-type').addEventListener('change',toggle);
toggle();
})();
