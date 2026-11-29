
(function(){
  var box=document.getElementById('finder');
  if(!box) return;
  var root=box.getAttribute('data-root')||'';
  var selSido=document.getElementById('f-sido'), selSg=document.getElementById('f-sg'),
      q=document.getElementById('f-q'), list=document.getElementById('results'),
      count=document.getElementById('resultCount'), pager=document.getElementById('pager'),
      chips=box.querySelectorAll('.chip');
  var data=[], sido='', sg='', lease='', kw='', page=1, PER=30;
  var LEASE_GROUPS={'전체':'','임대':['건설임대','매입임대'],'건설임대':'건설임대','매입임대':'매입임대','분양':'분양단지'};
  function fetchData(){
    fetch(root+'data/complexes.json').then(function(r){return r.json()}).then(function(d){
      data=d; fillSido(); render();
    }).catch(function(){ count.textContent='검색 데이터를 불러오지 못했습니다. 잠시 후 새로고침해 주세요.'; });
  }
  function fillSido(){
    var m={}; data.forEach(function(x){ if(x.s) m[x.s]=1; });
    Object.keys(m).sort(function(a,b){return SIDO_RANK[a]-SIDO_RANK[b];}).forEach(function(s){
      var o=document.createElement('option'); o.value=s; o.textContent=s; selSido.appendChild(o);
    });
  }
  var SIDO_RANK={'서울특별시':1,'부산광역시':2,'대구광역시':3,'인천광역시':4,'대전광역시':5,'울산광역시':6,'세종특별자치시':7,'경기도':8,'강원특별자치도':9,'충청북도':10,'충청남도':11,'전북특별자치도':12,'전남광주통합특별시':13,'경상북도':14,'경상남도':15,'제주특별자치도':16};
  function fillSg(){
    selSg.innerHTML='<option value="">전체</option>';
    var m={}; data.forEach(function(x){ if((!sido||x.s===sido)&&x.g) m[x.g]=1; });
    Object.keys(m).sort().forEach(function(g){
      var o=document.createElement('option'); o.value=g; o.textContent=g; selSg.appendChild(o);
    });
  }
  function match(x){
    if(sido&&x.s!==sido) return false;
    if(sg&&x.g!==sg) return false;
    if(lease){ var L=LEASE_GROUPS[lease]; if(Array.isArray(L)){ if(L.indexOf(x.l)<0) return false; } else if(x.l!==L) return false; }
    if(kw){ var t=(x.n+' '+x.a+' '+(x.g||'')+' '+(x.l||'')+' '+(x.h||'')).toLowerCase(); if(t.indexOf(kw.toLowerCase())<0) return false; }
    return true;
  }
  function render(){
    var rows=data.filter(match).sort(function(a,b){ return (a.x||0)-(b.x||0) || (b.u||0)-(a.u||0) || a.n.localeCompare(b.n,'ko'); });
    count.textContent='검색 결과 '+rows.length.toLocaleString()+'건'+(rows.length?' · 세대수 합계 '+rows.reduce(function(a,b){return a+(b.u||0)},0).toLocaleString()+'세대':'');
    var pages=Math.max(1,Math.ceil(rows.length/PER)); if(page>pages) page=pages;
    var slice=rows.slice((page-1)*PER,page*PER);
    var h='<div class="table-wrap"><table><thead><tr><th>단지명</th><th>지역</th><th>임대유형</th><th class="num">세대수</th><th>준공</th></tr></thead><tbody>';
    slice.forEach(function(x){
      h+='<tr><td><a href="'+root+'complex/'+x.c+'/">'+esc(x.n)+'</a></td><td>'+esc(x.s||'')+' '+esc(x.g||'')+'</td><td>'+esc(x.l||'')+'</td><td class="num">'+(x.u?x.u.toLocaleString():'-')+'</td><td>'+esc(x.b||'-')+'</td></tr>';
    });
    h+='</tbody></table></div>';
    list.innerHTML=h;
    pager.innerHTML='';
    if(pages>1){
      var start=Math.max(1,page-4), end=Math.min(pages,start+8);
      for(var p=start;p<=end;p++){
        var b=document.createElement('button'); b.textContent=p; if(p===page) b.className='on';
        (function(pp){b.onclick=function(){page=pp;render();window.scrollTo({top:box.offsetTop-70,behavior:'smooth'})}})(p);
        pager.appendChild(b);
      }
    }
  }
  function esc(s){return String(s||'').replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
  selSido.addEventListener('change',function(){sido=selSido.value; sg=''; fillSg(); page=1; render();});
  selSg.addEventListener('change',function(){sg=selSg.value; page=1; render();});
  q.addEventListener('input',function(){kw=q.value.trim(); page=1; render();});
  Array.prototype.forEach.call(chips,function(c){
    c.addEventListener('click',function(){
      Array.prototype.forEach.call(chips,function(o){o.classList.remove('on')});
      c.classList.add('on'); lease=c.getAttribute('data-lease'); page=1; render();
    });
  });
  function applyQuery(){
    var p=new URLSearchParams(location.search);
    if(p.get('sido')&&SIDO_RANK[p.get('sido')]){ sido=p.get('sido'); selSido.value=sido; fillSg(); }
    if(p.get('sg')||p.get('sigungu')){ sg=p.get('sg')||p.get('sigungu'); selSg.value=sg; }
    if(p.get('q')){ kw=p.get('q'); q.value=kw; }
    if(p.get('lease')){ lease=p.get('lease');
      Array.prototype.forEach.call(chips,function(o){o.classList.toggle('on',o.getAttribute('data-lease')===lease)});
    }
  }
  var _fillSido=fillSido; fillSido=function(){ _fillSido(); applyQuery(); };
  fetchData();
})();
