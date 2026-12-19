/* 영수콕 추가 기능: 발행 기록 (인쇄할 때 입력값을 저장해 두고, 목록에서 눌러 그대로 다시 불러와 재발행) */
(function () {
  var KEY = 'rk-receipt-hist-v1', MAX = 100;
  function fields() {
    var out = [];
    document.querySelectorAll('label').forEach(function (l) {
      var c = l.control || l.querySelector('input,select,textarea'); if (!c) { var nx = l.nextElementSibling; if (nx && /^(INPUT|SELECT|TEXTAREA)$/.test(nx.tagName)) c = nx; }
      if (!c || c.type === 'file' || c.type === 'button') return;
      out.push({ k: l.textContent.trim().split('\n')[0].trim().slice(0, 40), el: c });
    });
    return out;
  }
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || '[]') || []; } catch (e) { return []; } }
  function save(L) { try { localStorage.setItem(KEY, JSON.stringify(L.slice(0, MAX))); } catch (e) {} }
  function snapshot() {
    var v = {}; fields().forEach(function (f) { v[f.k] = f.el.value; });
    var addr = '', who = '', kind = '', amt = '';
    Object.keys(v).forEach(function (k) {
      if (/부동산의 표시/.test(k)) addr = v[k];
      else if (/성명/.test(k) && /낸 사람|임차인|중개의뢰인/.test(k)) who = v[k];
      else if (/영수 구분/.test(k)) kind = v[k];
      else if (/이번에 받은 금액/.test(k)) amt = v[k];
    });
    if (!addr && !amt) return;
    var L = load(); L.unshift({ at: Date.now(), addr: addr, who: who, kind: kind, amt: amt, v: v }); save(L); draw();
  }
  function restore(r) {
    fields().forEach(function (f) { if (r.v[f.k] !== undefined) { f.el.value = r.v[f.k]; f.el.dispatchEvent(new Event('input', { bubbles: true })); f.el.dispatchEvent(new Event('change', { bubbles: true })); } });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  var box = null;
  function draw() {
    if (!box) return;
    var L = load(); box.innerHTML = '';
    var h = document.createElement('div'); h.style.cssText = 'display:flex;align-items:center;gap:8px;margin-bottom:6px';
    var t = document.createElement('b'); t.textContent = '🧾 발행 기록 (' + L.length + '건 · 이 컴퓨터)'; t.style.flex = '1'; h.appendChild(t);
    var ex = document.createElement('button'); ex.type = 'button'; ex.textContent = '기록 내보내기'; ex.title = '다른 컴퓨터로 옮길 때 파일로 저장';
    ex.onclick = function () { var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(load())], { type: 'application/json' })); a.download = '영수콕_발행기록.json'; a.click(); };
    var im = document.createElement('button'); im.type = 'button'; im.textContent = '가져오기';
    var fi = document.createElement('input'); fi.type = 'file'; fi.accept = '.json'; fi.hidden = true;
    im.onclick = function () { fi.click(); };
    fi.onchange = function () { var f = fi.files[0]; if (!f) return; f.text().then(function (s) { try { var add = JSON.parse(s), L = load(), seen = {}; L.forEach(function (r) { seen[r.at] = 1; }); add.forEach(function (r) { if (r && r.at && !seen[r.at]) L.push(r); }); L.sort(function (a, b) { return b.at - a.at; }); save(L); draw(); } catch (e) { var w=document.createElement('div');w.style.color='#b91c1c';w.textContent='발행 기록 파일이 아닙니다.';box.appendChild(w); } }); };
    [ex, im].forEach(function (b) { b.style.cssText = 'font-size:12.5px;padding:4px 10px;border:1px solid #ccd;border-radius:6px;background:#fff;cursor:pointer'; h.appendChild(b); }); h.appendChild(fi);
    box.appendChild(h);
    if (!L.length) { var p = document.createElement('div'); p.style.cssText = 'font-size:13px;color:#667'; p.textContent = '인쇄·PDF 저장을 누르면 여기에 기록이 남고, 눌러서 그대로 다시 불러올 수 있습니다.'; box.appendChild(p); return; }
    L.slice(0, 30).forEach(function (r, i) {
      var row = document.createElement('div'); row.style.cssText = 'display:flex;gap:6px;align-items:center;padding:5px 0;border-top:1px solid #eef;font-size:13px';
      var d = new Date(r.at), s = document.createElement('span'); s.style.flex = '1';
      s.textContent = (d.getMonth() + 1) + '/' + d.getDate() + ' · ' + (r.kind || '') + ' ' + (r.amt ? r.amt + '원' : '') + ' · ' + (r.addr || '') + (r.who ? ' · ' + r.who : '');
      var b1 = document.createElement('button'); b1.type = 'button'; b1.textContent = '불러오기'; b1.onclick = function () { restore(r); };
      var b2 = document.createElement('button'); b2.type = 'button'; b2.textContent = '×'; b2.title = '이 기록 지우기'; b2.onclick = function () { var L2 = load(); L2.splice(i, 1); save(L2); draw(); };
      [b1, b2].forEach(function (b) { b.style.cssText = 'font-size:12px;padding:3px 8px;border:1px solid #ccd;border-radius:6px;background:#fff;cursor:pointer'; });
      row.append(s, b1, b2); box.appendChild(row);
    });
  }
  function start() {
    var printBtn = [].slice.call(document.querySelectorAll('button')).filter(function (b) { return /인쇄/.test(b.textContent); })[0];
    if (!printBtn) return setTimeout(start, 400);
    printBtn.addEventListener('click', snapshot, true);
    box = document.createElement('div'); box.id = 'rkHist'; box.className = 'no-print';
    box.style.cssText = 'margin-top:14px;padding:10px 12px;border:1px solid #dde;border-radius:10px;background:#fafbff';
    var anchor = printBtn.parentElement; anchor.parentElement.insertBefore(box, anchor.nextSibling);
    var st = document.createElement('style'); st.textContent = '@media print{#rkHist{display:none!important}}'; document.head.appendChild(st);
    draw();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
