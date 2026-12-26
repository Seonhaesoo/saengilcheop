/* 생일첩 '휴대폰 달력에 넣기' (2026-12-20) — 날짜 페이지의 생일·음력 생일·다가오는 기념일을 달력 파일(.ics)이나 구글 캘린더로.
 * 파일은 이 기기에서 만들어 바로 내려받는다. 서버로 아무것도 보내지 않는다.
 * 음력 생일은 js/lunar.js(한국천문연구원 자료)로 앞으로 10년의 양력 날짜를 구한다. 윤달생은 평달 날짜로. */
(function () {
  'use strict';
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(y, m, d) { return '' + y + pad(m) + pad(d); }
  function next(y, m, d) { var t = new Date(Date.UTC(y, m - 1, d + 1)); return ymd(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()); }
  function txt(s) { return String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n'); }
  /* 같은 파일을 두 번 넣어도 겹치지 않게 이름+날짜로 정해지는 번호 */
  function uid(s) { for (var h = 5381, i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return h.toString(36); }
  /* 한 줄은 75바이트까지 — 넘으면 다음 줄 첫 칸을 띄워 잇는다(RFC 5545) */
  function fold(l) {
    var out = '', n = 0;
    Array.from(l).forEach(function (ch) { var c = ch.codePointAt(0), w = c < 0x80 ? 1 : c < 0x800 ? 2 : c < 0x10000 ? 3 : 4; if (n + w > 73) { out += '\r\n '; n = 1; } out += ch; n += w; });
    return out;
  }
  /* 일정 하나: { sum, y, m, d, desc, seed(번호를 가르는 값), rrule } — 하루 종일, 전날 아침 9시 알림 */
  function vevent(lines, e) {
    lines.push('BEGIN:VEVENT', 'UID:' + ymd(e.y, e.m, e.d) + '-' + uid(e.sum + e.seed) + '@saengil.sajucheop.com',
      'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, ''),
      'DTSTART;VALUE=DATE:' + ymd(e.y, e.m, e.d), 'DTEND;VALUE=DATE:' + next(e.y, e.m, e.d));
    if (e.rrule) lines.push('RRULE:' + e.rrule);
    lines.push('SUMMARY:' + txt(e.sum), 'DESCRIPTION:' + txt(e.desc), 'TRANSP:TRANSPARENT',
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + txt(e.sum), 'TRIGGER:-PT15H', 'END:VALARM', 'END:VEVENT');
  }
  /* 2026-12-26 /lunar/ (js/lunar-birthday.js)·/janchi/ (js/janchi.js)도 같은 파일을 만들게 밖으로 꺼냄 */
  function save(events, name) {
    var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//saengil.sajucheop.com//birthday//KO', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
    events.forEach(function (e) { vevent(L, e); });
    L.push('END:VCALENDAR');
    var blob = new Blob([L.map(fold).join('\r\n') + '\r\n'], { type: 'text/calendar;charset=utf-8' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  }
  window.SaengilIcs = { save: save };

  var box = document.querySelector('.cal-add[data-b]');
  if (!box) return;
  function ev(n, p) { try { if (window.gtag) window.gtag('event', n, p || {}); } catch (e) { /* 무시 */ } }
  var b = box.getAttribute('data-b').split('-').map(Number);   /* [y, m, d] */
  var lun = (box.getAttribute('data-lun') || '').split('-').map(Number);
  var now = new Date(), TY = now.getFullYear(), T = Date.UTC(TY, now.getMonth(), now.getDate());
  var miles = (box.getAttribute('data-mile') || '').split(';').filter(Boolean).map(function (s) {
    var p = s.split('|'), q = p[1].split('-').map(Number); return { name: p[0], y: q[0], m: q[1], d: q[2] };
  }).filter(function (x) { return Date.UTC(x.y, x.m - 1, x.d) >= T; }).sort(function (p, q) { return Date.UTC(p.y, p.m - 1, p.d) - Date.UTC(q.y, q.m - 1, q.d); });
  var mileBox = box.querySelector('[name=mile]');
  if (!miles.length) mileBox.closest('label').hidden = true;
  else box.querySelector('.cal-mile-n').textContent = miles.length + '개 (' + miles.slice(0, 3).map(function (x) { return x.name.replace(/ \(.*/, ''); }).join('·') + (miles.length > 3 ? '…' : '') + ')';

  function who() { var w = box.querySelector('[name=who]').value.trim().slice(0, 20); return w; }
  function label(kind) { var w = who(); return (w ? w + ' ' : '') + kind; }
  var BORN = b[0] + '년 ' + b[1] + '월 ' + b[2] + '일생';
  var PAGE = location.origin + location.pathname;

  function lunarDates(cb) {
    if (!lun[0]) { cb([]); return; }
    var go = function () {
      var L = window.KoreanLunarCalendar, out = [];
      if (!L) { cb(out); return; }
      var c = new L();
      for (var Y = TY - 1; Y <= TY + 10 && out.length < 10; Y++) {
        for (var dd = lun[1]; dd >= Math.min(lun[1], 29); dd--) {
          if (c.setLunarDate(Y, lun[0], dd, false)) { var s = c.getSolarCalendar(); if (Date.UTC(s.year, s.month - 1, s.day) >= T) out.push([s.year, s.month, s.day]); break; }
        }
      }
      cb(out);
    };
    if (window.KoreanLunarCalendar) { go(); return; }
    var sc = document.createElement('script'); sc.src = '/js/lunar.js'; sc.onload = go; sc.onerror = function () { cb([]); };
    document.head.appendChild(sc);
  }

  var LEAPDAY = b[1] === 2 && b[2] === 29, YEARLY = LEAPDAY ? 'FREQ=YEARLY;BYMONTH=2;BYMONTHDAY=-1' : 'FREQ=YEARLY';   /* 2월 29일생은 해마다 2월 마지막 날 */

  function item(sum, y, m, d, rrule) { return { sum: sum, y: y, m: m, d: d, rrule: rrule, seed: b.join('-'), desc: BORN + ' · 생일첩 ' + PAGE }; }

  var btn = box.querySelector('.cal-ics'), msg = box.querySelector('.cal-msg');
  btn.addEventListener('click', function () {
    var wantS = box.querySelector('[name=solar]').checked, wantL = box.querySelector('[name=lunar]') && box.querySelector('[name=lunar]').checked, wantM = mileBox.checked && miles.length;
    if (!wantS && !wantL && !wantM) { msg.textContent = '넣을 것을 하나 이상 골라 주세요.'; return; }
    lunarDates(function (ld) {
      var L = [];
      if (wantS) L.push(item(label('생일'), b[0], b[1], b[2], YEARLY));
      if (wantL) ld.forEach(function (x) { L.push(item(label('음력 생일'), x[0], x[1], x[2])); });
      if (wantM) miles.forEach(function (x) { L.push(item(label(x.name), x.y, x.m, x.d)); });
      save(L, 'birthday-' + ymd(b[0], b[1], b[2]) + '.ics');
      var n = L.length;
      msg.textContent = '일정 ' + n + '개를 담은 파일을 받았어요. 파일을 열면 달력에 추가돼요.';
      ev('cal_add', { kind: 'ics', n: n, lunar: wantL ? 1 : 0, mile: wantM ? 1 : 0 });
    });
  });
  box.querySelector('.cal-g').addEventListener('click', function (e) {
    this.href = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(label('생일')) +
      '&dates=' + ymd(b[0], b[1], b[2]) + '/' + next(b[0], b[1], b[2]) + '&recur=' + encodeURIComponent('RRULE:' + YEARLY) +
      '&details=' + encodeURIComponent(BORN + ' · ' + PAGE);
    ev('cal_add', { kind: 'gcal', n: 1 });
  });
  box.hidden = false;
})();
