/* 계산콕 추가 기능: 한국은행 기준금리 자동 반영
   - 매일 아침 알림 작업이 기준금리 변동을 확인해 rate.json(GitHub Pages)을 고치면, 계산콕을 여는 순간 새 금리로 전환율이 바뀐다. */
(function () {
  var URL_RATE = 'https://meander21c-jpg.github.io/store/kit/rate.json';
  function apply(j) {
    var b = document.getElementById('base');
    if (!b || !j || !(+j.baseRate > 0)) return;
    var r = String(+j.baseRate);
    var lab = b.closest('label') || b.parentElement;
    if (lab) {
      var w = document.createTreeWalker(lab, NodeFilter.SHOW_TEXT), n;
      while ((n = w.nextNode())) { if (/\(\d{4}-\d{2}-\d{2} 기준\)/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/\(\d{4}-\d{2}-\d{2} 기준\)/, '(' + (j.decided || '') + ' 결정 · 자동)'); }
    }
    if (b.dataset.autoSet !== r && (+b.value !== +r)) {
      b.value = r;
      b.dispatchEvent(new Event('input', { bubbles: true }));
      b.dispatchEvent(new Event('change', { bubbles: true }));
    }
    b.dataset.autoSet = r;
    var tip = document.getElementById('rateAutoTip');
    if (!tip) { tip = document.createElement('div'); tip.id = 'rateAutoTip'; tip.style.cssText = 'font-size:12px;color:#0B843A;margin-top:4px'; (lab || b).insertAdjacentElement('afterend', tip); }
    tip.textContent = '✓ 한국은행 기준금리 연 ' + r + '% 자동 반영 (' + (j.source || j.decided || '') + ')';
  }
  function start() {
    if (!document.getElementById('base')) return setTimeout(start, 300);
    fetch(URL_RATE + '?t=' + Math.floor(Date.now() / 3600000), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(apply)
      .catch(function () {});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
