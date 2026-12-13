/* 홈 화면 바로가기 안내 (꿈첩·생일첩 공통, 2026-12-13).
 * 휴대폰에서, 두 번째 날 이상 온 사람이나 무언가 저장한 사람에게만 본문 안에 작은 안내 칸을 띄운다(떠 있는 창·가리는 창 아님).
 * - 크롬·삼성 인터넷이 설치 창을 줄 수 있으면(beforeinstallprompt) '바로가기 만들기' 버튼 하나로.
 * - 아이폰 사파리: 공유 버튼 → 홈 화면에 추가. 네이버·카카오 앱 안 브라우저·그 밖의 브라우저: 메뉴에서 '홈 화면에 추가' 안내.
 * '닫기'는 30일 쉬고, '추가했어요'는 다시 안 띄운다. 설정은 <script data-*>: name·body·after(넣을 자리, 쉼표로 여러 개)·need(있으면 바로 띄울 저장 키)·key·sw. */
(function () {
  'use strict';
  var me = document.currentScript || document.querySelector('script[data-a2hs]');
  if (!me) return;
  var D = me.dataset, NAME = D.name || '이 사이트', KEY = D.key || 'a2hs.v1', SNOOZE = 30 * 864e5;
  var ua = navigator.userAgent || '';
  var standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  var mobile = /Android|iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var isIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var inApp = /NAVER|KAKAOTALK|DaumApps|Instagram|FBAN|FBAV|Line\//.test(ua);
  var samsung = /SamsungBrowser/.test(ua);
  function ev(n, p) { try { if (window.gtag) window.gtag('event', n, p || {}); } catch (e) { /* 무시 */ } }
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function save(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) { /* 무시 */ } }

  if (D.sw && 'serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', function () { navigator.serviceWorker.register(D.sw).catch(function () { /* 무시 */ }); });
  }

  /* 날짜가 다른 방문 수 */
  var st = load(), today = new Date().toISOString().slice(0, 10);
  if (st.last !== today) { st.days = (st.days || 0) + 1; st.last = today; save(st); }
  var force = /[?&]a2hs=(\w+)/.exec(location.search);
  function hasSaved() {
    return String(D.need || '').split(',').some(function (k) {
      k = k.trim(); if (!k) return false;
      try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return !!v && (Array.isArray(v) ? v.length : (v.dd || v.bd) ? (v.dd || []).length + (v.bd || []).length : true); } catch (e) { return false; }
    });
  }
  var eligible = force || (mobile && !standalone && !st.done && !(st.snooze && Date.now() - st.snooze < SNOOZE) && ((st.days || 0) >= 2 || hasSaved()));

  var deferred = null, box = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; if (box) paint(); });
  window.addEventListener('appinstalled', function () { var s = load(); s.done = Date.now(); save(s); if (box) box.remove(); ev('a2hs_installed'); });
  if (!eligible) return;

  var SHARE = '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" style="vertical-align:-3px"><path d="M12 3l4 4h-3v8h-2V7H8l4-4zM5 11h3v2H7v8h10v-8h-1v-2h3v12H5V11z" fill="currentColor"/></svg>';
  function how() {
    var f = force && force[1];
    if (deferred && f !== 'ios' && f !== 'inapp') return null;
    if (f === 'ios' || (isIOS && !inApp && !/CriOS|FxiOS|EdgiOS/.test(ua))) return '아래쪽 <b>공유 버튼 ' + SHARE + '</b>을 누르고 <b>‘홈 화면에 추가’</b>를 누르세요.';
    if (isIOS) return '메뉴(⋯)에서 <b>‘Safari로 열기’</b>를 누른 뒤, 공유 버튼 ' + SHARE + ' → <b>‘홈 화면에 추가’</b>를 누르세요.';
    if (f === 'inapp' || inApp) return '화면의 메뉴(<b>⋮</b> 또는 <b>⋯</b>)를 누르고 <b>‘홈 화면에 추가’</b>를 찾아 누르세요. 메뉴에 없으면 <b>‘다른 브라우저로 열기’</b> 뒤에 추가할 수 있어요.';
    if (samsung) return '아래 메뉴(<b>≡</b>)에서 <b>‘현재 페이지 추가’ → ‘홈 화면’</b>을 누르세요.';
    return '오른쪽 위 메뉴(<b>⋮</b>)를 누르고 <b>‘홈 화면에 추가’</b>를 누르세요.';
  }
  function paint() {
    var h = how();
    box.innerHTML = '<img src="/icons/icon-192.png" alt="" width="44" height="44" class="a2-ic">' +
      '<div class="a2-t"><b>홈 화면에 ' + NAME + ' 바로가기 만들기</b><span>' + (D.body || '앱처럼 한 번에 열 수 있어요.') + '</span>' + (h ? '<span class="a2-how">' + h + '</span>' : '') + '</div>' +
      '<div class="a2-b">' + (h ? '<button type="button" class="a2-done">추가했어요</button>' : '<button type="button" class="a2-add">바로가기 만들기</button>') + '<button type="button" class="a2-x">닫기</button></div>';
  }
  function place() {
    var sels = String(D.after || '').split(',');
    for (var i = 0; i < sels.length; i++) {
      var el = sels[i].trim() && document.querySelector(sels[i].trim());
      if (el && el.offsetParent !== null) { el.parentNode.insertBefore(box, el.nextSibling); return true; }
    }
    return false;
  }
  function show() {
    box = document.createElement('div');
    box.className = 'a2hs'; box.setAttribute('role', 'note');
    paint();
    if (!place()) return;
    ev('a2hs_shown', { kind: deferred ? 'prompt' : inApp ? 'inapp' : isIOS ? 'ios' : samsung ? 'samsung' : 'menu', days: st.days || 0 });
    box.addEventListener('click', function (e) {
      var t = e.target.closest('button'); if (!t) return;
      var s = load();
      if (t.classList.contains('a2-x')) { s.snooze = Date.now(); save(s); box.remove(); ev('a2hs_close'); }
      else if (t.classList.contains('a2-done')) { s.done = Date.now(); save(s); box.innerHTML = '<p class="a2-thanks">고마워요! 이제 홈 화면에서 ' + NAME + '을 바로 열 수 있어요.</p>'; ev('a2hs_done'); setTimeout(function () { box.remove(); }, 2500); }
      else if (t.classList.contains('a2-add') && deferred) {
        var p = deferred; deferred = null; ev('a2hs_prompt');
        p.prompt();
        p.userChoice.then(function (c) { var s2 = load(); if (c.outcome === 'accepted') { s2.done = Date.now(); box.remove(); } else { s2.snooze = Date.now(); paint(); } save(s2); ev('a2hs_result', { outcome: c.outcome }); }).catch(function () { /* 무시 */ });
      }
    });
  }
  /* 다른 스크립트가 자리(기록 버튼·내 날짜 카드)를 그린 뒤, 설치 창 신호도 잠깐 기다렸다가 */
  setTimeout(show, 1500);
})();
