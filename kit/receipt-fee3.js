/* 영수콕 추가 기능: 중개보수 영수증을 A4 한 장에 3부(임대인 교부용·임차인 교부용·개업공인중개사 보관용)로 */
(function () {
  var css = document.createElement('style');
  css.textContent =
    '.paper.fee3>.rc{zoom:.655;width:152.67%;}' +
    '.paper.fee3>.cut{height:5mm!important;min-height:0!important;margin:0!important;padding:0!important;overflow:hidden}' +
    '@media print{.paper.fee3{padding-top:8mm!important;padding-bottom:6mm!important}}';
  document.head.appendChild(css);
  var LABELS = ['(임대인 교부용)', '(임차인 교부용)', '(개업공인중개사 보관용)'];
  var busy = false, mo = null;
  function apply() {
    var p = document.querySelector('.paper'), k = document.getElementById('kind');
    if (!p || busy) return;
    busy = true;
    if (mo) mo.disconnect();
    try {
      var fee = !!k && k.value === '중개보수';
      p.classList.toggle('fee3', fee);
      var extra = p.querySelectorAll(':scope>.x3');
      if (!fee) { extra.forEach(function (e) { e.remove(); }); document.querySelectorAll('button[data-fee3]').forEach(function (b) { b.textContent = b.textContent.replace('A4 3부', 'A4 2부'); delete b.dataset.fee3; }); }
      else {
        var rcs = p.querySelectorAll(':scope>.rc:not(.x3)');
        if (rcs.length >= 2) {
          extra.forEach(function (e) { e.remove(); });
          var cut = p.querySelector(':scope>.cut');
          var c2 = cut ? cut.cloneNode(true) : document.createElement('div');
          c2.classList.add('x3'); if (!cut) c2.className = 'cut x3';
          var r3 = rcs[rcs.length - 1].cloneNode(true); r3.classList.add('x3');
          p.appendChild(c2); p.appendChild(r3);
        }
        document.querySelectorAll('button').forEach(function (b) { if (/A4 2부/.test(b.textContent)) { b.dataset.fee3 = '1'; b.textContent = b.textContent.replace('A4 2부', 'A4 3부'); } });
        p.querySelectorAll(':scope>.rc').forEach(function (r, i) {
          var cp = r.querySelector('.cp'); if (cp && LABELS[i]) cp.textContent = LABELS[i];
        });
      }
    } catch (e) {}
    busy = false;
    if (mo && p) mo.observe(p, { childList: true, subtree: true, characterData: true });
  }
  function start() {
    var p = document.querySelector('.paper');
    if (!p) return setTimeout(start, 300);
    mo = new MutationObserver(function () { setTimeout(apply, 0); });
    apply();
    var k = document.getElementById('kind');
    if (k) { k.addEventListener('change', function () { setTimeout(apply, 50); }); k.addEventListener('input', function () { setTimeout(apply, 50); }); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
