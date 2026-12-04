/*
============================================================
 cnr-event / assets/page-snap.js — 스크롤로 다음 메뉴 넘기기 (뜸 들이다 촥 올라붙는 전환)
------------------------------------------------------------
 변경 이력
 - 2026-12-04  v1.1  넘길 주소를 서버 주소 형태(.html 없음)에 맞춤 — 리다이렉트를 거치며 이전 화면이 전환에서 빠지던 것 방지
 - 2026-12-04  v1.0  최초 작성
     · 대상: CEO 송년사 ↔ 포춘 쿠키 → 격려 한마디 & Wall (Wall 에서는 스크롤로 나가지 않음 — Wall 의 휠 확대·이동 그대로)
       팀·동호회 사진은 메뉴를 눌러서만 들어감
     · 동작: 휠·스와이프를 조금 하면 화면이 살짝 끌려오며 버팀 → 일정량을 넘으면 다음 페이지가 아래에서 빠르게 올라와 붙음
       덜 넘기고 멈추면 제자리로 튕겨 돌아옴
     · 방식: 페이지는 지금처럼 파일 하나씩 그대로 두고, 브라우저의 "페이지 사이 화면 전환"(View Transitions) 기능으로 이어 붙임
       → 각 페이지 안의 코드(링·쿠키·Wall)는 건드리지 않음
     · 이 전환을 지원하지 않는 브라우저(구형 사파리, 파이어폭스)는 끌려오는 동작 뒤에 전환 효과 없이 바로 넘어감
     · 메뉴 클릭·뒤로 가기는 이전과 똑같이 효과 없이 이동
     · 확대 카드·쪽지·상자 등 팝업이 열려 있는 동안에는 넘기지 않음

 쓰는 법 (각 페이지 <head>)
   <link rel="stylesheet" href="assets/page-snap.css">
   <script src="assets/page-snap.js" data-next="아래로 넘길 페이지" data-prev="위로 넘길 페이지"></script>
   · data-next / data-prev 를 둘 다 비우면 "도착 전환"만 받고 스크롤로는 나가지 않음 (Wall)
============================================================
*/
(() => {
  const me = document.currentScript;
  /* 서버(Cloudflare Pages)는 fortune.html 을 /fortune 으로 한 번 돌려보냄(리다이렉트).
     그 한 번이 전환에 끼지 않도록, 지금 주소가 .html 없이 열려 있으면 넘길 주소도 처음부터 .html 없는 형태로 맞춤.
     (내 컴퓨터에서 파일로 열거나 .html 주소로 연 경우에는 적어 둔 그대로 씀) */
  const local = location.protocol === 'file:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  const tidy = (u) => (!u || local || /\.html$/.test(location.pathname)) ? u : (u === 'index.html' ? './' : u.replace(/\.html$/, ''));
  const NEXT = tidy((me && me.dataset.next) || '');      // 아래로 넘길 페이지
  const PREV = tidy((me && me.dataset.prev) || '');      // 위로 넘길 페이지
  const KEY = 'cnr-event:snap';                    // 넘기는 순간에만 잠깐 쓰는 표시 (어느 방향으로, 얼마나 끌린 상태였는지)
  const WHEEL_GO = 220;                            // 휠을 이만큼 굴리면 넘어감 (마우스 휠 3칸 정도 — 1·2칸은 버티고 3칸째에 넘어감)
  const TOUCH_GO = 80;                             // 손가락으로 이만큼 밀면 넘어감 (px)
  const IDLE_MS = 180;                             // 휠이 이 시간 동안 멈추면 제자리로 돌아감
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  let leaving = false;     // 넘어가는 중 (중복 방지)
  let acc = 0;             // 휠 누적량
  let offset = 0;          // 지금 화면이 끌려 있는 거리 (px, 위로 끌리면 음수)
  let idleTimer = 0, failTimer = 0;

  /* ── 도착: 스크롤로 넘어온 경우에만 올라붙는 전환을 켬 ── */
  window.addEventListener('pagereveal', (e) => {
    let s = null;
    try { s = JSON.parse(sessionStorage.getItem(KEY) || 'null'); sessionStorage.removeItem(KEY); } catch (_) {}
    if (!e.viewTransition) return;
    if (!s || Date.now() - s.at > 8000) { e.viewTransition.skipTransition(); return; }   // 메뉴 클릭·뒤로 가기 등은 효과 없이
    const cls = s.dir > 0 ? 'snap-up' : 'snap-down';
    root.style.setProperty('--snap-pull', (s.pull || 0) + 'px');   // 이전 화면이 끌려 있던 만큼 이어서 시작 → 끊김 없이 붙음
    root.classList.add(cls);
    e.viewTransition.finished.finally(() => { root.classList.remove(cls); root.style.removeProperty('--snap-pull'); });
  });

  /* ── 출발: 스크롤로 넘기는 게 아니면 전환을 끔 (메뉴 클릭은 이전과 똑같이) ── */
  window.addEventListener('pageswap', (e) => { if (e.viewTransition && !leaving) e.viewTransition.skipTransition(); });

  /* 뒤로 가기로 돌아왔을 때 화면이 끌린 채 남아 있지 않게 */
  window.addEventListener('pageshow', () => { leaving = false; acc = 0; clearTimeout(failTimer); settle(false); });

  if (!NEXT && !PREV) return;                      // 도착 전환만 받는 페이지(Wall)는 여기까지
  root.classList.add('snap-nav');

  /* 다음·이전 페이지 파일을 미리 받아 둠 → 넘길 때 기다림이 짧아짐 */
  for (const url of [NEXT, PREV]) {
    if (!url) continue;
    const l = document.createElement('link'); l.rel = 'prefetch'; l.href = url; document.head.appendChild(l);
  }

  const target = (dir) => (dir > 0 ? NEXT : PREV);
  function modalOpen() {                           // 팝업(확대 카드·쪽지·상자·안내)이 화면에 떠 있는지
    for (const d of document.querySelectorAll('[aria-modal="true"]')) if (d.getClientRects().length) return true;
    return false;
  }
  function blocked(t) {
    if (leaving || modalOpen()) return true;
    return !!(t && t.closest && t.closest('input, textarea, select, [contenteditable]'));
  }

  /* 끌려오는 거리: 처음엔 잘 따라오다가 갈수록 버팀 (고무줄) */
  function pull(amount, smooth) {
    const max = Math.min(innerHeight * 0.14, 140);
    offset = -Math.sign(amount) * max * (1 - Math.exp(-Math.abs(amount) / 200));
    const b = document.body; if (!b || reduce.matches) return;
    b.style.transition = smooth ? 'transform 220ms cubic-bezier(0.2, 0.8, 0.2, 1)' : 'none';
    b.style.transform = 'translate3d(0,' + offset.toFixed(1) + 'px,0)';
  }
  /* 제자리로: bounce = 살짝 튕기며 돌아옴 */
  function settle(bounce) {
    offset = 0;
    const b = document.body; if (!b || !b.style.transform) return;
    if (!bounce) { b.style.transition = ''; b.style.transform = ''; return; }
    b.style.transition = 'transform 520ms cubic-bezier(0.34, 1.56, 0.64, 1)';
    b.style.transform = 'translate3d(0,0,0)';
    const done = (ev) => {
      if (ev.target !== b || ev.propertyName !== 'transform') return;
      b.removeEventListener('transitionend', done);
      if (!offset && !leaving) { b.style.transition = ''; b.style.transform = ''; }   // 평소에는 아무 스타일도 남기지 않음
    };
    b.addEventListener('transitionend', done);
  }
  function release() { acc = 0; settle(true); }

  function go(dir) {
    const url = target(dir); if (!url || leaving) return;
    leaving = true; clearTimeout(idleTimer);
    try { sessionStorage.setItem(KEY, JSON.stringify({ dir, pull: Math.round(Math.abs(offset)), at: Date.now() })); } catch (_) {}
    failTimer = setTimeout(() => { leaving = false; release(); }, 6000);   // 네트워크 문제로 못 넘어가면 원래대로
    location.href = url;
  }

  /* ── 마우스 휠·트랙패드 ── */
  window.addEventListener('wheel', (e) => {
    if (e.ctrlKey || blocked(e.target)) return;    // Ctrl+휠(브라우저 확대)은 건드리지 않음
    const dy = e.deltaY * (e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1);
    if (!dy || Math.abs(e.deltaX) > Math.abs(dy)) return;
    const dir = Math.sign(dy);
    if (!target(dir)) return;                      // 그 방향으로 넘길 페이지가 없으면 가만히
    if (Math.sign(acc) !== dir) acc = 0;
    acc += dy;
    pull(acc, true);
    if (Math.abs(acc) >= WHEEL_GO) { go(dir); return; }
    clearTimeout(idleTimer); idleTimer = setTimeout(release, IDLE_MS);
  }, { passive: true });

  /* ── 터치 (위로 밀면 다음, 아래로 밀면 이전) ── */
  let startY = null, moved = 0;
  window.addEventListener('touchstart', (e) => {
    startY = (e.touches.length === 1 && !blocked(e.target)) ? e.touches[0].clientY : null; moved = 0;
  }, { passive: true });
  window.addEventListener('touchmove', (e) => {
    if (startY === null) return;
    if (e.touches.length !== 1) { startY = null; settle(true); return; }
    moved = startY - e.touches[0].clientY;
    if (Math.abs(moved) < 12 || !target(Math.sign(moved))) { if (offset) settle(false); return; }   // 살짝 건드린 건 누르기로 봄
    pull(moved * 2.2, false);
  }, { passive: true });
  const touchEnd = () => {
    if (startY === null) return; startY = null;
    const dir = Math.sign(moved);
    if (Math.abs(moved) >= TOUCH_GO && target(dir)) go(dir); else settle(true);
  };
  window.addEventListener('touchend', touchEnd, { passive: true });
  window.addEventListener('touchcancel', () => { startY = null; settle(true); }, { passive: true });

  /* ── 키보드 (↓·PageDown 다음, ↑·PageUp 이전) ── */
  window.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || blocked(e.target)) return;
    const dir = (e.key === 'ArrowDown' || e.key === 'PageDown') ? 1 : (e.key === 'ArrowUp' || e.key === 'PageUp') ? -1 : 0;
    if (!dir || !target(dir)) return;
    pull(dir * 160, true); go(dir);
  });
})();
