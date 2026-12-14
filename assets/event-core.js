/*
============================================================
 cnr-event / assets/event-core.js — 공통 틀: 로그인 상태 · 헤더의 로그인 버튼/이름 알약 · 서버 함수 호출
------------------------------------------------------------
 변경 이력
 - 2026-12-14  v1.13  로그인 뒤 돌아갈 수 있는 페이지에 report(참여 현황, MS 본부 전용 링크 페이지) 추가 (고지 확정 12/14). 다른 동작은 그대로
 - 2026-12-14  v1.12  Google 애널리틱스 행동 이벤트 보내기 — ev.track(이름, 값, done) (고지 승인 12/14 — 분석·설계는 assets/analytics.js v1.0)
     · 메뉴 페이지는 틀 안쪽 창에 있어 GA 를 직접 읽지 않음 → 화면 전체 문서(바깥 틀 · 로그인)의 cnrTrack 으로 넘김. 없으면(미리보기 · 파일로 열기) 조용히 지나감
     · 띠 배너 영상 창을 열 때 gift_film_play 를 보냄. 다른 동작 · 화면은 그대로
 - 2026-12-12  v1.11  헤더 로그인 버튼 글자 "로그인" → "LOGIN" (고지 지시 12/12 — 모양은 event-core.css v1.24). 화면 읽기 프로그램에는 "로그인" 으로 읽힘(aria-label). 누르는 동작은 그대로
 - 2026-12-11  v1.10  헤더 메뉴 가운데 정렬 — 지금 보는 메뉴의 글자가 화면 정중앙에 (고지 확정 12/11: 휴대폰 A안 · PC B안. 모양은 event-core.css v1.22 · 전환은 page-snap.css v1.5)
     · 원인(휴대폰): 이전 showCurrentMenu 는 ① 메뉴 줄 양 끝에 여백이 없어 첫 메뉴 · 마지막 메뉴가 가운데까지 밀리지 않았고
       ② 글꼴이 오기 전에 한 번만 재서 몇 px 씩 어긋났고 ③ 새 페이지가 맨 앞(0)에서 시작해 툭 건너뛰었음
       → 양 끝 여백을 "화면 절반 − 끝 메뉴 절반"으로 · 크기가 바뀔 때마다 다시 맞춤 · 떠난 페이지의 위치에서 시작해 0.45초 미끄러짐
     · PC: 메뉴 줄 전체가 옆으로 미끄러져 지금 메뉴가 정중앙에. 이름 · 계정은 제자리 (5-3 menuLayout)
     · 메뉴 줄을 마우스로도 움직일 수 있게 — 끌기 · 휠 한 칸에 메뉴 한 칸 (이전: 휴대폰 줄은 손가락으로만 밀 수 있어 좁은 PC 창에서 숨은 메뉴에 갈 수 없었음.
       PC 줄도 끝 메뉴를 보고 있으면 반대쪽 끝 메뉴가 흐림 밖으로 나가서 같은 방법으로 꺼냄)
     · 판정(메뉴 한가운데 − 화면 한가운데)은 menuGap 한 곳. 메뉴 묶음은 각 페이지의 .menu-track 안에 있음 (HTML 5개 파일에 추가)
 - 2026-12-10  v1.9  검토 버그 2 · 사소한 것 (고지 지시 12/10)
     · 약속된 오류 코드에 FORTUNE_NOT_FOUND(이미 지워진 문구) 추가 — 서버 fortune_delete 가 보내는 코드인데 목록에 없어 UNKNOWN 으로 바뀌었음
       → 포춘 쿠키 문구 상자에서 이미 지워진 문구를 지우면 "지우지 못했어요"가 뜨고 상자에 그 문구가 남아 보이던 문제 (fortune.html 은 이미 이 코드를 처리하고 있음)
     · 잠금 안내 창의 별 그리는 파일 주소에 판 번호(?v=1.2) — 사주 · 로그인 페이지와 같은 주소라 한 번만 받음
 - 2026-12-09  v1.8  띠 배너를 누르면 화면 전체를 덮는 영상 창 + 띠 배너가 깜빡이며 튀던 문제 수정 (고지 지시 12/09 · 모양은 event-core.css v1.11)
     · 영상 창: 띠를 누르면(키보드 Enter 포함) 검은 바탕이 화면 전체를 덮고 예고 영상이 소리를 켠 채 재생. 닫기 버튼·Esc 로 닫음. 끝나면 마지막 장면에 멈춤
       - 가로 화면은 화면에 꽉 차게, 세로 휴대폰은 영상을 90도 눕혀 꽉 차게 (고지 선택 C안). 영상 파일은 띠를 처음 누를 때 받음
       - 열려 있는 동안 뒤 페이지의 스크롤·메뉴 넘김·키 입력을 막고, 재생 중이던 송년사 영상은 멈췄다가 닫을 때 이어 재생
     · 띠가 튀던 원인 ①: 창 크기가 바뀌거나 글꼴이 도착하면 문구를 전부 다시 만들면서 시작 위치를 "페이지를 연 시각" 기준으로 다시 계산했는데,
       흐름 자체는 처음부터 계속 돌고 있어서 그만큼 더해져 엉뚱한 자리로 건너뜀 (실측: 0.25초에 7.5px 가야 할 것이 58px 이동). 휴대폰은 주소창이 접힐 때마다 발생
       → 문구를 다시 만들지 않고, 묶음 폭이 실제로 달라졌을 때만 지금까지 흘러온 거리를 유지한 채 다시 맞춤. 흐름은 CSS 변수 3개 대신 흐름 하나(Web Animations)로 직접 다룸
     · 띠가 깜빡이던 원인 ②: 띠를 페이지를 다 읽은 뒤에 만들어 첫 화면에는 띠가 없다가 뒤늦게 나타남 (실측: 첫 화면 384ms, 띠 492ms). 메뉴 전환 때 띠가 사라졌다 나타남
       → 헤더가 읽히는 순간 바로 넣음
 - 2026-12-09  v1.7  사주운세가 글을 쓴 뒤에도 잠김 화면으로 뜨던 문제 수정 (고지 지시 12/09)
     · 원인: 크롬·엣지는 메뉴에 손을 대면 그 페이지를 뒤에서 미리 그려 둠(page-snap.js). 글을 쓰기 전에 미리 그려진 사주 페이지가
       "글 없음 = 잠김" 인 채로 남아 있다가, 글을 쓴 뒤 눌렀을 때 서버 확인 없이 그대로 나옴 → 새로고침해야 풀림
     · 미리 그리는 동안에는 내 정보 확인을 하지 않고 "확인 중" 으로 두었다가, 실제로 화면에 나오는 순간에 서버에서 받음
     · 뒤로 가기로 되살아난 페이지도 나타나는 순간 내 정보를 다시 받음
     · 전 페이지 공통 — 포춘 쿠키 횟수·Wall 쓴 횟수·계정 표시도 같은 방식으로 최신 상태를 받음. 판정(sajuUnlocked)은 그대로
 - 2026-12-08  v1.6  헤더 위 흐르는 띠 배너 추가 (고지 지시 12/08 · Figma 78:203 · 모양은 event-core.css v1.8)
     · 헤더가 있는 페이지(로그인 제외 5곳)에 띠를 만들어 헤더 앞에 넣음. 문구·속도는 GIFT 한 곳
     · 문구 한 묶음의 폭을 재서 화면 폭을 채울 만큼 복제하고, 묶음 폭 ÷ 속도로 한 바퀴 시간을 정함 → 화면 폭·글꼴과 무관하게 늘 30px/초
     · 페이지를 옮겨도 흐름이 이어지도록 시작 시각을 탭에 기억해 두고 그만큼 진행된 위치에서 시작
     · 누르는 동작(영상 팝업)은 아직 없음 — 다음 단계
 - 2026-12-08  v1.5  사주운세 잠금 안내 창 배경을 밤하늘로 — 뒤 페이지가 보이지 않게 완전히 덮음 (고지 지시 12/08 A안 · 이전: 어두운 빨강 반투명 막)
     · 별은 assets/night-sky.js(사주 페이지와 같은 코드)로 그림. 창이 처음 열릴 때 그 파일을 불러오고, 창이 열려 있는 동안만 그림 — 닫으면 멈춤
     · 창의 문구 · 버튼 · 여닫는 동작은 그대로. 모양은 event-core.css v1.7
 - 2026-12-08  v1.4  약속된 오류 코드에 사주운세 3종 추가 — SAJU_LOCKED(격려 글 없음) · SAJU_ALREADY(이미 정함) · INVALID_BIRTH(생년월일 범위 밖). saju.html v1.0 · 마이그레이션 event_saju_0011 과 한 쌍. 다른 동작은 그대로
 - 2026-12-08  v1.3  헤더 내비 개편 (event-core.css v1.1 과 한 쌍)
     · 사주운세 메뉴 잠금: 격려 한마디를 한 번이라도 남긴 사람만 열림 — 판정은 서버가 알려 준 내 정보(me.wall_written) 한 곳 (sajuUnlocked). saju.html 도 같은 함수를 씀
       잠겨 있을 때 메뉴를 누르면 이동하지 않고 안내 창을 띄움 ("격려 한마디 남기러 가기" / 로그인 전에는 "이미 남겼어요 · 로그인하고 열기")
       확인 중에 누르면 확인이 끝난 뒤 판정. 자물쇠 표시는 이 탭에 기억해 둔 지난 결과로 먼저 그려 깜빡임을 줄임 (판정에는 쓰지 않음)
     · 휴대폰: 옆으로 미는 메뉴 줄에서 현재 메뉴가 보이도록 자리를 맞춤
     · 계정 자리는 사진만 있는 동그라미로 (모양은 CSS) — 여기 코드는 그대로
     · window.cnrEvent 에 sajuUnlocked · syncMenu 추가 (syncMenu: 페이지가 내 정보를 직접 고친 뒤 메뉴 표시를 다시 맞출 때)
 - 2026-12-08  v1.2  Wall 팀 전체 글 (wall.html v0.17)
     · 약속된 오류 코드에 TEAM_ALREADY(같은 팀에 이미 씀) · INVALID_TEAM(고를 수 없는 팀) 추가
     · setAvatar: person.kind 가 'team' 이면 사진·두 글자 대신 사람들 아이콘을 그림
     · setAvatar: 같은 자리를 다시 그리면 먼저 받던 사진은 버림 — 이전에는 늦게 도착한 앞 사람의 사진이 지금 표시(다른 사람·팀) 위에 덮일 수 있었음
 - 2026-12-08  v1.1  받기 전 안내용 기본 규칙에서 Wall 글 수 제한(7번·3회)을 뺌 — 서버 규칙이 "제한 없음"으로 바뀜 (wall.html v0.16). 판정은 전과 같이 서버가 함
 - 2026-12-08  v1.0  최초 작성 — 모든 페이지가 이 파일 하나로 로그인 상태를 공유
     · 접속 정보(주소·공개 키)는 여기 한 곳에만 둠 (SSOT). 공개 키는 브라우저에 노출돼도 되는 키 — 표는 전부 잠겨 있고(RLS, 정책 없음) 서버 함수로만 읽고 씀
     · 로그인 없이 모든 페이지를 볼 수 있음. 로그인이 필요한 동작(글 쓰기·뽑기 등)을 누르면 requireLogin 이 하려던 동작을 기억해 두고 로그인 페이지로 보냄
       → 로그인 뒤 원래 페이지로 돌아와 takeIntent 로 꺼내 이어서 실행 (기억은 이 탭에서 10분만 유효)
     · 헤더: 로그인 전 "로그인" 버튼 / 로그인 뒤 이름 알약(누르면 이름·부서·로그아웃) / 확인 중에는 스켈레톤
     · 서버 함수 호출(rpc)은 오류를 약속된 코드(AUTHOR_LIMIT 등)로 바꿔 던짐 — 문구는 각 페이지가 정함
     · 규칙 숫자(7번·3회·200자 등)는 서버의 event_rules() 가 정본. 로그인 없이도 읽을 수 있음 (rules)
 ------------------------------------------------------------
 필요한 것: 이 파일보다 먼저 assets/vendor/supabase-2.120.0.js 를 불러와야 함
 쓰는 법  : window.cnrEvent — ready(Promise) · state · onChange · rpc · rules · requireLogin · takeIntent · login · logout · setAvatar · toast · sajuUnlocked · syncMenu
============================================================
*/
(function () {
  'use strict';

  /* ------------------------------------------------------------
     1) 접속 정보·약속 (SSOT)
     ------------------------------------------------------------ */
  var SUPABASE_URL = 'https://seahygtmjvwmwesofyzo.supabase.co';
  var SUPABASE_KEY = 'sb_publishable_TlO8Uye608K71uDKvthNbA_OATdAE-h';
  var PAGES = ['index', 'fortune', 'wall', 'photos', 'saju', 'report'];   // 로그인 뒤 돌아갈 수 있는 페이지 — 이 밖의 주소로는 보내지 않음   // ← [v1.13] report(참여 현황) 추가
  var INTENT_KEY = 'cnr-event:intent', INTENT_TTL = 10 * 60 * 1000;
  var SAJU_HINT_KEY = 'cnr-event:saju-open';                       // ← [v1.3] 지난 확인에서 사주운세가 열려 있었는지 (자물쇠를 먼저 그리는 용도로만 씀)
  var TOKEN_KEY = 'sb-seahygtmjvwmwesofyzo-auth-token';            // 로그인 기록이 저장되는 자리 (라이브러리 기본값)
  var ERROR_CODES = ['NOT_SIGNED_IN', 'NOT_ALLOWED', 'INVALID_RECIPIENT', 'EMPTY_BODY', 'BODY_TOO_LONG', 'AUTHOR_LIMIT', 'RECIPIENT_LIMIT', 'FORTUNE_LIMIT', 'FORTUNE_EXHAUSTED', 'NOTE_NOT_FOUND', 'TEAM_ALREADY', 'INVALID_TEAM', 'SAJU_LOCKED', 'SAJU_ALREADY', 'INVALID_BIRTH', 'FORTUNE_NOT_FOUND'];   // ← [v1.9] FORTUNE_NOT_FOUND 추가 (이미 지워진 문구 — 서버 fortune_delete)   // ← [v1.4] 사주운세 3종 추가   // ← [v1.2] 팀 전체 글의 거절 코드 2개 추가
  var RULES_DEFAULT = { wall_max_per_author: null, wall_max_per_recipient: null, wall_body_max: 200, fortune_max: 7, fortune_total: 77 };   // ← [v1.1] Wall 글 수 제한 7·3 → null(제한 없음)   // 서버 값을 받기 전 안내 문구용 — 판정은 늘 서버가 함

  // 로그인 창에서 돌아올 때 붙는 오류 (라이브러리가 주소를 정리하기 전에 먼저 읽어 둠)
  var urlError = (function () {
    var q = new URLSearchParams(location.search), h = new URLSearchParams(location.hash.replace(/^#/, ''));
    return q.get('error_description') || h.get('error_description') || q.get('error') || h.get('error') || '';
  })();
  var returning = /[?&]code=/.test(location.search);              // 로그인 창에서 막 돌아온 상태

  var sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { flowType: 'pkce', detectSessionInUrl: true, persistSession: true, autoRefreshToken: true }
  });

  function pageName() { var f = location.pathname.split('/').pop().replace(/\.html$/, ''); return f || 'index'; }
  function safePage(p) { return PAGES.indexOf(p) >= 0 ? p : 'index'; }

  /* ------------------------------------------------------------
     2) 로그인 상태 — loading(확인 중) · anon(로그인 전) · ok(직원 확인됨) · not_in_roster(명단에 없는 계정)
     ------------------------------------------------------------ */
  var state = { status: 'loading', me: null };
  var listeners = [];
  var readyDone; var ready = new Promise(function (res) { readyDone = res; });
  function setState(status, me) {
    state.status = status; state.me = me || null;
    if (me && me.rules) rules = me.rules;
    renderAccount(); syncMenu();                                   // ← [v1.3] 사주운세 메뉴의 자물쇠도 상태에 맞춤
    listeners.slice().forEach(function (cb) { try { cb(state); } catch (_) {} });
  }
  function onChange(cb) { listeners.push(cb); }

  // 서버 함수 호출. 실패하면 약속된 코드를 담아 던짐 (e.code)
  function codeOf(error) {
    var m = (error && error.message) || '';
    for (var i = 0; i < ERROR_CODES.length; i++) if (m.indexOf(ERROR_CODES[i]) >= 0) return ERROR_CODES[i];
    if (error && (error.code === '42501' || error.code === '28000' || error.code === 'PGRST301' || error.code === 'PGRST302')) return 'NOT_ALLOWED';   // 로그인이 풀렸거나 권한 없음
    if (/fetch|network/i.test(m)) return 'NETWORK';
    return 'UNKNOWN';
  }
  async function rpc(name, args) {
    var res;
    try { res = await sb.rpc(name, args || {}); } catch (err) { var ne = new Error('NETWORK'); ne.code = 'NETWORK'; throw ne; }
    if (res.error) { var e = new Error(res.error.message || 'UNKNOWN'); e.code = codeOf(res.error); throw e; }
    return res.data;
  }

  var rules = RULES_DEFAULT;
  var rulesReady = rpc('event_rules').then(function (r) { if (r) rules = r; return rules; }, function () { return rules; });

  async function refresh() {                                       // 내 정보를 서버에서 다시 받음 (쓴 횟수 등)
    var session = null;
    try { session = (await sb.auth.getSession()).data.session; } catch (_) {}
    if (!session) { setState('anon', null); return state; }
    try {
      var me = await rpc('me');
      if (me && me.status === 'ok') setState('ok', me); else setState('not_in_roster', null);
    } catch (_) { setState('anon', null); }                        // 확인하지 못하면 로그인 전으로 취급 — 동작을 누르면 로그인 페이지가 다시 확인
    return state;
  }

  /* ------------------------------------------------------------
     3) 로그인으로 보내기 · 돌아와서 이어하기
     ------------------------------------------------------------ */
  function goLogin(intent) {
    try { sessionStorage.setItem(INTENT_KEY, JSON.stringify(Object.assign({}, intent || {}, { page: pageName(), t: Date.now() }))); } catch (_) {}
    location.href = 'login.html?next=' + pageName();
  }
  // 로그인돼 있으면 true. 아니면 하려던 동작(intent)을 기억하고 로그인 페이지로 이동한 뒤 false
  async function requireLogin(intent) {
    await ready;
    if (state.status === 'ok') return true;
    goLogin(intent); return false;
  }
  // 로그인 전에 하려던 동작을 한 번만 꺼냄. 이 페이지의 것이 아니거나, 오래됐거나, 로그인하지 않고 돌아왔으면 버림
  function takeIntent() {
    var it = null;
    try { it = JSON.parse(sessionStorage.getItem(INTENT_KEY) || 'null'); sessionStorage.removeItem(INTENT_KEY); } catch (_) {}
    if (!it || it.page !== pageName() || Date.now() - it.t > INTENT_TTL || state.status !== 'ok') return null;
    return it;
  }
  // 회사 계정 로그인 창으로 이동. next: 로그인 뒤 돌아갈 페이지 / other: 다른 계정 고르기
  async function login(next, other) {
    var enabled = false;
    try {                                                          // 로그인 설정이 꺼져 있으면 서버가 오류 글만 보여 주므로 먼저 확인
      var r = await fetch(SUPABASE_URL + '/auth/v1/settings', { headers: { apikey: SUPABASE_KEY } });
      enabled = !!(await r.json()).external.azure;
    } catch (_) {}
    if (!enabled) return { error: 'NOT_READY' };
    if (other) { try { await sb.auth.signOut({ scope: 'local' }); } catch (_) {} }
    var res = await sb.auth.signInWithOAuth({
      provider: 'azure',
      options: {
        scopes: 'email',
        redirectTo: location.origin + location.pathname + '?next=' + safePage(next),
        queryParams: other ? { prompt: 'select_account' } : undefined
      }
    });
    return res.error ? { error: 'FAILED' } : {};
  }
  async function logout() {
    try { await sb.auth.signOut({ scope: 'local' }); } catch (_) {}
    try { sessionStorage.removeItem(INTENT_KEY); } catch (_) {}
    location.reload();
  }

  /* ------------------------------------------------------------
     4) 사람 표시 — 사진이 있으면 사진, 없으면 이름 끝 두 글자
     ------------------------------------------------------------ */
  function initials(name) { return (name || '').trim().slice(-2); }
  var TEAM_ICON = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 7m-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0"/><path d="M3 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/><path d="M21 21v-2a4 4 0 0 0 -3 -3.85"/></svg>';   // ← [v1.2] 팀 표시용 사람들 아이콘 (고정된 그림 — 사용자 입력이 섞이지 않음)
  function setAvatar(el, person) {
    var seq = el._avSeq = (el._avSeq || 0) + 1;                    // ← [v1.2] 이 자리를 몇 번째로 그리는지 — 늦게 도착한 이전 사진을 가려냄
    el.classList.remove('has-img');
    if (person && person.kind === 'team') { el.innerHTML = TEAM_ICON; return; }   // ← [v1.2] 팀: 아이콘
    el.textContent = initials(person && person.name);
    var url = person && (person.avatar_url || person.avatar);
    if (!url) return;
    var img = new Image();
    img.alt = ''; img.decoding = 'async'; img.referrerPolicy = 'no-referrer';
    img.onload = function () { if (el._avSeq !== seq) return; el.textContent = ''; el.appendChild(img); el.classList.add('has-img'); };   // 못 받으면 두 글자 그대로   ← [v1.2] 그 사이 다른 대상을 그렸으면 버림
    img.src = url;
  }

  /* ------------------------------------------------------------
     5) 헤더의 계정 자리
     ------------------------------------------------------------ */
  var box = null, menuOpen = false;
  function closeMenu() { if (!menuOpen) return; menuOpen = false; renderAccount(); }
  function renderAccount() {
    if (!box) return;
    box.textContent = '';
    var hasToken = false; try { hasToken = !!localStorage.getItem(TOKEN_KEY); } catch (_) {}
    if (state.status === 'loading' && (hasToken || returning)) {   // 확인 중 — 로그인 기록이 없으면 기다리지 않고 바로 "로그인" 버튼
      var sk = document.createElement('span'); sk.className = 'acct-skel sk'; sk.setAttribute('aria-hidden', 'true'); box.appendChild(sk); return;
    }
    if (state.status !== 'ok') {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'acct-login'; b.textContent = 'LOGIN'; b.setAttribute('aria-label', '로그인');   // ← [v1.11] 글자 LOGIN (이전: 로그인), 읽기는 그대로
      b.addEventListener('click', function () { goLogin(null); });
      box.appendChild(b); return;
    }
    var me = state.me;
    var chip = document.createElement('button'); chip.type = 'button'; chip.className = 'acct-chip';
    chip.setAttribute('aria-haspopup', 'true'); chip.setAttribute('aria-expanded', String(menuOpen));
    chip.setAttribute('aria-label', me.name + ' 님 계정 메뉴');
    var av = document.createElement('span'); av.className = 'acct-av'; setAvatar(av, me);
    var nm = document.createElement('span'); nm.className = 'acct-name'; nm.textContent = me.name;
    chip.append(av, nm);
    chip.addEventListener('click', function (e) { e.stopPropagation(); menuOpen = !menuOpen; renderAccount(); if (menuOpen) { var o = box.querySelector('.acct-out'); if (o) o.focus({ preventScroll: true }); } });
    box.appendChild(chip);
    if (menuOpen) {
      var m = document.createElement('div'); m.className = 'acct-menu';
      var n2 = document.createElement('b'); n2.textContent = me.name;
      var d2 = document.createElement('span'); d2.textContent = me.dept || '';
      var out = document.createElement('button'); out.type = 'button'; out.className = 'acct-out';
      out.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-2"/><path d="M9 12h12l-3-3m0 6 3-3"/></svg>';
      out.appendChild(document.createTextNode('로그아웃'));
      out.addEventListener('click', logout);
      m.addEventListener('click', function (e) { e.stopPropagation(); });
      m.append(n2, d2, out); box.appendChild(m);
    }
  }
  function mountAccount() {
    var top = document.querySelector('header.top'); if (!top || box) return;
    box = document.createElement('div'); box.className = 'acct'; top.appendChild(box);
    renderAccount(); syncMenu(); menuInit(); menuWatchAcct();      // ← [v1.3]   ← [v1.10] showCurrentMenu → menuInit(보통은 menuInitEarly 가 이미 맞춤) + 계정 자리 폭 지켜보기
  }
  document.addEventListener('click', closeMenu);

  /* ← [v1.6] 헤더 위 흐르는 띠 배너 — 문구·속도는 여기 한 곳 */
  /* ← [v1.8] 누르면 뜨는 영상(film)의 파일·이름도 여기 한 곳 */
  var GIFT = { speed: 30, texts: [['ko', '12월 15일 특별한 선물이 찾아옵니다!'], ['en', 'SECRET GIFT']],   // speed: 초당 px, 오른쪽으로
    film: { src: 'assets/gift-film.mp4', poster: 'assets/gift-film-poster.jpg', label: '선물 예고 영상' } };   // ← [v1.8]
  var GIFT_T0 = 'cnr-gift-t0';                                     // ← [v1.8] 흐름이 시작된 시각을 탭에 기억하는 이름 (이전: 글자 그대로 두 번 적음)
  var giftBar = null, giftAnim = null;                             // ← [v1.8] 띠와 띠의 흐름 (영상 창이 여닫을 때 멈추고 이어 감)
  function giftT0() { var t = 0; try { t = +sessionStorage.getItem(GIFT_T0) || 0; } catch (_) {} return t; }   // ← [v1.8]
  function giftKeep() {                                            // ← [v1.8] 지금 흐름 위치를 탭에 기억 — 다음 페이지가 이어받음
    if (!giftAnim) return;
    try { sessionStorage.setItem(GIFT_T0, String(Math.round(Date.now() - (giftAnim.currentTime || 0)))); } catch (_) {}
  }
  function giftRun(on) { if (!giftAnim) return; if (on) { giftAnim.play(); giftKeep(); } else giftAnim.pause(); }   // ← [v1.8]
  function mountGift() {
    var top = document.querySelector('header.top'); if (!top || giftBar) return;   // ← [v1.8] 한 번만 (이전: .ev-gift 를 찾아서 확인)
    var bar = giftBar = document.createElement('div'); bar.className = 'ev-gift';
    bar.setAttribute('role', 'button'); bar.tabIndex = 0; bar.setAttribute('aria-label', GIFT.film.label + ' 보기');   // ← [v1.8] 누를 수 있는 띠
    var track = document.createElement('div'); track.className = 'ev-gift-track'; bar.appendChild(track);
    top.parentNode.insertBefore(bar, top);
    var n = GIFT.texts.length, sets = 0, unit = 0;                 // ← [v1.8] sets: 지금까지 넣은 묶음 수, unit: 한 묶음의 폭
    if (!giftT0()) { try { sessionStorage.setItem(GIFT_T0, String(Date.now())); } catch (_) {} }   // ← [v1.8] 이 탭의 첫 페이지: 지금을 시작 시각으로
    function addSet(hidden) {
      GIFT.texts.forEach(function (t) { var s = document.createElement('span'); s.className = t[0]; s.textContent = t[1]; if (hidden) s.setAttribute('aria-hidden', 'true'); track.appendChild(s); });
      sets++;                                                      // ← [v1.8]
    }
    // ← [v1.8] 다시 잴 때 문구를 지우고 새로 만들지 않음. 모자란 묶음만 덧붙이고, 묶음 폭이 달라졌을 때만 지금까지 흘러온 거리(px)를 그대로 둔 채 흐름을 다시 맞춤
    //          (이전: 창 크기가 바뀌거나 글꼴이 도착할 때마다 전부 다시 만들고 시작 위치를 잘못 계산 → 문구가 튀어 보임)
    function fit() {
      if (!sets) { addSet(false); addSet(true); }                  // 첫 묶음 + 폭을 재기 위한 둘째 묶음
      var kids = track.children;
      var u = kids[n].getBoundingClientRect().left - kids[0].getBoundingClientRect().left; if (!(u > 0)) return;   // 한 묶음의 폭 (문구 사이 여백 포함)
      var need = Math.ceil(window.innerWidth / u) + 1; while (sets < need) addSet(true);   // 화면 폭 + 한 묶음을 채울 만큼만 덧붙임
      if (giftAnim && Math.abs(u - unit) < 0.5) return;            // 묶음 폭이 그대로면 흐름은 건드리지 않음
      var px = giftAnim ? (giftAnim.currentTime || 0) / 1000 * GIFT.speed : (Date.now() - giftT0()) / 1000 * GIFT.speed;   // 지금까지 흘러온 거리
      var paused = giftAnim && giftAnim.playState === 'paused';
      if (giftAnim) giftAnim.cancel();
      unit = u; px = ((px % unit) + unit) % unit;
      giftAnim = track.animate([{ transform: 'translate3d(' + (-unit).toFixed(2) + 'px,0,0)' }, { transform: 'translate3d(0,0,0)' }],
        { duration: unit / GIFT.speed * 1000, iterations: Infinity });   // 한 묶음 폭만큼 오른쪽으로 가면 제자리 — 이음매 없음, 늘 30px/초
      giftAnim.currentTime = px / GIFT.speed * 1000;
      if (paused) giftAnim.pause();
      giftKeep();
    }
    function resync() { if (giftAnim && unit) { giftAnim.currentTime = (((Date.now() - giftT0()) / 1000 * GIFT.speed) % unit) / GIFT.speed * 1000; } }   // ← [v1.8] 미리 그려 둔 페이지·되살아난 페이지: 떠나온 페이지의 위치에 맞춤
    fit();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);   // 글꼴이 도착하면 폭이 달라지므로 다시 잼
    var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(fit, 150); });
    if (document.prerendering) document.addEventListener('prerenderingchange', resync, { once: true });   // ← [v1.8]
    window.addEventListener('pageshow', function (e) { if (e.persisted) resync(); });   // ← [v1.8]
    window.addEventListener('pagehide', function () { if (!filmOpen) giftKeep(); });   // ← [v1.8]
    if (window.matchMedia && window.matchMedia('(hover: hover)').matches) {   // ← [v1.8] 마우스를 올리면 멈춤 (이전: CSS 로 멈춤)
      bar.addEventListener('mouseenter', function () { giftRun(false); });
      bar.addEventListener('mouseleave', function () { if (!filmOpen) giftRun(true); });
    }
    bar.addEventListener('click', function () { openFilm(bar); });   // ← [v1.8] 누르면 영상
    bar.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openFilm(bar); } });   // ← [v1.8]
  }
  // ← [v1.8] 띠는 헤더가 읽히는 순간 바로 넣음 — 첫 화면에 띠가 이미 있음 (이전: 페이지를 다 읽은 뒤에 넣어 첫 화면·메뉴 전환에서 띠가 뒤늦게 나타남)
  function mountGiftEarly() {
    if (document.querySelector('header.top')) { mountGift(); return; }
    if (document.readyState !== 'loading' || !window.MutationObserver) return;   // 다 읽었는데 헤더가 없는 페이지(로그인)
    var mo = new MutationObserver(function () { if (document.querySelector('header.top')) { mo.disconnect(); mountGift(); } });
    mo.observe(document.documentElement, { childList: true, subtree: true });
    document.addEventListener('DOMContentLoaded', function () { mo.disconnect(); });
  }

  /* ------------------------------------------------------------
     5-1b) 띠 배너를 누르면 뜨는 영상 창   ← [v1.8]
     ------------------------------------------------------------ */
  var film = null, filmV = null, filmX = null, filmS = null, filmFrom = null, filmOpen = false, filmHeld = [];
  function filmSound(on) {                                         // 소리 버튼 모양·이름을 지금 상태에 맞춤 (송년사 소리 버튼과 같은 규칙)
    filmV.muted = !on; filmS.classList.toggle('is-on', on);
    filmS.setAttribute('aria-pressed', String(on)); filmS.setAttribute('aria-label', on ? '소리 끄기' : '소리 켜기');
  }
  function filmKeys(e) {                                           // 창이 열려 있는 동안의 키 — 뒤 페이지(메뉴 넘김·Wall·확대 보기)로 넘기지 않음
    e.stopPropagation();
    if (e.key === 'Escape') { e.preventDefault(); closeFilm(); return; }
    if (e.key === 'Tab') {                                         // Tab 은 닫기 ↔ 소리 두 버튼 사이에서만 돎
      e.preventDefault();
      (document.activeElement === filmX ? filmS : filmX).focus({ preventScroll: true });
      return;
    }
    var onBtn = e.target === filmX || e.target === filmS;
    if (!(onBtn && (e.key === 'Enter' || e.key === ' '))) e.preventDefault();   // 버튼 누르기만 남기고 나머지(화살표·스페이스 스크롤 등)는 막음
  }
  function buildFilm() {
    film = document.createElement('div'); film.className = 'ev-film is-loading'; film.hidden = true;
    film.setAttribute('role', 'dialog'); film.setAttribute('aria-modal', 'true'); film.setAttribute('aria-label', GIFT.film.label);
    var icon = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
    film.innerHTML = '<div class="ev-film-rot"><div class="ev-film-stage"><video playsinline webkit-playsinline preload="auto" disablepictureinpicture></video></div>' +
      '<button type="button" class="ev-film-x" aria-label="닫기">' + icon + '<path d="M6 6l12 12M18 6 6 18"/></svg></button>' +
      '<button type="button" class="ev-film-snd is-on" aria-pressed="true" aria-label="소리 끄기">' +
        icon.replace('<svg ', '<svg class="i-off" ') + '<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M3 3l18 18"/></svg>' +
        icon.replace('<svg ', '<svg class="i-on" ') + '<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg></button></div>';
    filmV = film.querySelector('video'); filmX = film.querySelector('.ev-film-x'); filmS = film.querySelector('.ev-film-snd');
    filmV.poster = GIFT.film.poster; filmV.src = GIFT.film.src;    // 영상은 띠를 처음 누를 때 받기 시작 — 페이지 첫 로딩과 무관
    filmV.addEventListener('playing', function () { film.classList.remove('is-loading'); });
    filmV.addEventListener('waiting', function () { film.classList.add('is-loading'); });
    filmV.addEventListener('ended', function () { film.classList.remove('is-loading'); });   // 끝나면 마지막 장면에 멈춤
    filmV.addEventListener('error', function () { if (!filmOpen) return; closeFilm(); toast('영상을 불러오지 못했어요. 잠시 후 다시 눌러 주세요.'); });
    filmX.addEventListener('click', closeFilm);
    filmS.addEventListener('click', function () { filmSound(filmV.muted); });
    ['wheel', 'touchmove'].forEach(function (t) { film.addEventListener(t, function (e) { e.preventDefault(); e.stopPropagation(); }, { passive: false }); });   // 뒤 페이지가 스크롤·확대되지 않게
    ['touchstart', 'touchend', 'pointerdown'].forEach(function (t) { film.addEventListener(t, function (e) { e.stopPropagation(); }, { passive: true }); });   // 메뉴 넘김(page-snap)이 손짓을 받지 않게
    document.body.appendChild(film);
  }
  function openFilm(from) {
    if (filmOpen) return;
    gaTrack('gift_film_play');                                     // ← [v1.12] GA: 선물 예고 영상 열기
    if (!film) buildFilm();
    filmOpen = true; filmFrom = from || null; filmHeld = [];
    var vs = document.querySelectorAll('video');                   // 재생 중이던 다른 영상(송년사)은 멈춰 두었다가 닫을 때 이어 재생
    for (var i = 0; i < vs.length; i++) { if (vs[i] !== filmV && !vs[i].paused && !vs[i].ended) { vs[i].pause(); filmHeld.push(vs[i]); } }
    giftRun(false);                                                // 가려진 띠는 멈춰 둠
    film.hidden = false; film.classList.add('is-loading');
    try { filmV.currentTime = 0; } catch (_) {}
    filmSound(true);                                               // 눌러서 여는 것이라 소리를 켠 채 시작
    var p = filmV.play();
    if (p && p.catch) p.catch(function () { if (!filmOpen) return; filmSound(false); var q = filmV.play(); if (q && q.catch) q.catch(function () {}); });   // 소리 재생이 막힌 브라우저: 소리 없이 시작
    window.addEventListener('keydown', filmKeys, true);
    filmX.focus({ preventScroll: true });
  }
  function closeFilm() {
    if (!filmOpen) return;
    filmOpen = false;
    window.removeEventListener('keydown', filmKeys, true);
    filmV.pause(); try { filmV.currentTime = 0; } catch (_) {}
    film.hidden = true;
    for (var i = 0; i < filmHeld.length; i++) { var p = filmHeld[i].play(); if (p && p.catch) p.catch(function () {}); }
    filmHeld = [];
    giftRun(true);
    if (filmFrom && filmFrom.focus) filmFrom.focus({ preventScroll: true });
    filmFrom = null;
  }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

  /* ------------------------------------------------------------
     5-2) 사주운세 메뉴 잠금   ← [v1.3]
     ------------------------------------------------------------ */
  // 열람 자격의 판정은 여기 한 곳 — 로그인한 직원이고 격려 한마디를 한 번이라도 남겼는지
  function sajuUnlocked() { return state.status === 'ok' && !!state.me && state.me.wall_written > 0; }
  function syncMenu() {                                            // 메뉴의 자물쇠 표시를 지금 상태에 맞춤
    var open = sajuUnlocked();
    if (state.status === 'loading') { try { open = sessionStorage.getItem(SAJU_HINT_KEY) === '1'; } catch (_) {} }   // 확인 중: 지난 결과로 먼저 그림
    else { try { if (open) sessionStorage.setItem(SAJU_HINT_KEY, '1'); else sessionStorage.removeItem(SAJU_HINT_KEY); } catch (_) {} }
    var links = document.querySelectorAll('.menu a[data-saju]');
    for (var i = 0; i < links.length; i++) {
      if (open) { links[i].removeAttribute('data-locked'); links[i].removeAttribute('aria-haspopup'); }
      else { links[i].setAttribute('data-locked', ''); links[i].setAttribute('aria-haspopup', 'dialog'); }
    }
  }
  var gate = null, gateFrom = null;
  function closeGate() {
    if (!gate || gate.hidden) return;
    gate.hidden = true;
    if (skyStop) { skyStop(); skyStop = null; }                    // ← [v1.5] 창을 닫으면 별 그리기를 멈춤
    if (gateFrom && gateFrom.focus) gateFrom.focus({ preventScroll: true });
    gateFrom = null;
  }
  var skyStop = null, skyLoading = false;                          // ← [v1.5] 잠금 안내 창의 밤하늘
  function startSky() {                                            // ← [v1.5] 창이 열려 있을 때만 별을 그림
    if (!gate || gate.hidden || skyStop) return;
    if (window.cnrNightSky) { skyStop = window.cnrNightSky.start(gate.querySelector('.ev-gate-sky canvas')); return; }
    if (skyLoading) return;
    skyLoading = true;                                             // 별 그리는 파일은 창이 처음 열릴 때 한 번만 불러옴 (사주 페이지는 이미 갖고 있음)
    var s = document.createElement('script'); s.src = 'assets/night-sky.js?v=1.2';   // ← [v1.9] 판 번호 — 사주 · 로그인 페이지 · bgm.js 입장 화면과 같은 주소 (이전: 번호 없음 → 같은 파일을 두 번 받음)
    s.onload = startSky; s.onerror = function () { skyLoading = false; };   // 못 불러오면 별 없이 밤하늘 바탕만 보임
    document.head.appendChild(s);
  }
  function openGate(from) {                                        // 잠금 안내 창
    if (!gate) {
      gate = document.createElement('div'); gate.className = 'ev-gate'; gate.hidden = true;
      gate.setAttribute('role', 'dialog'); gate.setAttribute('aria-modal', 'true'); gate.setAttribute('aria-labelledby', 'evGateTitle');
      gate.innerHTML = '<div class="ev-gate-sky" aria-hidden="true"><canvas></canvas></div>' +   // ← [v1.5] 밤하늘 층 (창 뒤 전체)
        '<div class="ev-gate-card"><i class="lock" aria-hidden="true"></i>' +
        '<h2 id="evGateTitle">격려 한마디를 남기면<br>2027년 운세가 열려요</h2>' +
        '<p>동료에게 한마디를 남긴 분께 정미년 사주운세를 열어 드립니다.</p>' +
        '<div class="ev-gate-acts"><button type="button" class="ev-gate-x">닫기</button><a class="ev-gate-go" href="wall.html">격려 한마디 남기러 가기</a></div>' +
        '<button type="button" class="ev-gate-login">이미 남겼어요 · 로그인하고 열기</button></div>';
      gate.addEventListener('click', function (e) { if (e.target === gate) closeGate(); });   // 창 바깥을 누르면 닫힘
      gate.querySelector('.ev-gate-x').addEventListener('click', closeGate);
      gate.querySelector('.ev-gate-go').addEventListener('click', function (e) { if (pageName() === 'wall') { e.preventDefault(); closeGate(); } });   // 이미 Wall 이면 창만 닫음
      gate.querySelector('.ev-gate-login').addEventListener('click', function () { location.href = 'login.html?next=saju'; });   // 로그인 뒤 사주 페이지가 자격을 다시 확인
      gate.addEventListener('keydown', function (e) {             // 창이 열려 있는 동안 Tab 은 창 안에서만 돎
        if (e.key !== 'Tab') return;
        var f = Array.prototype.filter.call(gate.querySelectorAll('button, a[href]'), function (el) { return !el.hidden; });
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      });
      document.body.appendChild(gate);
    }
    gate.querySelector('.ev-gate-login').hidden = state.status === 'ok';   // 로그인 전(또는 명단에 없는 계정)에만
    gateFrom = from || null; gate.hidden = false;
    startSky();                                                    // ← [v1.5]
    gate.querySelector('.ev-gate-go').focus({ preventScroll: true });
  }
  document.addEventListener('click', function (e) {               // 잠긴 사주운세 메뉴를 누르면 이동 대신 안내 창
    var a = e.target && e.target.closest ? e.target.closest('.menu a[data-saju]') : null;
    if (!a || a.getAttribute('aria-current') === 'page') return;   // 사주 페이지 안에서는 페이지가 직접 잠금 화면을 보여 줌
    if (state.status === 'loading') {                              // 확인 중: 끝난 뒤 판정
      e.preventDefault();
      var href = a.href;
      ready.then(function () { if (sajuUnlocked()) location.href = href; else openGate(a); });
      return;
    }
    if (!sajuUnlocked()) { e.preventDefault(); openGate(a); }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeGate(); });
  // ← [v1.10] (이전 showCurrentMenu 삭제 — 휴대폰에서 끝 메뉴가 가운데에 오지 못하고, 글꼴 적용 전에 한 번만 재서 어긋나던 함수. 아래 5-3 으로 대체)

  /* ------------------------------------------------------------
     5-3) 헤더 메뉴 가운데 정렬   ← [v1.10] (고지 확정 12/11 — 휴대폰 A안 · PC B안, 모양은 event-core.css v1.22)
       · 지금 보는 메뉴의 글자 한가운데 = 화면 가로 한가운데 (휴대폰 · PC 공통 판정 menuGap 한 곳)
       · 휴대폰(760px 이하): 옆으로 미는 메뉴 줄의 스크롤 위치로 맞춤. 줄 양 끝 여백(--menu-pad-l/r)을 "화면 절반 − 끝 메뉴 절반"으로 둬서
         첫 메뉴 · 마지막 메뉴도 가운데까지 감. 손으로 밀다 놓으면 CSS 스냅이 가장 가까운 메뉴를 가운데에 세움
       · PC(761px 이상): 메뉴 줄(.menu-track) 전체를 옆으로 옮겨 맞춤. 이름 오른쪽 ~ 계정 왼쪽 사이만 보이고 바깥은 흐려짐(--menu-l/r)
       · 메뉴를 옮길 때: 떠나는 페이지가 지금 위치를 탭에 기억(MENU_POS) → 새 페이지는 그 위치에서 시작해 새 메뉴 쪽으로 미끄러짐(MENU_MS)
         (페이지 전환 중에도 보이도록 메뉴 줄은 page-snap.css 에서 따로 찍음 — site-menu)
       · 글꼴 도착 · 창 크기 · 자물쇠 표시 · 계정 자리 변화는 ResizeObserver 로 받아 다시 맞춤. 움직이는 중에는 매 프레임 목표를 다시 잼
       · 메뉴 줄은 마우스로도 움직임: 끌기 · 휠(한 칸씩) — 휴대폰 줄(좁은 PC 창) · PC 줄 모두. 이때는 보여 주기만 하고 페이지는 바꾸지 않음
       (PC 에서 지금 메뉴가 끝 메뉴면 반대쪽 끝 메뉴가 계정 쪽 흐림 밖으로 나가므로, 끌기 · 휠로 꺼내 볼 수 있게)
     ------------------------------------------------------------ */
  var MENU_POS = 'cnr-event:menu-pos';                             // 떠나는 페이지의 메뉴 줄 위치 { x, mode, w, from, at }
  var MENU_MS = 450, MENU_KEEP = 8000, MENU_SIDE = 24;             // 미끄러지는 시간 · 기억 유효 시간 · PC 이름/계정과의 간격 (흐림 폭 48px 은 event-core.css 한 곳)
  var menuQ = window.matchMedia ? matchMedia('(max-width: 760px)') : { matches: false };   // event-core.css 의 휴대폰 기준과 같은 값
  var menuReduce = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var menu = null, menuX = 0, menuRaf = 0, menuMoving = false, menuRevealed = false, menuLayoutRaf = 0;
  function menuMode() { return menuQ.matches ? 'm' : 'd'; }
  function menuCenter() { return document.documentElement.clientWidth / 2; }   // 화면 가로 한가운데 (세로 스크롤바 제외)
  function menuGap(a) { var r = a.getBoundingClientRect(); return (r.left + r.width / 2) - menuCenter(); }   // 메뉴 글자 한가운데가 화면 가운데에서 떨어진 거리 (+ 오른쪽)
  function menuNow() { return menuMode() === 'm' ? menu.strip.scrollLeft : menuX; }
  function menuTarget() {                                          // 지금 메뉴가 정중앙에 오는 위치값 (휴대폰 scrollLeft · PC translateX)
    var g = menuGap(menu.cur);
    return menuMode() === 'm' ? menu.strip.scrollLeft + g : menuX - g;
  }
  function menuSet(v) {
    if (menuMode() === 'm') { menu.strip.scrollLeft = v; return; }
    menuX = v; menu.track.style.transform = 'translateX(' + v.toFixed(2) + 'px)';
  }
  function menuLayout() {                                          // 모양 계산: 휴대폰 양 끝 여백 · PC 보이는 구간
    var s = menu.strip, hd = menu.header;
    if (menuMode() === 'm') {
      menu.track.classList.remove('is-placed'); menu.track.style.transform = '';
      var sr = s.getBoundingClientRect(), c = menuCenter(), first = menu.links[0], last = menu.links[menu.links.length - 1];
      s.style.setProperty('--menu-pad-l', Math.max(0, c - sr.left - first.offsetWidth / 2).toFixed(1) + 'px');
      s.style.setProperty('--menu-pad-r', Math.max(0, sr.right - c - last.offsetWidth / 2).toFixed(1) + 'px');
      return;
    }
    var hr = hd.getBoundingClientRect(), logo = hd.querySelector(':scope > b'), acct = hd.querySelector(':scope > .acct');
    var L = logo ? logo.getBoundingClientRect().right - hr.left + MENU_SIDE : 0;
    var R = acct && acct.offsetWidth ? acct.getBoundingClientRect().left - hr.left - MENU_SIDE : hr.width;
    s.style.setProperty('--menu-l', L.toFixed(1) + 'px'); s.style.setProperty('--menu-r', R.toFixed(1) + 'px');
    if (!menu.track.classList.contains('is-placed')) { menu.track.classList.add('is-placed'); menuX = 0; menu.track.style.transform = 'translateX(0px)'; }   // CSS 기본값(가운데 묶음)에서 계산용 자리(왼쪽 0)로
  }
  function menuStop() { cancelAnimationFrame(menuRaf); menuMoving = false; if (menu) menu.strip.style.scrollSnapType = ''; }
  function menuSlide(to) {                                         // to: 지정 위치(휠·끌기) / 없으면 지금 메뉴. 목표는 매 프레임 다시 잼 (글꼴이 도착해 폭이 바뀌어도 정확히 멈춤)
    menuStop();
    if (menuReduce.matches) { menuSet(to != null ? to : menuTarget()); return; }
    var from = menuNow(), t0 = performance.now();
    menuMoving = true; menu.strip.style.scrollSnapType = 'none';   // 움직이는 동안은 스냅이 끌어당기지 않게
    (function step(t) {
      var p = Math.min(1, (t - t0) / MENU_MS), e = 1 - Math.pow(1 - p, 3);   // 처음 빠르게, 끝에서 부드럽게 멈춤
      var goal = to != null ? to : menuTarget();
      menuSet(from + (goal - from) * e);
      if (p < 1) menuRaf = requestAnimationFrame(step); else menuStop();
    })(t0);
  }
  function menuPlace() { if (menu && !menuMoving && !menu.dragging) { menuLayout(); menuSet(menuTarget()); } }   // 바로 맞춤 (움직임 없음)
  function menuSave() {                                            // 떠나기 직전 위치를 탭에 기억
    if (!menu) return;
    try { sessionStorage.setItem(MENU_POS, JSON.stringify({ x: menuNow(), mode: menuMode(), w: document.documentElement.clientWidth, from: pageName(), at: Date.now() })); } catch (_) {}
  }
  function menuArrive() {                                          // 페이지가 화면에 나오는 순간: 앞 페이지 위치에서 시작해 미끄러짐 (처음 열기·새로고침은 바로 맞춤)
    if (!menu) return;
    var s = null; try { s = JSON.parse(sessionStorage.getItem(MENU_POS) || 'null'); } catch (_) {}
    menuStop(); menuLayout();
    var ok = s && s.from !== pageName() && Date.now() - s.at < MENU_KEEP && s.mode === menuMode() && Math.abs(s.w - document.documentElement.clientWidth) < 2 && isFinite(s.x);
    if (!ok || menuReduce.matches) { menuSet(menuTarget()); return; }
    menuSet(s.x); menuSlide();
  }
  function menuRelayout() {                                        // 크기 변화 → 다음 프레임에 한 번만 다시 맞춤
    cancelAnimationFrame(menuLayoutRaf);
    menuLayoutRaf = requestAnimationFrame(function () { if (!menu) return; if (menuMoving) menuLayout(); else menuPlace(); });
  }
  function menuPosOf(a) { return menuMode() === 'm' ? menu.strip.scrollLeft + menuGap(a) : menuX - menuGap(a); }   // ← 메뉴 a 가 정중앙에 오는 위치값
  function menuNearest(step) {                                     // 지금 가운데에 가장 가까운 메뉴(+step 칸)의 정중앙 위치
    var best = 0, bd = Infinity;
    for (var i = 0; i < menu.links.length; i++) { var d = Math.abs(menuGap(menu.links[i])); if (d < bd) { bd = d; best = i; } }
    var i2 = Math.max(0, Math.min(menu.links.length - 1, best + (step || 0)));
    return menuPosOf(menu.links[i2]);
  }
  function menuMouse() {                                           // 마우스로 메뉴 줄 움직이기 — 끌기 · 휠 (휴대폰 줄 · PC 줄 공통. 터치는 휴대폰 줄의 브라우저 기본 밀기 그대로)
    var s = menu.strip, startX = 0, startV = 0, down = false, acc = 0, accT = 0, justDragged = false;
    function movable() { return menuMode() === 'd' || s.scrollWidth > s.clientWidth + 1; }
    function clampD(v) {                                           // PC: 첫 메뉴 ~ 마지막 메뉴가 정중앙에 오는 범위 안에서만
      var a = menuPosOf(menu.links[0]), b = menuPosOf(menu.links[menu.links.length - 1]);
      return Math.max(Math.min(a, b), Math.min(Math.max(a, b), v));
    }
    s.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0 || !movable()) return;
      down = true; menu.dragging = false; startX = e.clientX; startV = menuNow();
    });
    s.addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - startX;
      if (!menu.dragging) { if (Math.abs(dx) < 5) return; menu.dragging = true; menuStop(); s.style.scrollSnapType = 'none'; s.classList.add('is-drag'); try { (menuMode() === 'm' ? s : menu.track).setPointerCapture(e.pointerId); } catch (_) {} }   // PC 줄 틀(.menus)은 눌리지 않는 층이라 묶음에 잡음
      if (menuMode() === 'm') s.scrollLeft = startV - dx; else menuSet(clampD(startV + dx));   // 휴대폰 줄은 스크롤, PC 줄은 옮기기
    });
    function up() {
      if (!down) return; down = false;
      if (!menu.dragging) return;
      menu.dragging = false; s.classList.remove('is-drag'); justDragged = true; setTimeout(function () { justDragged = false; }, 0);
      menuSlide(menuNearest(0));                                   // 놓으면 가장 가까운 메뉴가 가운데로
    }
    s.addEventListener('pointerup', up); s.addEventListener('pointercancel', up);
    s.addEventListener('dragstart', function (e) { e.preventDefault(); });   // 링크를 끌면 브라우저가 '링크 끌어 옮기기'를 시작하며 끌기를 끊음(pointercancel) — 막음
    s.addEventListener('click', function (e) { if (justDragged) { e.preventDefault(); e.stopPropagation(); } }, true);   // 끌다 놓은 것은 메뉴 누르기로 보지 않음
    s.addEventListener('wheel', function (e) {
      if (!movable() || e.ctrlKey) return;
      var horiz = Math.abs(e.deltaX) > Math.abs(e.deltaY);
      if (horiz && menuMode() === 'm') return;                     // 휴대폰 줄의 가로 스크롤(트랙패드)은 브라우저 기본 + 스냅
      e.preventDefault(); e.stopPropagation();                     // 메뉴 넘기기(page-snap) · 페이지 스크롤로 넘기지 않음
      var now = performance.now(); if (now - accT > 300) acc = 0; accT = now;
      acc += (horiz ? e.deltaX : e.deltaY) * (e.deltaMode === 1 ? 32 : 1);
      if (Math.abs(acc) < 40) return;                              // 휠 한 칸 = 메뉴 한 칸
      var dir = acc > 0 ? 1 : -1; acc = 0;
      menuSlide(menuNearest(dir));
    }, { passive: false });
  }
  function menuInit() {
    if (menu) return;
    var hd = document.querySelector('header.top'), strip = hd && hd.querySelector('.menus'), track = strip && strip.querySelector('.menu-track');
    var links = strip ? strip.querySelectorAll('.menu a') : [], cur = strip && strip.querySelector('.menu a[aria-current="page"]');
    if (!track || !cur || !links.length) return;                   // 헤더 · 메뉴가 없는 페이지(로그인)
    menu = { header: hd, strip: strip, track: track, links: links, cur: cur, dragging: false };
    menuMouse();
    strip.addEventListener('touchstart', menuStop, { passive: true });   // 미끄러지는 중에 손가락으로 밀면 손가락이 이김
    strip.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.menu a')) menuSave(); }, true);   // 메뉴를 누른 순간 위치 기억
    if (window.ResizeObserver) {
      var ro = new ResizeObserver(menuRelayout);
      ro.observe(hd); ro.observe(strip);
      for (var i = 0; i < links.length; i++) ro.observe(links[i]);   // 글꼴 도착 · 자물쇠 표시로 메뉴 폭이 바뀜
      var logo = hd.querySelector(':scope > b'); if (logo) ro.observe(logo);
      menu.ro = ro;
    } else window.addEventListener('resize', menuRelayout);
    if (menuQ.addEventListener) menuQ.addEventListener('change', menuPlace);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(menuRelayout);
    if (!('onpagereveal' in window) || menuRevealed) menuArrive(); else { menuLayout(); menuSet(menuTarget()); }   // 화면에 나오기 전: 일단 정중앙에 둠 → pagereveal 에서 앞 페이지 위치로 바꿔 미끄러뜨림
  }
  function menuWatchAcct() { if (menu && menu.ro && box) menu.ro.observe(box); }   // 계정 자리(로그인 버튼 ↔ 사진 동그라미) 폭이 바뀌면 PC 보이는 구간을 다시 잼
  window.addEventListener('pagereveal', function () { menuRevealed = true; if (menu) menuArrive(); });   // 처음 열림 · 뒤로 가기로 되살아남 모두
  window.addEventListener('pageswap', menuSave);                   // 스크롤로 넘기기(page-snap) · 뒤로 가기도 떠나기 직전 위치를 기억
  window.addEventListener('pagehide', menuSave);                   // pageswap 을 모르는 브라우저
  window.addEventListener('pageshow', function (e) { if (e.persisted && !('onpagereveal' in window)) menuArrive(); });   // pagereveal 을 모르는 브라우저의 뒤로 가기
  // 헤더 메뉴는 헤더가 다 읽히는 순간 바로 맞춤 — 첫 화면부터 제자리 (DOMContentLoaded 를 기다리면 긴 페이지에서 한 번 튈 수 있음)
  function menuInitEarly() {
    function ready() { var h = document.querySelector('header.top'); return !!(h && h.nextElementSibling); }   // 헤더 다음 요소가 생김 = 헤더 안쪽을 다 읽음
    if (ready() || document.readyState !== 'loading') { menuInit(); return; }
    if (!window.MutationObserver) return;                          // DOMContentLoaded 의 mountAll 이 맡음
    var mo = new MutationObserver(function () { if (ready()) { mo.disconnect(); menuInit(); } });
    mo.observe(document.documentElement, { childList: true, subtree: true });
    document.addEventListener('DOMContentLoaded', function () { mo.disconnect(); });
  }

  /* ------------------------------------------------------------
     6) 짧은 안내 (화면 아래에 잠깐 떴다 사라짐)
     ------------------------------------------------------------ */
  var toastEl = null, toastTimer = 0;
  function toast(msg) {
    if (!toastEl) { toastEl = document.createElement('div'); toastEl.className = 'ev-toast'; toastEl.setAttribute('role', 'status'); document.body.appendChild(toastEl); }
    toastEl.textContent = msg; toastEl.classList.add('on');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { toastEl.classList.remove('on'); }, 3600);
  }

  /* ------------------------------------------------------------
     7) 시작
     ------------------------------------------------------------ */
  // ← [v1.12] GA 행동 이벤트 — 화면 전체 문서(바깥 틀 app.html · 로그인 login.html)의 cnrTrack(assets/analytics.js)으로 넘김. done 은 보낸 뒤 반드시 한 번 불림
  function gaTrack(name, params, done) {                           // ← [v1.12] 이름: 띠 · 메뉴 줄의 지역 변수 track(요소)과 구분
    var f = null;
    try { f = window.top.cnrTrack; } catch (_) {}                  // ← [v1.12] 다른 사이트에 끼워진 경우 등 top 을 못 읽으면 보내지 않음
    if (typeof f === 'function') { try { f(name, params, done); return; } catch (_) {} }
    if (typeof done === 'function') done();                        // ← [v1.12] GA 가 없는 곳(미리보기 · 파일로 열기)에서도 이어서 진행
  }
  window.cnrEvent = {
    ready: ready, state: state, onChange: onChange, refresh: refresh,
    rpc: rpc, rulesReady: rulesReady, get rules() { return rules; },
    requireLogin: requireLogin, goLogin: goLogin, takeIntent: takeIntent, login: login, logout: logout,
    setAvatar: setAvatar, initials: initials, toast: toast,
    pageName: pageName, safePage: safePage, urlError: urlError, returning: returning,
    sajuUnlocked: sajuUnlocked, syncMenu: syncMenu,                // ← [v1.3]
    track: gaTrack                                                 // ← [v1.12] GA 행동 이벤트 (페이지에서는 ev.track)
  };
  function mountAll() { mountGift(); mountAccount(); }             // ← [v1.6] 띠 배너를 먼저 넣음 (v1.8: 보통은 아래 mountGiftEarly 가 이미 넣었고, 여기서는 빠진 경우만 채움)
  mountGiftEarly();                                                // ← [v1.8] 헤더가 읽히는 순간 띠를 넣음
  menuInitEarly();                                                 // ← [v1.10] 헤더가 다 읽히는 순간 메뉴를 정중앙에
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountAll); else mountAll();   // ← [v1.6] mountAccount → mountAll
  // ← [v1.7] 미리 그려지는 중(prerender)이면 내 정보 확인을 미뤘다가 실제로 화면에 나오는 순간에 받음 (이전: 미리 그릴 때 받은 옛 정보가 그대로 화면에 나옴)
  function firstCheck() { refresh().then(function () { readyDone(state); }); }   // ← [v1.7] 첫 확인을 함수로 묶음
  if (document.prerendering) document.addEventListener('prerenderingchange', firstCheck, { once: true });   // ← [v1.7]
  else firstCheck();                                               // ← [v1.7] 보통의 진입은 이전과 같이 바로 확인
  window.addEventListener('pageshow', function (e) { if (e.persisted && state.status !== 'loading') refresh(); });   // ← [v1.7] 뒤로 가기로 되살아난 페이지: 내 정보를 다시 받음
  // 다른 탭에서 로그인·로그아웃하면 이 탭도 맞춤
  sb.auth.onAuthStateChange(function (event) {
    if (event === 'SIGNED_OUT' && state.status !== 'anon' && state.status !== 'loading') setState('anon', null);
  });
})();
