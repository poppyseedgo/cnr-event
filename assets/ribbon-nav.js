/*
============================================================
 cnr-event / assets/ribbon-nav.js — 헤더 리본 내비 (넓은 화면)
------------------------------------------------------------
 변경 이력
 - 2026-12-10  v1.3  위 띠 배너도 리본으로 (고지 지시 12/10) — 빨간 리본(띠 배너) 바로 아래에 흰 리본(메뉴)이 붙어 같은 물결로 함께 움직임
     · 빨간 리본 가장 높은 물결이 화면 맨 위에 거의 닿음(RIBBON.topGap). 두 리본은 같은 중심선 물결을 위아래로 나눠 씀
     · 띠 배너 문구는 지금처럼 옆으로 흐르고(event-core.js 그대로), 문구 한 덩어리씩 빨간 리본의 물결 높이·기울기를 따라감
     · 리본 그림(SVG)은 화면 맨 위에 고정된 한 장으로 옮김(이전: 헤더 안). 띠 배너 바탕색은 끄고 리본이 대신함(ribbon-nav.css)
     · v1.2 의 tuck(배너 밑으로 들어가는 깊이)은 두 리본이 붙으면서 필요 없어져 삭제
 - 2026-12-10  v1.2  리본을 위로 (고지 지시 12/10) — 띠 배너 바로 아래, 가장 높은 물결이 배너 밑으로 8px(RIBBON.tuck) 들어감. 띠 배너가 리본 위에 보임(ribbon-nav.css)
 - 2026-12-10  v1.1  글자·리본 축소 (고지 지시 12/10 "너무 커") — 글자 20 → 16px, 리본 두께 76 → 56. 물결 모양·속도는 그대로
 - 2026-12-10  v1.0  헤더를 흰 리본 한 줄로 (고지 지시 12/10 — 채팅 시안 v5.5 "SVG 한 줄 리본" 기준)
     · 헤더의 이름(.top > b)과 메뉴 링크 5개는 그대로 두고, 이 파일이 그 뒤에 흰 리본(SVG 굵은 선)을 깔고 링크를 리본 위로 옮김
       → 링크 주소 · 현재 메뉴 표시 · 사주운세 잠금(event-core.js) · 로고 → 입장 화면(bgm.js) 동작은 바뀌지 않음
     · 리본 모양: 중심선 y = 기준선 + 11·sin(7s + 0.9t) + 5·sin(17s − 1.3t)  (s = 화면 왼쪽 0 ~ 오른쪽 1, t = 초 × 0.4)
       t 는 시계 기준이라 메뉴를 옮겨도 물결이 이어짐
     · 글자는 단어째로 움직임 — 위치 = 리본 위 단어 가운데, 기울기 = 단어 시작점 → 끝점 직선 (글자마다 따로 돌지 않아 흔들리지 않음)
     · 단어 사이 간격은 화면 폭에 맞춰 고르게 나눔. 간격이 RIBBON.minGap 보다 좁아지면(좁은 창 · 휴대폰) 리본을 끄고 기존 헤더 그대로
     · 동작 줄이기 설정이면 물결을 멈춘 채로 그림
     · 리본은 기존 헤더(73px)보다 아래로 내려옴 → 넘친 만큼을 html 의 --ev-ribbon-push 로 알림(리본이 꺼지면 0).
       페이지의 위쪽 여백(제목·안내 위치)이 이 값만큼 함께 내려가 리본에 가리지 않음
     · 값(두께 · 물결 · 속도 · 여백)은 RIBBON 한 곳, 모양(색 · 글꼴)은 ribbon-nav.css
============================================================
*/
(function () {
  'use strict';
  var RIBBON = {
    thick: 56,        // 흰 리본(메뉴) 두께(px)   ← [v1.1] 76 → 56
    amp1: 11, k1: 7, w1: 0.9,     // 큰 물결: 높이 · 화면 안 개수 계수 · 흐름 속도
    amp2: 5, k2: 17, w2: -1.3,    // 잔물결 (반대 방향으로 흐름)
    speed: 0.4,       // 움직임 속도 배율
    side: 28,         // 화면 양끝 여백
    acctGap: 24,      // 마지막 메뉴와 계정 자리 사이
    minGap: 28,       // 단어 사이 최소 간격 — 이보다 좁으면 리본을 끔
    step: 8,          // 리본 선을 잇는 점 간격(px)
    topGap: 2,        // ← [v1.3] 빨간 리본 가장 높은 물결이 화면 위로 넘어가는 정도(px) — 0 이면 딱 닿음
    seam: 1,          // ← [v1.3] 두 리본이 겹치는 폭(px) — 사이에 틈이 보이지 않게
    headerH: 73       // 기존 헤더 높이(event-core.css .top min-height) — 리본이 이보다 내려온 만큼 페이지를 밀어냄
  };
  var NS = 'http://www.w3.org/2000/svg';
  var top, svg, bandR, bandW, items = [], acct = null, on = false, W = 0, GH = 0, cR = 0, cW = 0, raf = 0;   // ← [v1.3] GH: 띠 배너 높이, cR·cW: 빨간·흰 리본 기준선(화면 맨 위 기준)
  var still = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  function wave(x, t) {                                            // 물결(두 리본 공통)
    var s = x / W;
    return RIBBON.amp1 * Math.sin(RIBBON.k1 * s + RIBBON.w1 * t) + RIBBON.amp2 * Math.sin(RIBBON.k2 * s + RIBBON.w2 * t);
  }
  function now() { return still ? 0 : Date.now() / 1000 * RIBBON.speed; }
  function pathAt(c, t) {                                          // ← [v1.3] 기준선 c 를 따라가는 리본 선
    var d = '', x;
    for (x = -RIBBON.step; x <= W + RIBBON.step; x += RIBBON.step) d += (d ? 'L' : 'M') + x.toFixed(1) + ',' + (c + wave(x, t)).toFixed(2);
    return d;
  }
  function place(el, cx, w, h, c, t, dx, dy) {                     // 단어 한 덩어리를 리본 위에: 위치 = 가운데, 기울기 = 시작→끝 직선
    var a = cx - w / 2, b = cx + w / 2;
    var ang = Math.atan2(wave(b, t) - wave(a, t), b - a) * 180 / Math.PI;
    el.style.transform = 'translate(' + (dx + a).toFixed(2) + 'px,' + (c + wave(cx, t) - h / 2 - dy).toFixed(2) + 'px) rotate(' + ang.toFixed(3) + 'deg)';
  }

  function draw() {
    if (!on) return;
    var t = now(), i;
    bandR.setAttribute('d', pathAt(cR, t));
    bandW.setAttribute('d', pathAt(cW, t));
    for (i = 0; i < items.length; i++) place(items[i].el, items[i].cx, items[i].w, items[i].h, cW, t, 0, GH);   // 헤더(.top)는 띠 배너 높이만큼 내려가 있음
    var track = document.querySelector('.ev-gift-track');          // ← [v1.3] 띠 배너 문구: 흐르는 위치는 그대로, 높이·기울기만 리본을 따라감
    if (track) {
      var kids = track.children, rs = [];
      for (i = 0; i < kids.length; i++) rs.push(kids[i].getBoundingClientRect());   // 먼저 다 읽고
      for (i = 0; i < kids.length; i++) {                         // 그다음 다 씀 (읽기·쓰기를 섞지 않아 한 번만 계산)
        var r = rs[i], w = kids[i].offsetWidth, cx = r.left + r.width / 2;
        if (r.right < -200 || r.left > W + 200) continue;          // 화면 밖 문구는 건너뜀
        var a = cx - w / 2, b = cx + w / 2, ang = Math.atan2(wave(b, t) - wave(a, t), b - a) * 180 / Math.PI;
        kids[i].style.transform = 'translateY(' + (cR + wave(cx, t) - GH / 2).toFixed(2) + 'px) rotate(' + ang.toFixed(3) + 'deg)';
      }
    }
  }
  function loop() { draw(); raf = still ? 0 : requestAnimationFrame(loop); }

  function setOn(v) {
    if (v === on) return;
    on = v;
    document.documentElement.classList.toggle('ev-ribbon', v);    // 모양은 ribbon-nav.css 가 이 표시를 보고 바꿈
    if (!v) {
      cancelAnimationFrame(raf); raf = 0;
      for (var i = 0; i < items.length; i++) items[i].el.style.transform = '';
      var kids = document.querySelectorAll('.ev-gift-track > *'); for (i = 0; i < kids.length; i++) kids[i].style.transform = '';   // ← [v1.3]
      document.documentElement.style.setProperty('--ev-ribbon-push', '0px');
    }
  }

  function layout() {
    if (!top) return;
    setOn(true);                                                   // 리본 모양으로 바꾼 상태에서 단어 폭을 잼
    W = top.clientWidth;
    GH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--gift-h')) || 0;   // ← [v1.3] 빨간 리본 두께 = 띠 배너 높이
    var A = RIBBON.amp1 + RIBBON.amp2;
    cR = GH / 2 + A - RIBBON.topGap;                               // ← [v1.3] 빨간 리본 가장 높은 곳이 화면 맨 위
    cW = cR + GH / 2 + RIBBON.thick / 2 - RIBBON.seam;             // ← [v1.3] 흰 리본은 빨간 리본 바로 아래
    bandR.setAttribute('stroke-width', GH); bandW.setAttribute('stroke-width', RIBBON.thick);
    var push = Math.max(0, Math.ceil(cW + A + RIBBON.thick / 2 - GH - RIBBON.headerH));   // 흰 리본 맨 아래 - 기존 헤더 맨 아래
    document.documentElement.style.setProperty('--ev-ribbon-push', push + 'px');
    var sum = 0, i;
    for (i = 0; i < items.length; i++) { items[i].w = items[i].el.offsetWidth; items[i].h = items[i].el.offsetHeight; sum += items[i].w; }
    var right = W - RIBBON.side - (acct ? acct.offsetWidth + RIBBON.acctGap : 0);
    var gap = (right - RIBBON.side - sum) / (items.length - 1);
    if (!(gap >= RIBBON.minGap) || W < 761) { setOn(false); return; }   // 다 안 들어가면 기존 헤더
    var x = RIBBON.side;
    for (i = 0; i < items.length; i++) { items[i].cx = x + items[i].w / 2; x += items[i].w + gap; }
    if (acct) acct.style.setProperty('--ev-ribbon-acct-y', (cW + wave(W - RIBBON.side - acct.offsetWidth / 2, 0) - GH - acct.offsetHeight / 2).toFixed(1) + 'px');
    cancelAnimationFrame(raf); loop();
  }

  function mount() {
    top = document.querySelector('header.top'); if (!top || svg) return;
    var logo = top.querySelector(':scope > b'), links = top.querySelectorAll('.menu a');
    if (!logo || !links.length) return;
    svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'ev-ribbon-band'); svg.setAttribute('aria-hidden', 'true');
    bandR = document.createElementNS(NS, 'path'); bandR.setAttribute('class', 'ev-ribbon-gift');   // ← [v1.3] 빨간 리본(띠 배너)
    bandW = document.createElementNS(NS, 'path'); bandW.setAttribute('class', 'ev-ribbon-menu');   // 흰 리본(메뉴)
    svg.append(bandR, bandW); document.body.insertBefore(svg, document.body.firstChild);   // ← [v1.3] 화면 맨 위 고정 한 장 (이전: 헤더 안)
    items = [logo].concat(Array.prototype.slice.call(links)).map(function (el) { el.classList.add('ev-ribbon-item'); return { el: el, w: 0, h: 0, cx: 0 }; });
    acct = top.querySelector('.acct');
    var rt = 0, again = function () { clearTimeout(rt); rt = setTimeout(layout, 60); };
    window.addEventListener('resize', again);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);   // 글꼴이 도착하면 폭이 달라짐
    if (window.ResizeObserver) {                                   // 자물쇠가 보였다 사라지거나 계정 자리가 바뀌면 다시 잼
      var ro = new ResizeObserver(again);
      items.forEach(function (it) { ro.observe(it.el); });
      new MutationObserver(function () { var a = top.querySelector('.acct'); if (a && a !== acct) { acct = a; ro.observe(a); again(); } }).observe(top, { childList: true });
      if (acct) ro.observe(acct);
    }
    layout();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
  window.addEventListener('pageshow', function (e) { if (e.persisted) layout(); });   // 뒤로 가기로 되살아난 페이지
})();
