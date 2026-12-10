/*
============================================================
 cnr-event / assets/shell-go.js — 메뉴 페이지를 주소로 바로 열면, 다른 것을 읽기 전에 바깥 틀(app)로 옮김
------------------------------------------------------------
 변경 이력
 - 2026-12-10  v1.0  최초 작성 (고지 지시 12/10 — 검토 최적화 9). 이전에는 assets/bgm.js 의 redirectToShell 이 하던 일
     · 원인: 옮기는 판단이 <head> 맨 끝(bgm.js)에 있어서, 그 전에 글꼴 CSS(72KB) · 서버 연결 라이브러리(223KB) · event-core.js 를 모두 받고 실행했음
       (스크립트는 앞의 스타일시트를 기다림) → 페이지 문서를 두 번 받고(Wall 103KB), 버려질 페이지가 서버 함수(event_rules · me)까지 불렀음
     · 해결: <head> 맨 앞(스타일시트보다 먼저)에서 이 작은 파일이 바로 옮김. 옮기는 규칙은 여기 한 곳(SSOT) — bgm.js 는 window.CNR_SHELL_GO 를 보고 아무것도 하지 않음
     · 규칙(이전 bgm.js 와 같음): 화면 맨 위 창(window.top === window)이고 파일로 연 것이 아니면 → app?to=원래 주소 (로컬·.html 주소는 app.html)
       틀 안쪽 창 · 다른 사이트에 끼워진 경우 · 파일로 연 경우는 그대로 둠
 ------------------------------------------------------------
 쓰는 법: 메뉴 페이지(헤더가 있는 5곳) <head> 의 charset · viewport 바로 다음, 스타일시트보다 먼저
          <script src="assets/shell-go.js"></script>
          새 메뉴 페이지를 만들면 이 줄을 넣고, bgm.js 의 PAGES 목록에도 이름을 넣을 것
============================================================
*/
(function () {
  'use strict';
  if (window.top !== window || location.protocol === 'file:') return;   // 틀 안쪽 창 · 다른 사이트에 끼워짐 · 파일로 연 경우
  window.CNR_SHELL_GO = true;                                            // bgm.js: 곧 틀로 옮겨 가는 페이지 — 플레이어 · 영상을 시작하지 않음
  var local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  var app = (local || /\.html$/.test(location.pathname)) ? 'app.html' : 'app';   // Cloudflare 는 .html 없는 주소로 한 번 돌려보내므로 처음부터 그 형태로
  document.documentElement.style.visibility = 'hidden';                 // 옮기기 전 잠깐 보이는 깜빡임 방지
  var go = function () { location.replace(app + '?to=' + encodeURIComponent(location.pathname + location.search + location.hash)); };
  if (document.prerendering) document.addEventListener('prerenderingchange', go, { once: true }); else go();
})();
