/* 중개사 업무 키트 추가 기능 로더 (GitHub Pages에서 불러옴)
   사이트 각 페이지에 이 파일 한 줄만 넣어 두면, 이후 기능 수정은 이 저장소만 고치면 바로 반영된다. */
(function () {
  var BASE = 'https://meander21c-jpg.github.io/store/kit/', V = '20261219b';
  var p = location.pathname.replace(/\.html$/, '').replace(/\/$/, '') || '/index';
  var map = {
    '/receipt': ['receipt-fee3.js', 'receipt-history.js', 'rules-check.js'],
    '/calculator': ['rate-auto.js', 'rules-check.js']
  };
  (map[p] || []).forEach(function (f) { var s = document.createElement('script'); s.src = BASE + f + '?v=' + V; s.defer = true; document.head.appendChild(s); });
})();
