/* 해돋이·해넘이 시각 — /sunrise/ (2026-12-26). 해의 중심이 지평선 아래 50분각에 올 때(천문연 기준)를 뜨고 지는 때로 본다.
 * 식은 미국 해양대기청(NOAA) 태양 위치 계산. 2027-01-01 독도 7:26 · 간절곶 7:31 · 울산 7:32 · 포항 7:33 · 강릉 7:40(천문연 발표·역서)과 맞는지 tools/test-sunrise.mjs 가 본다 */
(function (g) {
  'use strict';
  var R = Math.PI / 180, S = {};
  /* [이름, 위도, 경도, 무리] — see: 해돋이 명소, set: 해넘이 명소, city: 도시 */
  S.PLACES = [
    ['독도', 37.2396, 131.8696, 'see'], ['울릉도', 37.4845, 130.9057, 'see'], ['울산 간절곶', 35.3595, 129.3606, 'see'], ['포항 호미곶', 36.0766, 129.5686, 'see'], ['부산 해운대', 35.1587, 129.1604, 'see'],
    ['강릉 정동진', 37.6906, 129.0346, 'see'], ['강릉 경포', 37.8055, 128.9087, 'see'], ['속초 해변', 38.1906, 128.6031, 'see'], ['여수 향일암', 34.5905, 127.804, 'see'], ['제주 성산일출봉', 33.4581, 126.9426, 'see'], ['해남 땅끝마을', 34.2985, 126.5264, 'see'], ['당진 왜목마을', 37.0497, 126.5295, 'see'], ['서울 남산', 37.5512, 126.9882, 'see'],
    ['태안 꽃지', 36.4985, 126.3347, 'set'], ['인천 을왕리', 37.4472, 126.3724, 'set'], ['부안 변산', 35.6806, 126.5311, 'set'], ['강화 동막', 37.5936, 126.4583, 'set'],
    ['서울', 37.5665, 126.978, 'city'], ['부산', 35.1796, 129.0756, 'city'], ['대구', 35.8714, 128.6014, 'city'], ['인천', 37.4563, 126.7052, 'city'], ['광주', 35.1595, 126.8526, 'city'], ['대전', 36.3504, 127.3845, 'city'], ['울산', 35.5384, 129.3114, 'city'], ['세종', 36.48, 127.289, 'city'],
    ['수원', 37.2636, 127.0286, 'city'], ['춘천', 37.8813, 127.73, 'city'], ['강릉', 37.7519, 128.8761, 'city'], ['청주', 36.6424, 127.489, 'city'], ['전주', 35.8242, 127.148, 'city'], ['목포', 34.8118, 126.3922, 'city'], ['여수', 34.7604, 127.6622, 'city'], ['포항', 36.019, 129.3435, 'city'], ['안동', 36.5684, 128.7294, 'city'], ['창원', 35.2281, 128.6811, 'city'], ['제주', 33.4996, 126.5312, 'city'], ['서귀포', 33.2541, 126.5601, 'city']
  ];
  /* 율리우스 세기 t 의 적위(도)와 균시차(분) */
  function sun(t) {
    var L = (280.46646 + t * (36000.76983 + t * 0.0003032)) % 360, M = 357.52911 + t * (35999.05029 - 0.0001537 * t), e = 0.016708634 - t * (0.000042037 + 0.0000001267 * t);
    var C = Math.sin(M * R) * (1.914602 - t * (0.004817 + 0.000014 * t)) + Math.sin(2 * M * R) * (0.019993 - 0.000101 * t) + Math.sin(3 * M * R) * 0.000289, om = (125.04 - 1934.136 * t) * R, lam = (L + C - 0.00569 - 0.00478 * Math.sin(om)) * R;
    var ob = (23 + (26 + (21.448 - t * (46.815 + t * (0.00059 - t * 0.001813))) / 60) / 60 + 0.00256 * Math.cos(om)) * R, y = Math.pow(Math.tan(ob / 2), 2), l = L * R, m = M * R;
    return { dec: Math.asin(Math.sin(ob) * Math.sin(lam)), eq: 4 / R * (y * Math.sin(2 * l) - 2 * e * Math.sin(m) + 4 * e * y * Math.sin(m) * Math.cos(2 * l) - 0.5 * y * y * Math.sin(4 * l) - 1.25 * e * e * Math.sin(2 * m)) };
  }
  /* 한국 시각으로 0시부터 몇 분 — side: -1 뜰 때, 1 질 때. low: 지평선 아래 몇 도(뜨고 짐 0.833, 밝아지기 6) */
  S.at = function (y, mo, d, lat, lon, side, low) {
    var day = Date.UTC(y, mo - 1, d) / 864e5 + 2440587.5, min = side < 0 ? 450 : 1050;
    for (var i = 0; i < 4; i++) {
      var s = sun((day + (min - 540) / 1440 - 2451545) / 36525), h = Math.acos((Math.cos((90 + low) * R) - Math.sin(lat * R) * Math.sin(s.dec)) / (Math.cos(lat * R) * Math.cos(s.dec))) / R;
      min = 720 - 4 * lon - s.eq + side * 4 * h + 540;
    }
    return min;
  };
  S.day = function (y, m, d, p) { return { rise: S.at(y, m, d, p[1], p[2], -1, 0.8333), set: S.at(y, m, d, p[1], p[2], 1, 0.8333), dawn: S.at(y, m, d, p[1], p[2], -1, 6) }; };
  S.hm = function (min) { var n = Math.round(min), h = Math.floor(n / 60); return (h < 12 ? '오전 ' : '오후 ') + (h > 12 ? h - 12 : h) + ':' + ('0' + n % 60).slice(-2); };
  if (typeof module !== 'undefined' && module.exports) { module.exports = S; return; }
  g.Sunrise = S;

  var doc = g.document, $ = function (id) { return doc.getElementById(id); }, pl = $('sr-p'), dt = $('sr-d');
  if (!pl) return;
  function run() {
    var a = dt.value.split('-').map(Number), p = S.PLACES.filter(function (x) { return x[0] === pl.value; })[0];
    if (!a[0] || a[0] < 1950 || a[0] > 2100) { $('sr-sub').textContent = '날짜를 골라 주세요.'; return; }
    var r = S.day(a[0], a[1], a[2], p), w = '일월화수목금토'.charAt(new Date(a[0], a[1] - 1, a[2]).getDay());
    $('sr-t').textContent = a[0] + '년 ' + a[1] + '월 ' + a[2] + '일(' + w + ') ' + p[0]; $('sr-v').textContent = S.hm(r.rise); $('sr-set').textContent = S.hm(r.set); $('sr-dawn').textContent = S.hm(r.dawn);
    var len = Math.round(r.set) - Math.round(r.rise); $('sr-len').textContent = Math.floor(len / 60) + '시간 ' + len % 60 + '분';
    $('sr-sub').textContent = S.hm(r.dawn - 5).replace(/^오[전후] /, '') + '쯤엔 자리를 잡으세요. 하늘은 그때부터 밝아져요';
    Array.prototype.forEach.call(doc.querySelectorAll('[data-sr]'), function (b) { b.classList.toggle('on', b.getAttribute('data-sr') === p[0]); });
  }
  pl.addEventListener('change', run); dt.addEventListener('input', run); dt.addEventListener('change', run);
  doc.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-sr]'); if (!b) return; pl.value = b.getAttribute('data-sr'); run(); $('sr-box').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  run(); g.addEventListener('pageshow', function () { setTimeout(run, 0); });
})(typeof window !== 'undefined' ? window : globalThis);
