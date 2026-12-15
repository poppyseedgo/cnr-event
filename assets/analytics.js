/*
============================================================
 cnr-event / assets/analytics.js — Google 애널리틱스(GA4) 연결: 페이지뷰 · 주요 행동 이벤트
------------------------------------------------------------
 변경 이력
 - 2026-12-15  v1.2  이벤트 gift_film_play 삭제 — 띠 배너에서 영상 연결을 내림 (고지 지시 12/15 · event-core.js v1.14). 다른 이벤트 · 집계는 그대로
 - 2026-12-14  v1.1  페이지뷰마다 다시 부르던 gtag('config') 를 뺌 — 이 속성의 Google 태그(태그 관리자 컨테이너 GTM-557B254Q)는 "동일 페이지상 구성의 중복 인스턴스 무시"라
     페이지의 config 명령을 무시함(실측: config 만 부르고 page_view 를 안 보내도 페이지뷰 1회가 나감 → 컨테이너 태그에 send_page_view=false 를 넣어 해결, README 참고).
     → 다시 부르는 config 는 아무 효과가 없어 지움. 주소 · 제목은 지금처럼 이벤트마다 직접 붙임. 처음 한 번의 config 는 컨테이너 설정이 바뀌어도 자동 페이지뷰를 막는 안전장치로 남김
 - 2026-12-14  v1.0  최초 작성 (고지 승인 12/14 — GA 계정 'Grace Test' 아래 새 속성 "C&R EVENT", 웹 스트림 "C&R EVENT", 측정 ID G-YRCPTLY9HF)
     · 이 파일은 바깥 틀(app.html)과 로그인(login.html) — "화면 전체를 차지하는 문서" 두 곳에서만 읽음
       메뉴 페이지(송년사 · 포춘 쿠키 · Wall · 사진 · 사주)는 틀 안쪽 창에서 열리므로 읽지 않음
       → 메뉴 페이지마다 넣으면 틀 + 안쪽 창이 둘 다 세어 2배, 주소로 바로 열면 틀로 옮기기 전 한 번 더 세어 3배가 됨 (중복 집계의 근본 원인을 구조로 차단)
     · 페이지뷰: 틀이 안쪽 창에 새 페이지가 열릴 때마다(문서 하나에 한 번) cnrTrackView 로 직접 보냄 — 호출하는 곳은 bgm.js attachFrame 한 곳
       GA 스트림의 "브라우저 방문 기록 기반 페이지 변경" 자동 수집은 꺼 둠(틀의 주소창 맞추기 replaceState 를 GA 가 페이지뷰로 또 세지 않게)
     · 주요 행동: 메뉴 페이지는 event-core.js 의 ev.track(이름, 값) → 틀의 cnrTrack 으로 보냄. 이벤트 이름은 아래 EVENTS 한 곳
     · 실제 주소(HOSTS)에서만 보냄 — 미리보기 브랜치 주소(xxx.cnr-event.pages.dev) · 로컬 · 파일로 열기는 보내지 않음
     · 주소는 정돈해서 보냄(canon): '/fortune.html' → '/fortune', '/index' → '/', 쿼리는 utm_* 만 남김
       → 로그인 직후 주소의 ?code=(로그인 확인 코드) · ?next= · ?to= 가 GA 에 남지 않음
     · 직원 이름 · 메일 · 받는 사람 같은 개인 정보는 보내지 않음 (GA 정책 · 사내 정보)
 ------------------------------------------------------------
 쓰는 법 : app.html · login.html 의 <head> 에 <script src="assets/analytics.js"></script> (bgm.js · event-core.js 보다 먼저)
           새 이벤트를 추가하면 EVENTS 목록에 이름을 넣고, 메뉴 페이지에서는 ev.track(EVENTS 이름, { 값 }) 으로 부름
============================================================
*/
(function () {
  'use strict';

  /* ------------------------------------------------------------
     1) 정해 둔 값 (SSOT)
     ------------------------------------------------------------ */
  var GA_ID = 'G-YRCPTLY9HF';                                     // GA4 속성 "C&R EVENT" · 웹 스트림 "C&R EVENT" (스트림 ID 16542840682)
  var HOSTS = ['cnr-event.pages.dev'];                            // 실제 주소만 집계 (미리보기 브랜치 주소는 xxx.cnr-event.pages.dev 라 제외됨)
  var EVENTS = {                                                  // 메뉴 페이지가 보낼 수 있는 이벤트 — 이 밖의 이름은 보내지 않음
    fortune_draw: 1,                                              // 포춘 쿠키를 뽑음 (서버가 기록한 뒤)
    wall_post: 1,                                                 // 격려 한마디를 붙임 (서버가 저장한 뒤) — 값 target_type: person | team
    saju_open: 1,                                                 // 생년월일을 넣고 2027 운세를 엶 (서버가 저장한 뒤)
    login: 1                                                      // 회사 계정 로그인 완료 (직원 명단 확인까지) — 값 method: Microsoft
  };
  var REF_KEY = 'cnr-event:ref';                                  // 메뉴 페이지를 주소로 바로 열었을 때의 원래 들어온 곳 (bgm.js 가 틀로 옮기기 전에 적어 둠)

  var on = HOSTS.indexOf(location.hostname) >= 0 && window.top === window;   // 화면 전체 문서에서만 — 안쪽 창에 잘못 열린 로그인(곧 틀 밖으로 나감)이 한 번 더 세지 않게

  /* ------------------------------------------------------------
     2) 주소 정돈 — GA 에 남는 주소는 이 함수 한 곳에서 만듦
     ------------------------------------------------------------ */
  function canon(loc) {
    var f = loc.pathname.split('/').pop().replace(/\.html$/, '');
    var path = '/' + (f === 'index' ? '' : f);                    // '/index.html' · '/index' · '/' → '/'
    var keep = [];
    try { new URLSearchParams(loc.search).forEach(function (v, k) { if (/^utm_/.test(k)) keep.push(encodeURIComponent(k) + '=' + encodeURIComponent(v)); }); } catch (_) {}
    return location.origin + path + (keep.length ? '?' + keep.join('&') : '');
  }

  /* ------------------------------------------------------------
     3) GA 불러오기
     ------------------------------------------------------------ */
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  if (on) {
    var s = document.createElement('script'); s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
    gtag('js', new Date());
    gtag('config', GA_ID, { send_page_view: false, page_location: canon(location) });   // 자동 페이지뷰 끔 — 페이지뷰는 아래 view 가 직접 보냄 (← [v1.1] 지금 컨테이너는 이 명령을 무시함 — 실제로 끄는 곳은 컨테이너 태그의 send_page_view=false. 이 줄은 컨테이너 설정이 바뀔 때의 안전장치)
  }

  /* ------------------------------------------------------------
     4) 페이지뷰 — 바깥 틀: 안쪽 창의 새 문서마다 한 번 / 로그인: 열릴 때 한 번
     ------------------------------------------------------------ */
  var lastLoc = null;
  function view(loc, title) {
    if (!on) return;
    var p = { page_location: canon(loc), page_title: title || document.title };
    if (lastLoc) p.page_referrer = lastLoc;                       // 틀 안에서 옮긴 경우: 앞 메뉴가 들어온 곳
    else {
      var ref = null;
      try { ref = sessionStorage.getItem(REF_KEY); sessionStorage.removeItem(REF_KEY); } catch (_) {}
      if (ref) p.page_referrer = ref;                             // 주소로 바로 연 경우: 틀로 옮기기 전 원래 들어온 곳 (메일 링크 등)
    }
    gtag('event', 'page_view', p);
    lastLoc = p.page_location;
  }
  var seen = (typeof WeakSet === 'function') ? new WeakSet() : null;
  window.cnrTrackView = function (win) {                          // bgm.js(바깥 틀)가 안쪽 창 문서가 다 열릴 때 부름
    var d; try { d = win.document; } catch (_) { return; }
    if (seen) { if (seen.has(d)) return; seen.add(d); }           // 같은 문서는 한 번만 (주소창 맞추기 · 해시 변경은 새 페이지가 아님)
    try { view(win.location, d.title); } catch (_) {}
  };

  /* ------------------------------------------------------------
     5) 주요 행동 이벤트 — done: 보낸 뒤(또는 최대 1.6초 뒤) 부름 (바로 페이지를 떠나는 경우용)
     ------------------------------------------------------------ */
  window.cnrTrack = function (name, params, done) {
    var fired = false;
    var fin = function () { if (fired) return; fired = true; if (typeof done === 'function') { try { done(); } catch (_) {} } };
    if (!on || !EVENTS[name]) { fin(); return; }
    var p = {};
    if (params) for (var k in params) if (Object.prototype.hasOwnProperty.call(params, k)) p[k] = params[k];   // 다른 창(안쪽 페이지)에서 만든 값을 이 창의 값으로 옮겨 담음
    p.page_location = canon(location); p.page_title = document.title;   // 틀은 주소창 · 제목을 안쪽 페이지에 맞춰 두므로 지금 메뉴 주소가 됨
    if (typeof done === 'function') { p.event_callback = fin; p.event_timeout = 1500; setTimeout(fin, 1600); }   // GA 가 막혀 있어도(광고 차단 등) done 은 반드시 불림
    gtag('event', name, p);
  };

  if (!window.CNR_BGM_SHELL) view(location, document.title);      // 틀이 아닌 문서(로그인)는 열릴 때 한 번
})();
