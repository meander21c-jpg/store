/* 영수콕·계산콕 추가 기능: 법정 기준(경기도 중개보수 요율·최우선변제) 자동 반영
   기준 파일 https://meander21c-jpg.github.io/store/kit/rules.json 을 열 때마다 읽는다.
   기준이 바뀌면 아침 알림 작업이 이 파일만 고치므로, 사이트를 다시 배포하지 않아도 새 기준이 적용된다. */
(function () {
  var URL_RULES = 'https://meander21c-jpg.github.io/store/kit/rules.json';
  var R = null;
  var won = function (n) { return Math.round(n).toLocaleString('ko-KR') + '원'; };
  var num = function (s) { return +String(s || '').replace(/[^\d]/g, '') || 0; };
  function capOf(kind, deposit, rent) {
    var f = R.fee, amt = deposit, mul;
    if (kind === 'sale') return tier(f.houseSale, deposit);
    if (rent > 0) { amt = deposit + rent * f.monthlyMultiplier; if (amt < f.smallThreshold) amt = deposit + rent * f.monthlyMultiplierSmall; }
    var t = tier(f.houseLease, amt); t.base = amt; return t;
  }
  function tier(T, amt) {
    for (var i = 0; i < T.length; i++) { var up = T[i][0]; if (up === null || amt < up) { var fee = amt * T[i][1]; if (T[i][2]) fee = Math.min(fee, T[i][2]); return { rate: T[i][1], limit: T[i][2], fee: Math.floor(fee), base: amt }; } }
  }
  function field(re) {
    var out = null;
    document.querySelectorAll('label').forEach(function (l) { if (out) return; var c = l.control || l.querySelector('input,select,textarea'); if (!c) { var nx = l.nextElementSibling; if (nx && /^(INPUT|SELECT|TEXTAREA)$/.test(nx.tagName)) c = nx; } if (c && re.test(l.textContent)) out = c; });
    return out;
  }
  function panel() {
    var box = document.getElementById('rulesPanel');
    if (box) return box;
    box = document.createElement('div'); box.id = 'rulesPanel';
    box.style.cssText = 'margin:12px 0;padding:10px 12px;border:1px solid #cfe3d6;border-radius:10px;background:#f4faf6;font-size:13.5px;line-height:1.6';
    var st = document.createElement('style'); st.textContent = '@media print{#rulesPanel{display:none!important}}'; document.head.appendChild(st);
    var host = document.querySelector('main') || document.body; host.insertBefore(box, host.firstChild.nextSibling);
    return box;
  }
  function render() {
    if (!R) return;
    var box = panel(), pr = R.priority.regions.filter(function (r) { return r.ansan; })[0];
    var h = '<b>📏 법정 기준 (자동 반영 · ' + R.updated + ')</b>';
    var kindSel = document.getElementById('kind'), deal = document.getElementById('deal');
    var amtEl = field(/이번에 받은 금액/), depEl = field(/보증금 총액/);
    if (kindSel && kindSel.value === '중개보수' && depEl) {
      var dep = num(depEl.value) || 0, sale = deal && deal.value === '매매';
      if (dep) {
        var c = capOf(sale ? 'sale' : 'lease', dep, 0), got = amtEl ? num(amtEl.value) : 0, capVat = Math.floor(c.fee * 1.1);
        h += '<div>중개보수 상한(경기도, 주택 ' + (sale ? '매매' : '임대차') + '): 거래금액 ' + won(c.base) + ' × ' + (c.rate * 1000) + '/1000' + (c.limit ? ' (한도 ' + won(c.limit) + ')' : '') + ' = <b>' + won(c.fee) + '</b> · 부가세 포함 ' + won(capVat) + '</div>';
        if (got && got > capVat) h += '<div style="color:#b91c1c;font-weight:700">⚠ 받은 금액 ' + won(got) + '이 상한(부가세 포함 ' + won(capVat) + ')을 넘습니다. 월세면 보증금+월세×100으로 다시 계산해 확인하세요.</div>';
      } else h += '<div>보증금(거래금액)을 넣으면 경기도 요율로 중개보수 상한을 계산해 보여 줍니다.</div>';
    }
    if (pr) h += '<div>최우선변제(안산): 보증금 <b>' + won(pr.limit) + ' 이하</b> 소액임차인 → 최대 <b>' + won(pr.amount) + '</b> (' + R.priority.effective + ' 시행 기준, 그 전 담보물권은 종전 기준)</div>';
    h += '<div style="font-size:12px;color:#557">출처: ' + R.fee.source + ' / ' + R.priority.source + '</div>';
    box.innerHTML = h;
  }
  function start() {
    fetch(URL_RULES + '?t=' + Math.floor(Date.now() / 3600000), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { if (!j) return; R = j; window.KIT_RULES = j; render(); document.addEventListener('input', function () { setTimeout(render, 50); }, true); document.addEventListener('change', function () { setTimeout(render, 50); }, true); })
      .catch(function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
