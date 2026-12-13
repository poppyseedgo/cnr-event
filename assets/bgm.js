/*
============================================================
 cnr-event / assets/bgm.js — 배경음악: 입장 화면 + 오른쪽 아래 원형 플레이어 동작
------------------------------------------------------------
 변경 이력
 - 2026-12-14  v3.5  Google 애널리틱스 페이지뷰를 바깥 틀이 보냄 (고지 승인 12/14 — 분석·설계는 assets/analytics.js v1.0)
     · 틀: 안쪽 창에 새 메뉴 문서가 다 열릴 때(DOMContentLoaded · 보조로 load) analytics.js 의 cnrTrackView 를 부름 — 문서 하나에 한 번
     · 바로 연 페이지(redirect): 틀로 옮기기 전에 원래 들어온 곳(document.referrer)을 탭에 적어 둠 → 틀의 첫 페이지뷰가 메일 · 외부 링크 같은 실제 유입 경로를 가짐
       (옮긴 뒤 틀의 referrer 는 옮긴 메뉴 페이지 자신이 되어 원래 들어온 곳이 사라지기 때문)
     · 음악 · 입장 화면 · 주소창 맞추기 동작은 그대로
 - 2026-12-12  v3.4  페이지가 원형 플레이어를 숨길 수 있게 — <html data-bgm-hide> (고지 지시 12/12: 포춘 쿠키 화면에서는 플레이어 숨김)
     · 틀 안쪽 페이지(frame): 팝업 판정(modalCheck)과 같은 길로 틀에 "감춤"을 알림 → 틀은 v3.2 의 감춤(.ev-bgm-under)을 그대로 씀. 다른 메뉴로 옮기면 attachFrame 이 다시 보이게 함
     · 단독 페이지(standalone): 같은 표시를 bgm.css 가 보고 감춤
     · 감추는 것은 플레이어 모양뿐 — 음악은 그대로 이어서 재생 (멈추려면 다른 메뉴에서 플레이어로)
 - 2026-12-10  v3.3  송년사로 열리면 매번 입장 화면 (고지 결정 12/10 · A안 — 새로고침 때 아이폰·사파리에서도 송년사 소리가 나게)
     · 원인: 입장 화면은 탭에서 처음 열 때만 떴음(이 탭 "입장함" 기록). 같은 탭에서 새로고침하면 입장 클릭 없이 송년사가 시작돼,
       브라우저가 소리 자동재생을 막는 사파리 · 아이폰에서는 무음으로 시작하고 화면을 한 번 눌러야 소리가 났음 (브라우저 정책이라 사이트에서 풀 수 없음)
     · 바깥 틀이 새로 열릴 때(새로고침 · 주소로 진입 · 새 탭) 안쪽 창에 열 페이지가 송년사(첫 페이지)면 "입장함" 기록과 상관없이 입장 화면을 띄움
       → 입장 클릭 = 사용자 동작이라 모든 브라우저에서 송년사가 소리 켠 채 처음부터 재생
     · 이때 배경음악도 새로 시작 — 이 탭의 이어 틀기 기록(재생 위치 · 직접 멈춤)을 지움. 로고로 다시 입장할 때(v2.1)와 같은 규칙
     · 다른 메뉴(포춘 쿠키 · Wall · 사진 · 사주)를 새로고침하면 지금처럼 입장 화면 없이 그 페이지 그대로 (탭에서 처음 열 때만 입장 화면)
     · 틀 안에서 메뉴로 송년사에 옮겨 오는 경우는 새로 열리는 것이 아니라 입장 화면 없음 (그대로)
 - 2026-12-10  v3.2  안쪽 페이지에 팝업이 떠 있는 동안 원형 플레이어를 숨김 (고지 지시 12/10 — 검토 버그 1)
     · 원인: v3.0 부터 플레이어는 바깥 틀 문서에 있고 팝업은 안쪽 창 안에 있어, 팝업의 층 번호(35 · 40 · 100)가 아무리 커도 플레이어 위로 올라갈 수 없었음
       → 휴대폰에서 띠 배너 영상 창의 닫기 버튼(96%)·포춘 쿠키 지우기·사진 크게 보기 썸네일·Wall 작성 창 입력칸을 플레이어가 덮음 (실측)
     · 해결: 안쪽 페이지(frame)가 aria-modal 창이 화면에 떠 있는지 살펴 틀에 알림 → 틀은 그동안 플레이어를 감춤(누를 수도 없음). 원래 층 규칙(플레이어 34 < 팝업)과 같은 결과
       판정은 page-snap.js 의 팝업 판정과 같은 기준([aria-modal="true"] 이 화면에 그려져 있는지). 음악은 그대로 재생
     · 감추는 동안에는 빛·타임라인 그리기도 쉼 (보이지 않으므로)
     · 입장 클릭이 안쪽 페이지가 다 열리기 전이면 "입장함" 신호를 그 페이지가 열린 뒤에 전달 (검토 사소한 것 — 이전: 신호가 사라져 직접 끈 소리 기록이 지워지지 않음)
     · 별 그리는 파일 주소에 판 번호를 붙임(사주 · 로그인과 같은 주소 → 한 번만 받음)
     · 비켜 가기: 투명하거나(opacity 0) 감춰진(visibility hidden) 요소는 비켜 가지 않음 + 그 요소의 표시가 바뀌면(class · style · hidden · 전환 끝) 다시 계산
       → 평소에는 투명하게 깔려 있다가 쪽지가 뜨면 나타나는 포춘 쿠키 버튼 줄(.acts)에도 data-bgm-avoid 를 붙일 수 있게 됨 (휴대폰에서 '지우기' 31% 가려짐 — 실측)
 - 2026-12-10  v3.1  송년사는 소리 켜고 · 배경음악은 송년사 동안 멈춤 → 다른 메뉴에서 저절로 시작해 끊기지 않게 (고지 지시 12/10)
     · 원인 1: 입장 클릭 때 틀이 송년사 영상을 무음 그대로 다시 틀었음(영상 소리는 페이지가 정하는데, 페이지에 입장을 알릴 길이 없었음)
       → 입장 클릭 안에서 안쪽 페이지에 "입장함"(cnr:entered)을 먼저 보냄. 송년사가 같은 클릭 안에서 소리 켠 영상을 틀어 모든 브라우저에서 소리가 남
       → 페이지가 입장 화면이 떠 있는지 물을 수 있게 window.cnrEntryOpen() 을 둠 (떠 있으면 영상을 틀지 않고 입장 클릭을 기다림)
     · 원인 2: 송년사 소리 때문에 입장 때 음악을 아예 틀지 않으면, 사파리 · 휴대폰은 나중에 메뉴를 옮겨도 음악을 스스로 틀 허락이 없음(허락은 누른 순간에만 받음)
       → 입장 클릭 안에서 음원을 소리 0 으로 한 번 재생 시도(unlock)해 허락을 받아 둠. 송년사 소리가 나면 곧바로 멈추고, 다른 메뉴로 옮기면 저절로 시작
     · 원인 3: 멈췄던 음악을 다시 틀 때 소리 크기를 직전 값(1)에서 시작해, 로고로 다시 입장할 때 음악이 0.25초쯤 새어 나왔음
       → 멈춰 있던 음악은 늘 소리 0 에서 키움(hush). 이미 0 이면 멈출 때도 기다리지 않고 바로 멈춤
     · 소리 겹침 규칙(송년사 · 영상 창 소리가 나는 동안 음악 멈춤, 끝나거나 끄면 이어 틂)은 그대로
     · 함께 고침: 안쪽 창이 페이지를 바꾸는 찰나(새 문서에 아직 <html> 이 없음)에 플레이어 위치 계산이 돌면 "null 의 style" 오류가 났음 → 빈 문서는 건너뜀
 - 2026-12-10  v3.0  메뉴를 옮겨도 음악이 끊기지 않게 — 바깥 틀(app.html) 구조 (고지 승인 12/10 · 동료 문의 "페이지 이동하면 노래가 멈춤")
     · 원인: 메뉴마다 별도 페이지라 이동할 때 페이지가 통째로 새로 열리며 음악도 사라짐. 새 페이지에서 다시 틀려면 브라우저 허락이 필요한데
       크롬·엣지는 앞 페이지 클릭을 이어받아 허락(짧게 끊김), 사파리·휴대폰은 페이지마다 클릭을 다시 요구 → 멈춤
     · 해결: 바깥 틀(app.html)이 입장 화면 · 원형 플레이어 · 음악을 맡고, 메뉴 페이지는 틀 안쪽 창(iframe)에서만 바뀜 → 틀이 남아 있어 정지 버튼 전까지 계속 재생
     · 이 파일이 세 가지로 동작 (맨 위에서 판단)
       - shell(바깥 틀): 입장 화면 · 플레이어 · 음악. 주소창은 안쪽 페이지 주소로 맞춤(새로고침 · 공유 그대로) · 제목도 안쪽 페이지 제목으로
       - frame(틀 안쪽 페이지): 플레이어를 만들지 않고 틀에 연결만 함 — 소리 겹침 판단(송년사 소리 · 영상 창) · 아래 버튼 비켜 가기 · 로고 → 입장 화면 · 첫 클릭 재생을 틀에 알려 줌
       - redirect(메뉴 페이지를 주소로 바로 연 경우): 그리기 전에 바로 바깥 틀로 옮김 (app?to=원래 주소)
       - standalone(다른 사이트 안에 끼워진 경우 · 파일로 연 경우): v2.1 그대로 (페이지마다 플레이어)
     · 회사 로그인은 틀 안에서 열 수 없어 login.html 이 스스로 틀 밖으로 나감 → 로그인할 때만 음악이 한 번 멈춤
 - 2026-12-10  v2.1  헤더 왼쪽 로고("2026 C&R Year-End Celebration")를 누르면 입장 화면으로 (고지 지시 12/10 — 추천안 확정: 첫 페이지로 이동 + 음악 처음부터)
     · 어느 페이지에서 누르든 첫 페이지(CEO 송년사)로 이동한 뒤 입장 화면을 띄움. 첫 페이지에서 누르면 이동 없이 그 자리에서 입장 화면을 다시 덮음
     · 입장 화면이 떠 있는 동안 배경음악은 멈춤(shouldSound 한 곳에서 판단) → 다시 입장하면 곡 처음부터 · 송년사 영상도 처음부터(v2.0 과 같은 규칙)
     · 로고는 페이지 파일을 고치지 않고 이 파일이 헤더의 이름(.top > b)을 버튼으로 바꿈 — 키보드 Enter · Space 도 됨. 모양(손가락 커서)은 bgm.css
 - 2026-12-10  v2.0  입장 화면 + 원형 플레이어 (고지 지시 12/10 — 채팅 미리보기 확정, 입장 화면은 Figma 'C&R Event · 메뉴별 화면 디자인' 98:2 데스크톱 · 98:216 모바일)
     · 입장 화면: 탭에서 처음 연 페이지에만 뜸(이 탭에 "입장함" 기록). 로그인 화면과 같은 별 배경(assets/night-sky.js, 같은 값) 위에 제목 · 환영 문구 · "입장하기"
       - "입장하기"를 누르는 클릭이 브라우저가 인정하는 사용자 동작이라, 그 순간 배경음악을 틂 → 첫 화면에서는 모든 브라우저(사파리 · 휴대폰 포함)에서 확실히 재생
       - 입장 화면이 덮고 있는 동안: 뒤 페이지는 감춤(깜빡임 방지 — 이 파일은 <head> 에서 바로 읽음) · 자동으로 시작하려는 영상(송년사)은 멈춰 두었다가 입장할 때 처음부터 재생
         · 메뉴 넘기기(page-snap.js)는 aria-modal 창이 떠 있으면 스스로 멈춤 · 입장 뒤 "화면이 다 나타남" 신호(cnr:pageshown)를 다시 보내 Wall 진입 연출이 입장 뒤에 보이게
       - 크기: Figma 프레임(가로 화면 1440×900 · 세로 화면 390×844) 비율 그대로 키우고 줄임 — 모양은 bgm.css
     · 플레이어: 알약 → 오른쪽 아래 원형(72px). 가운데 = 재생/일시정지, 테두리 = 타임라인(12시에서 시계 방향), 왼쪽 위 작은 스피커 = 곡명 · 시간 · 볼륨 창
       - 바탕은 반투명 유리(바탕 60% · 뒤 블러 16px), 색은 미리보기 기본(A안) — 값은 bgm.css 한 곳
     · 아래 버튼 비켜 가기: 플레이어 실제 위치(오른쪽 끝) 기준으로 겹침 판단 (이전: 가운데 알약 기준 계산)
 - 2026-12-10  v1.2  자동재생이 안 되던 문제 수정 (고지 보고 12/10 — "음악이 자동 재생 안 됨")
     · 원인: v1.0(기본 꺼짐)은 페이지를 떠날 때마다 탭에 want:false 를 적었고, v1.1 은 그 기록을 "직원이 직접 멈춤"으로 읽음
       → v1.0 때 열어 둔 탭은 멈춘 적이 없는데도 자동재생·첫 클릭 재생이 모두 꺼져 있었음
     · 기록에 형식 번호(v: 2)를 붙이고 "일시정지 버튼으로 멈춤(userPaused)"만 따로 적음. 형식 번호 없는 옛 기록의 재생 여부는 무시(재생 위치는 그대로 이어 씀)
 - 2026-12-10  v1.1  자동재생 (고지 지시 12/10 — A안: 열자마자 재생 시도, 막히면 화면을 처음 누르는 순간 재생)
     · 페이지를 열면 바로 재생을 시도. 브라우저가 막으면(첫 방문 크롬·사파리·휴대폰 전부) 화면 어디든 처음 클릭·탭·키 입력하는 순간 재생
       (브라우저는 클릭·탭·키만 "사용자가 손댔다"로 인정 — 휠 스크롤·마우스 올리기는 인정하지 않음)
     · 사용자가 일시정지를 누르면 그 탭에서는 메뉴를 옮겨도 다시 틀지 않음. 새로 접속하면 다시 자동재생
     · 첫 클릭이 송년사 "소리 켜기"면 배경음악을 키우지 않고 바로 멈춤 — 소리를 키우기 직전에 다른 소리가 나는지 다시 확인
     · 첫 클릭이 재생 버튼이면 버튼 동작에 맡김 (같은 클릭으로 틀었다가 곧바로 멈추던 문제 방지)
 - 2026-12-10  v1.0  최초 작성 (고지 지시 12/10 — 채팅 프로토타입 A/B/C 중 A안 확정, 음악은 업로드한 "Christmas Village – Aaron Kenny")
     · 재생/일시정지 · 테두리 타임라인(둘레 = 100, 누르거나 끌어서 이동) · 볼륨(창 안 슬라이더) · 소리에 반응하는 블러
     · 소리 분석: 브라우저의 Web Audio 분석기로 매 장 저음·중음·고음 세기를 재서 CSS 변수(--bgm-lo/mid/hi)에 넣음
       분석은 볼륨을 거치기 전 소리로 함 → 볼륨을 줄여도 빛은 그대로 움직임
     · 볼륨은 오디오 처리 단계의 GainNode 로 조절 — 아이폰 사파리는 audio.volume 값을 무시하기 때문 (값은 이 기기에 기억)
     · 페이지를 옮겨도 이어서 재생: 재생 여부·위치·시각을 이 탭에 적어 두고, 다음 페이지가 흘러간 시간만큼 더한 위치에서 이어 틂
       브라우저가 손대기 전 재생을 막으면(사파리 등) 화면은 "일시정지"로 두고, 페이지 어디든 처음 누르는 순간 이어 틂
     · 처음 들어온 사람에게는 저절로 틀지 않음 — 재생 버튼을 눌러야 시작 (브라우저 정책상으로도 손대기 전 소리는 막힘)
     · 다른 소리가 나는 영상(송년사 소리 켜짐 · 띠 배너 영상 창)이 재생되는 동안은 배경음악을 잠시 멈추고, 그 소리가 꺼지거나 멈추면 이어 틂
       단, 그 상태에서 사용자가 직접 재생을 누르면 그대로 틂 (사용자 선택 우선)
     · 아래쪽 버튼과 겹치지 않게: 페이지가 data-bgm-avoid 를 붙인 요소(Wall 아래 버튼줄 · 포춘 쿠키 문구 상자 버튼)와 가로로 겹치면 그 위로 올라감
       올라간 높이는 --ev-bgm-top(화면 아래에서 플레이어 윗변까지)으로 알려 줌 → 짧은 안내(토스트)·사주 페이지 아래 여백이 따라감
     · 플레이어 위에서의 휠·터치는 페이지로 넘기지 않음 — 스크롤로 메뉴 넘기기(page-snap.js)·Wall 이동이 같이 움직이지 않게
     · 크롬·엣지가 뒤에서 미리 그려 둔 페이지(page-snap.js)에서는 소리를 내지 않고, 실제로 화면에 나오는 순간 이어 틂
 ------------------------------------------------------------
 짝 파일: assets/bgm.css (모양) · 음원: assets/bgm/christmas-village.mp3 (원본 320kbps 3.6MB → 128kbps 1.4MB 변환)
 쓰는 법 : 헤더가 있는 페이지 <head> 에 <link rel="stylesheet" href="assets/bgm.css"> + <script src="assets/bgm.js"></script>  (v2.0: defer 없이 — 입장 화면 전 깜빡임 방지)
           아래쪽에 고정된 버튼 묶음에는 data-bgm-avoid 를 붙이면 플레이어가 그 위로 비켜 감
============================================================
*/
(function () {
  'use strict';

  /* ------------------------------------------------------------
     1) 정해 둔 값 (SSOT)
     ------------------------------------------------------------ */
  var TRACK = { src: 'assets/bgm/christmas-village.mp3', title: 'Christmas Village' };
  var VOL_DEFAULT = 0.7;
  var STATE_KEY = 'cnr-event:bgm';            // 이 탭: 재생 여부·위치·적은 시각 (페이지를 옮겨도 이어 틀기용)
  var STATE_VER = 2;                          // ← [v1.2] 기록 형식 번호 — 이 번호가 없는 기록(v1.0·v1.1)의 "재생 안 함"은 직접 멈춘 것인지 알 수 없어 무시함
  var VOL_KEY = 'cnr-event:bgm-vol';          // 이 기기: 볼륨
  var BASE_BOTTOM = 20, GAP = 12;             // 화면 아래 여백 · 비켜 갈 요소와의 간격 (px)
  var SW = 2.5;                               // 테두리 선 굵기   // ← [v2.0] 원형 72px 에 맞춰 3 → 2.5
  var FADE = 0.25;                            // 멈춤·이어 틀기 때 소리를 줄이고 키우는 시간 (초)
  var NS = 'http://www.w3.org/2000/svg';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)');

  /* ------------------------------------------------------------
     1-1) 입장 화면 여부 — <head> 에서 바로 판단해 뒤 페이지를 감춤 (몸통이 그려지기 전)   // ← [v2.0]
     ------------------------------------------------------------ */
  var ENTRY_KEY = 'cnr-event:entered';                                   // ← [v2.0] 이 탭에서 입장했는지
  var ENTRY_SKY = { colors: ['#ffffff', '#ffe8ec', '#ffd6dc', '#ffb3c1', '#ff8fa6'], dir: [0, 1], density: 0.8, speed: 50, twinkle: 3.5, bloom: 0.34 };   // ← [v2.0] login.html 과 같은 별 값
  var SHELL_API = (function () { try { return (window.top !== window && window.top.cnrBgmShell) || null; } catch (_) { return null; } })();   // ← [v3.0] 바깥 틀이 열어 둔 연결 창구
  var MODE = window.CNR_BGM_SHELL ? 'shell'                                                                   // ← [v3.0] app.html 이 표시를 달아 둠
    : SHELL_API ? 'frame'
    : (window.top === window && location.protocol !== 'file:') ? 'redirect'
    : 'standalone';
  var PAGES = /^(index|fortune|wall|photos|saju)?(\.html)?$/;                                                  // ← [v3.0] 바깥 틀 안에서 여는 페이지 (주소 마지막 조각)
  var HOME_PAGE = /^(index)?(\.html)?$/;                                                                     // ← [v3.3] 첫 페이지(송년사) — 주소 마지막 조각
  var shellTo = MODE === 'shell' ? shellTarget() : null;                  // ← [v3.0] 틀 안쪽 창에 처음 열 페이지   ← [v3.3] 입장 화면 판단에 쓰려고 위로 옮김 (이전: 아래 setup 자리)
  var homeOpen = shellTo !== null && HOME_PAGE.test(shellTo.split(/[?#]/)[0].split('/').pop());   // ← [v3.3] 틀이 새로 열리며 송년사를 여는 중 (새로고침 · 주소로 진입 · 새 탭)
  var needEntry = (MODE === 'shell' || MODE === 'standalone') && (homeOpen || (function () { try { return !sessionStorage.getItem(ENTRY_KEY); } catch (_) { return false; } })());   // ← [v2.0] 저장소를 못 쓰면 입장 화면 없이   ← [v3.0] 입장 화면은 틀(또는 단독 페이지)에서만   ← [v3.3] 송년사로 열리면 기록과 상관없이
  if (needEntry) document.documentElement.classList.add('ev-entry-on');   // ← [v2.0] bgm.css 가 뒤 페이지를 감춤
  if (homeOpen) { try { sessionStorage.removeItem(STATE_KEY); } catch (_) {} }   // ← [v3.3] 입장 = 새로 시작: 배경음악 이어 틀기 기록(위치 · 직접 멈춤)을 지움 — 로고로 다시 입장(v2.1)과 같은 규칙
  var pendingEntry = needEntry;                                           // ← [v3.1] 입장 화면이 곧 뜨거나 떠 있음 (mount 전에도 true — 단독 페이지는 페이지 스크립트가 mount 보다 먼저 돎)
  var entryUndelivered = false;                                           // ← [v3.2] 입장 클릭 때 안쪽 페이지가 아직 열리는 중이었음 → 그 페이지가 다 열리면 "입장함"을 보냄
  window.cnrEntryOpen = MODE === 'redirect' ? function () { return true; }                                   // ← [v3.1] 곧 틀로 옮겨 가는 페이지: 영상을 틀지 않음
    : MODE === 'frame' ? function () { try { return typeof SHELL_API.entryOpen === 'function' && !!SHELL_API.entryOpen(); } catch (_) { return false; } }   // ← [v3.1] 틀에 물어봄 (예전 틀이면 false)
    : function () { return pendingEntry || !!entry || entryUndelivered; };                                   // ← [v3.1] 틀 · 단독 페이지: 지금 이 문서의 입장 화면   ← [v3.2] 입장 신호를 아직 못 받은 안쪽 페이지도 "입장 화면이 떠 있음"으로 보고 신호를 기다리게 함
  if (MODE === 'redirect') { redirectToShell(); return; }                 // ← [v3.0] 메뉴 페이지를 바로 연 경우 → 바깥 틀로
  if (MODE === 'frame') { setupFrame(); return; }                         // ← [v3.0] 틀 안쪽 페이지 → 플레이어 없이 연결만
  if (MODE === 'shell') {                                                 // ← [v3.3] shellTo 는 위(입장 화면 판단)에서 이미 구함
    window.cnrBgmShell = { attachFrame: attachFrame, place: function () { place(); }, backToEntry: function () { backToEntry(); }, syncUrl: syncUrl, entryOpen: window.cnrEntryOpen, modal: function (on) { setUnder(on); } };   // ← [v3.0] 안쪽 페이지가 부르는 창구   ← [v3.1] entryOpen: 입장 화면이 떠 있는지   ← [v3.2] modal: 안쪽 페이지에 팝업이 떠 있는지
    try { history.replaceState(null, '', shellTo); } catch (_) {}         // ← [v3.0] 주소창을 처음부터 안쪽 페이지 주소로 (app?to=… 가 남지 않게)
  }

  /* ------------------------------------------------------------
     2) 화면 만들기
     ------------------------------------------------------------ */
  var el = document.createElement('div');
  el.className = 'ev-bgm';
  el.setAttribute('role', 'region');
  el.setAttribute('aria-label', '배경음악');
  el.innerHTML =
    '<svg width="0" height="0" style="position:absolute" aria-hidden="true">' +
      '<symbol id="ev-bgm-i-play" viewBox="0 0 24 24"><path d="M7 4.5v15l13-7.5z"/></symbol>' +
      '<symbol id="ev-bgm-i-pause" viewBox="0 0 24 24"><path d="M6 4h4.5v16H6zM13.5 4H18v16h-4.5z"/></symbol>' +
      '<symbol id="ev-bgm-i-vol" viewBox="0 0 24 24"><path d="M3 9v6h4l5 4V5L7 9zM15.5 8.2a5 5 0 0 1 0 7.6l-1.1-1.2a3.4 3.4 0 0 0 0-5.2zM17.9 5.6a8.6 8.6 0 0 1 0 12.8l-1.1-1.1a7 7 0 0 0 0-10.6z"/></symbol>' +
      '<symbol id="ev-bgm-i-mute" viewBox="0 0 24 24"><path d="M3 9v6h4l5 4V5L7 9zM15 9.4l1.1-1.1 2.4 2.4 2.4-2.4 1.1 1.1-2.4 2.4 2.4 2.4-1.1 1.1-2.4-2.4-2.4 2.4-1.1-1.1 2.4-2.4z"/></symbol>' +
    '</svg>' +
    '<div class="ev-bgm-body"><div class="ev-bgm-glow" aria-hidden="true"><i></i><i></i><i></i><i></i></div></div>' +   // ← [v2.0] 원형 바탕 + 빛
    '<button class="ev-bgm-play" type="button" aria-label="배경음악 재생"><svg class="ev-bgm-ico"><use href="#ev-bgm-i-play"/></svg></button>' +   // ← [v2.0] 가운데 재생 버튼
    '<button class="ev-bgm-vbtn" type="button" aria-label="곡 정보 · 볼륨" aria-expanded="false"><svg class="ev-bgm-ico"><use href="#ev-bgm-i-vol"/></svg></button>' +   // ← [v2.0] 왼쪽 위 작은 스피커
    '<div class="ev-bgm-pop">' +   // ← [v2.0] 곡명 · 시간 · 볼륨 창 (이전: 볼륨만, 곡명 · 시간은 알약 안)
      '<div class="ev-bgm-row"><b class="ev-bgm-ttl"></b><span class="ev-bgm-tm"><span class="cur">0:00</span> / <span class="dur">0:00</span></span></div>' +
      '<div class="ev-bgm-vol"><svg class="ev-bgm-ico" aria-hidden="true"><use href="#ev-bgm-i-vol"/></svg><input type="range" min="0" max="100" step="1" aria-label="배경음악 볼륨"></div>' +
    '</div>';
  el.querySelector('.ev-bgm-ttl').textContent = TRACK.title;

  var au = new Audio();
  au.src = TRACK.src;
  au.loop = true;
  au.preload = 'metadata';                     // 길이만 먼저 받고, 음원 본체는 재생할 때 받음
  au.setAttribute('playsinline', '');

  var playBtn = el.querySelector('.ev-bgm-play'), playUse = playBtn.querySelector('use');
  var volBtn = el.querySelector('.ev-bgm-vbtn'), volUse = volBtn.querySelector('use');
  var range = el.querySelector('.ev-bgm-pop input');
  var curEl = el.querySelector('.cur'), durEl = el.querySelector('.dur');

  /* ------------------------------------------------------------
     3) 저장 (이 탭 · 이 기기) — 저장소를 못 쓰는 환경에서도 동작은 그대로
     ------------------------------------------------------------ */
  function readJSON(store, key) { try { return JSON.parse(store.getItem(key) || 'null'); } catch (_) { return null; } }
  function write(store, key, v) { try { store.setItem(key, typeof v === 'string' ? v : JSON.stringify(v)); } catch (_) {} }

  var vol = (function () { var v = parseFloat(readJSON(localStorage, VOL_KEY)); return isFinite(v) ? Math.min(1, Math.max(0, v)) : VOL_DEFAULT; })();
  var want = false;        // 사용자가 "틀어 둔" 상태인지 (재생 버튼으로만 바뀜)
  var ducked = false;      // 다른 소리 나는 영상 때문에 잠시 멈춘 상태
  var duckOverride = false;// 다른 소리가 나는 중에 사용자가 직접 재생을 누름 → 그 소리가 바뀌기 전까지는 멈추지 않음
  var resumeAt = null;     // 이어 틀 위치 (길이를 받기 전이면 받은 뒤 적용)

  function saveState() {
    write(sessionStorage, STATE_KEY, { v: STATE_VER, userPaused: !want, playing: !au.paused, t: au.currentTime || 0, at: Date.now() });   // ← [v1.2] want 대신 userPaused(직원이 일시정지 버튼으로 멈춤) + 형식 번호
  }

  /* ------------------------------------------------------------
     4) 오디오 연결: 음원 → 분석기(빛)  /  음원 → 멈춤용 페이드 → 볼륨 → 스피커
     ------------------------------------------------------------ */
  var ctx = null, fadeG = null, volG = null, an = null, bins = null;
  function ensureCtx() {
    if (ctx !== null) return !!ctx;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) { ctx = false; return false; }   // Web Audio 가 없는 브라우저: 소리만 audio.volume 으로 (빛은 쉬는 모양)
    try {
      ctx = new AC();
      var src = ctx.createMediaElementSource(au);
      an = ctx.createAnalyser(); an.fftSize = 256; an.smoothingTimeConstant = 0.75;
      fadeG = ctx.createGain(); fadeG.gain.value = 0;
      volG = ctx.createGain(); volG.gain.value = vol;
      src.connect(an);
      src.connect(fadeG); fadeG.connect(volG); volG.connect(ctx.destination);
      bins = new Uint8Array(an.frequencyBinCount);
      return true;
    } catch (_) { ctx = false; return false; }
  }
  function ramp(node, to, sec) {
    var t = ctx.currentTime;
    node.gain.cancelScheduledValues(t);
    node.gain.setValueAtTime(node.gain.value, t);
    node.gain.linearRampToValueAtTime(to, t + sec);
  }
  function hush() {                                                       // ← [v3.1] 멈춤용 페이드를 즉시 0 으로 (다음 재생이 늘 0 에서 키워지게)
    var t = ctx.currentTime;
    fadeG.gain.cancelScheduledValues(t);
    fadeG.gain.setValueAtTime(0, t);
  }

  /* ------------------------------------------------------------
     5) 재생 상태 맞추기 — 실제로 소리를 낼지는 여기 한 곳에서 정함 (want && !ducked)
     ------------------------------------------------------------ */
  var job = 0, gestureArmed = false, gestureGo = null;   // ← [v3.0] gestureGo: 안쪽 페이지가 바뀌면 새 문서에도 같은 듣기를 붙임
  var GESTURES = ['click', 'keydown', 'touchend'];   // ← [v1.1] 브라우저가 "사용자가 손댔다"로 인정하는 동작 (이전: pointerdown — 누르는 순간 틀면 같은 클릭의 송년사 소리 켜기보다 먼저 소리가 새어 나옴)
  function shouldSound() { return want && !ducked && !document.prerendering && !entry; }   // ← [v2.1] 입장 화면이 떠 있는 동안은 소리 없음
  var playP = null;                                                       // ← [v3.1] 마지막으로 건 au.play() 의 결과
  function unlock() {                                                     // ← [v3.1] 입장 클릭 안에서만 부름: 지금 틀지 않더라도(송년사 소리) 음원을 소리 0 으로 한 번 재생 시도
    var web = ensureCtx();                                                //   사파리 · 휴대폰은 누른 순간 재생을 건 음원만 나중에 스스로 틀 수 있음 → 다른 메뉴로 옮기면 저절로 시작
    if (web) { hush(); if (ctx.state !== 'running') ctx.resume().catch(function () {}); }
    else au.volume = 0;                                                   // Web Audio 가 없는 브라우저: 소리 0 (틀 때 start 가 볼륨을 되돌림)
    if (!au.paused) return;
    playP = au.play();
    if (playP && playP.catch) playP.catch(function () {});               // 바로 멈추면(송년사 소리) "중단됨"으로 끝남 — 허락은 이미 받음
  }

  function sync() {
    var my = ++job;
    if (shouldSound()) start(my); else stop(my);
  }

  function start(my) {
    var web = ensureCtx();
    if (web && au.paused) hush();                                         // ← [v3.1] 멈춰 있던 음악은 소리 0 에서 시작 (이전: 직전 크기 1 그대로 시작해 로고로 다시 입장할 때 0.25초쯤 새어 나옴)
    var resumed = web && ctx.state !== 'running' ? ctx.resume().catch(function () {}) : Promise.resolve();
    var played = au.paused ? (playP = au.play()) : (playP || Promise.resolve());   // ← [v3.1] 입장 클릭에서 이미 재생을 건 경우(unlock) 그 결과를 기다림 (이전: 바로 성공으로 봄)
    Promise.all([resumed, played]).then(function () {
      if (my !== job) return;
      if (web && ctx.state !== 'running') throw new Error('suspended');   // 소리 길이 막혀 있으면 재생해도 무음 → 막힌 것으로 처리
      if (!duckOverride && otherAudible()) { ducked = true; job++; au.pause(); paintPlay(); return; }   // ← [v1.1] 소리를 키우기 직전 다시 확인 — 같은 클릭으로 송년사 소리가 켜졌으면 키우지 않고 멈춤 (소리 이벤트보다 먼저 올 수 있어서)
      if (web) ramp(fadeG, 1, FADE); else au.volume = vol;
      paintPlay();
    }).catch(function () {
      if (my !== job) return;
      au.pause();
      paintPlay();
      armGesture();                            // 브라우저가 막음 → 페이지를 처음 누르는 순간 다시 시도
    });
  }

  function stop(my) {
    if (au.paused) { paintPlay(); return; }
    if (ctx && ctx.state === 'running' && fadeG.gain.value > 0.001) {    // ← [v3.1] 이미 소리 0 이면(unlock 직후) 줄일 것 없이 바로 멈춤
      ramp(fadeG, 0, FADE);
      setTimeout(function () { if (my === job) { au.pause(); paintPlay(); saveState(); } }, FADE * 1000 + 20);
    } else { au.pause(); paintPlay(); saveState(); }
  }

  function armGesture() {
    if (gestureArmed) return;
    gestureArmed = true;
    var go = gestureGo = function (e) {
      if (playBtn.contains(e.target)) return;    // ← [v1.1] 재생 버튼을 처음 누른 경우는 버튼 동작에 맡김 (여기서 먼저 틀면 버튼이 곧바로 멈춰 버림)
      gestureArmed = false;
      docs().forEach(function (d) { GESTURES.forEach(function (n) { d.removeEventListener(n, go, true); }); });   // ← [v3.0] 틀·안쪽 페이지 모두
      if (shouldSound()) sync();
    };
    docs().forEach(function (d) { GESTURES.forEach(function (n) { d.addEventListener(n, go, true); }); });   // ← [v3.0] 안쪽 페이지를 누른 클릭도 재생 허락으로 씀
  }

  /* ------------------------------------------------------------
     6) 다른 소리 나는 영상과 겹치지 않게 (송년사 소리 켜짐 · 영상 창)
        미디어 이벤트는 위로 올라오지 않아서 문서 전체에서 "잡는 단계"로 들음
     ------------------------------------------------------------ */
  function otherAudible() {
    var ds = docs();                                                     // ← [v3.0] 틀 + 안쪽 페이지(송년사 영상 · 영상 창)
    for (var j = 0; j < ds.length; j++) {
      var list = ds[j].querySelectorAll('video, audio');
      for (var i = 0; i < list.length; i++) {
        var m = list[i];
        if (m !== au && !m.paused && !m.ended && !m.muted && m.volume > 0) return true;
      }
    }
    return false;
  }
  function checkDuck() {
    var o = otherAudible();
    if (!o) duckOverride = false;
    var next = o && !duckOverride;
    if (next !== ducked) { ducked = next; sync(); }
  }
  function hookMedia(d) {                                                // ← [v3.0] 문서 하나에 소리 변화 듣기를 붙임 (안쪽 페이지가 바뀔 때마다 새 문서에)
    ['play', 'playing', 'pause', 'ended', 'volumechange', 'emptied'].forEach(function (n) {
      d.addEventListener(n, function (e) { if (e.target !== au) checkDuck(); }, true);
    });
  }
  hookMedia(document);

  /* ------------------------------------------------------------
     7) 그리기: 버튼 · 시간 · 볼륨 · 테두리 타임라인 · 빛
     ------------------------------------------------------------ */
  function fmt(s) { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  function paintPlay() {
    var on = !au.paused;
    playUse.setAttribute('href', on ? '#ev-bgm-i-pause' : '#ev-bgm-i-play');
    playBtn.setAttribute('aria-label', on ? '배경음악 일시정지' : '배경음악 재생');
  }
  function paintVol() {
    var pct = Math.round(vol * 100);
    range.value = pct;
    range.style.setProperty('--v', pct + '%');
    volUse.setAttribute('href', pct === 0 ? '#ev-bgm-i-mute' : '#ev-bgm-i-vol');
  }
  function setVol(v) {
    vol = Math.min(1, Math.max(0, v));
    if (ctx) ramp(volG, vol, 0.03); else au.volume = vol;
    write(localStorage, VOL_KEY, String(vol));
    paintVol();
  }

  // 테두리 = 타임라인: 둘레를 pathLength=100 으로 잡아 재생률(%)을 그대로 선 길이로 씀
  var ring = document.createElementNS(NS, 'svg');
  ring.setAttribute('class', 'ev-bgm-ring');
  ring.setAttribute('aria-hidden', 'true');
  ring.innerHTML =
    '<defs><linearGradient id="ev-bgm-grad" x1="0" y1="0" x2="1" y2="0">' +
      '<stop offset="0" stop-color="#8f97ff"/><stop offset=".35" stop-color="#ff7a6b"/><stop offset=".7" stop-color="#ffd166"/><stop offset="1" stop-color="#9be3a1"/>' +
    '</linearGradient></defs>' +
    '<rect class="trk" fill="none" stroke-width="' + SW + '" pathLength="100"/>' +
    '<rect class="prg" fill="none" stroke="url(#ev-bgm-grad)" stroke-width="' + SW + '" stroke-linecap="round" pathLength="100" stroke-dasharray="0 100"/>' +
    '<rect class="hit" fill="none" stroke="transparent" stroke-width="18"/>';
  var body = el.querySelector('.ev-bgm-body');
  body.after(ring);
  var rects = ring.querySelectorAll('rect'), prg = ring.querySelector('.prg'), hit = ring.querySelector('.hit');
  var pts = [];

  function layoutRing() {
    var w = el.clientWidth, h = el.clientHeight;
    if (!w || !h) return;
    var rad = h / 2;
    ring.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    for (var i = 0; i < rects.length; i++) {
      var r = rects[i];
      r.setAttribute('x', SW / 2); r.setAttribute('y', SW / 2);
      r.setAttribute('width', w - SW); r.setAttribute('height', h - SW);
      r.setAttribute('rx', rad - SW / 2);
    }
    // 누른 자리 → 둘레 비율로 바꾸기 위한 표본 점 (240개)
    var L = hit.getTotalLength(); pts = [];
    for (var k = 0; k <= 240; k++) { var p = hit.getPointAtLength(L * k / 240); pts.push([p.x, p.y, k / 240]); }
  }
  function paintTime() {
    var d = au.duration;
    var pct = d ? au.currentTime / d * 100 : (resumeAt !== null && lastDur ? resumeAt / lastDur * 100 : 0);
    prg.setAttribute('stroke-dasharray', pct.toFixed(2) + ' 100');
    curEl.textContent = fmt(d ? au.currentTime : (resumeAt || 0));
  }

  var dragging = false;
  function seekFrom(e) {
    if (!au.duration || !pts.length) return;
    var b = ring.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, best = pts[0], dmin = Infinity;
    for (var i = 0; i < pts.length; i++) { var dx = pts[i][0] - x, dy = pts[i][1] - y, dd = dx * dx + dy * dy; if (dd < dmin) { dmin = dd; best = pts[i]; } }
    au.currentTime = Math.min(au.duration - 0.05, best[2] * au.duration);
    paintTime();
  }
  hit.addEventListener('pointerdown', function (e) { dragging = true; try { hit.setPointerCapture(e.pointerId); } catch (_) {} seekFrom(e); });
  hit.addEventListener('pointermove', function (e) { if (dragging) seekFrom(e); });
  function endDrag() { if (dragging) { dragging = false; saveState(); } }
  hit.addEventListener('pointerup', endDrag);
  hit.addEventListener('pointercancel', endDrag);

  // 소리 세기 → CSS 변수. 멈춰 있으면 0 으로 천천히 가라앉음
  var lv = { lo: 0, mid: 0, hi: 0 }, raf = 0, lastSave = 0;
  function band(a, b) { var s = 0; for (var i = a; i < b; i++) s += bins[i]; return s / ((b - a) * 255); }
  function norm(v, floor) { return Math.min(1, Math.max(0, (v - floor) / (1 - floor))); }
  function tick(now) {
    raf = 0;
    if (under) { if (!au.paused && now - lastSave > 1000) { lastSave = now; saveState(); } if (!au.paused) raf = requestAnimationFrame(tick); return; }   // ← [v3.2] 감춰진 동안은 그리지 않음 (재생 위치 기록만) — 다시 보이면 setUnder 가 깨움
    var t = { lo: 0, mid: 0, hi: 0 };
    if (an && !au.paused && !reduce.matches) {
      an.getByteFrequencyData(bins);           // 칸 하나 ≈ 172Hz — 저음 0~690Hz · 중음 ~4.1kHz · 고음 ~13.8kHz
      t = { lo: norm(band(0, 4), 0.45), mid: norm(band(4, 24), 0.25), hi: Math.min(1, norm(band(24, 80), 0.08) * 1.4) };
    }
    var moving = false;
    for (var k in lv) {
      lv[k] += (t[k] - lv[k]) * (t[k] > lv[k] ? 0.45 : 0.12);
      if (Math.abs(lv[k] - t[k]) > 0.002) moving = true; else lv[k] = t[k];
      el.style.setProperty('--bgm-' + k, lv[k].toFixed(3));
    }
    paintTime();
    if (!au.paused && now - lastSave > 1000) { lastSave = now; saveState(); }
    if (!au.paused || moving) raf = requestAnimationFrame(tick);   // 멈추고 빛이 다 가라앉으면 그리기도 쉼
  }
  function wake() { if (!raf) raf = requestAnimationFrame(tick); }
  // ← [v3.2] 안쪽 페이지에 팝업이 떠 있는 동안 플레이어를 감춤 (모양·전환은 bgm.css 의 .ev-bgm-under). 음악은 그대로
  var under = false;
  function setUnder(on) {
    on = !!on; if (on === under) return; under = on;
    el.classList.toggle('ev-bgm-under', on);
    if (on) { el.classList.remove('vopen'); volBtn.setAttribute('aria-expanded', 'false'); if (el.contains(document.activeElement)) document.activeElement.blur(); }   // 열려 있던 볼륨 창은 닫음
    else wake();                                                          // 다시 보이면 빛·타임라인을 지금 값으로
  }

  /* ------------------------------------------------------------
     8) 아래쪽 버튼 비켜 가기 — data-bgm-avoid 요소와 가로로 겹치면 그 위로
     ------------------------------------------------------------ */
  var avoidRO = new ResizeObserver(place);
  function place() {
    var vh = window.innerHeight, er = el.getBoundingClientRect(), left = er.left, right = er.right, bottom = BASE_BOTTOM;   // ← [v2.0] 실제 위치 기준 (원형 · 오른쪽 끝)
    var list = [];                                                       // ← [v3.0] 틀 + 안쪽 페이지 (안쪽 창이 화면 전체라 좌표가 같음)
    docs().forEach(function (d) { list.push.apply(list, d.querySelectorAll('[data-bgm-avoid]')); });
    for (var i = 0; i < list.length; i++) {
      var r = list[i].getBoundingClientRect();
      if (!r.width || !r.height) continue;                         // 숨겨진 요소
      var cs = list[i].ownerDocument.defaultView.getComputedStyle(list[i]);   // ← [v3.2] 그 요소가 속한 문서(틀 또는 안쪽 페이지) 기준
      if (+cs.opacity === 0 || cs.visibility === 'hidden') continue;   // ← [v3.2] 투명하게 깔려 있거나 감춰진 요소 (예: 쪽지가 뜨기 전 포춘 쿠키 버튼 줄)
      if (r.right <= left || r.left >= right) continue;            // 가로로 안 겹침
      bottom = Math.max(bottom, vh - r.top + GAP);
    }
    el.style.setProperty('--bgm-bottom', Math.round(bottom) + 'px');
    docs().forEach(function (d) { if (d.documentElement) d.documentElement.style.setProperty('--ev-bgm-top', Math.round(bottom + el.offsetHeight) + 'px'); });   // ← [v3.0] 안쪽 페이지의 토스트 · 사주 여백도 따라가게   ← [v3.1] 안쪽 창이 페이지를 바꾸는 찰나의 빈 문서는 건너뜀 (그 페이지가 열리면 attachFrame 이 다시 맞춤 — 시험 중 "null 의 style" 오류 2회 확인)
  }
  // ← [v3.2] 비켜 갈 요소의 표시가 바뀌면(나타남 · 사라짐) 다시 계산 — 크기 감시(ResizeObserver)는 투명도 변화를 알려 주지 않음
  //   class · style · hidden 이 바뀐 순간과 전환(transition)이 끝난 순간에 계산 (전환 중간 값이 아니라 끝난 모습 기준)
  function watchShown(d, cb) {
    var mo = new MutationObserver(cb);
    d.querySelectorAll('[data-bgm-avoid]').forEach(function (n) { mo.observe(n, { attributes: true, attributeFilter: ['class', 'style', 'hidden'] }); });
    d.addEventListener('transitionend', function (e) { if (e.target && e.target.matches && e.target.matches('[data-bgm-avoid]')) cb(); }, true);
    return mo;
  }
  var shownMO = null;
  function watchAvoid() {
    avoidRO.disconnect();
    avoidRO.observe(el);
    document.querySelectorAll('[data-bgm-avoid]').forEach(function (n) { avoidRO.observe(n); });
    if (!shownMO) shownMO = watchShown(document, place);               // ← [v3.2] 틀 · 단독 페이지 자기 문서
    place();
  }

  /* ------------------------------------------------------------
     9) 이어 틀기 — 이 탭에 적어 둔 상태에서 흘러간 시간만큼 더해 시작
     ------------------------------------------------------------ */
  var lastDur = 0;
  function restore() {
    var s = readJSON(sessionStorage, STATE_KEY);
    want = !(s && s.v === STATE_VER && s.userPaused);   // ← [v1.2] 기본은 자동재생 — 이 형식으로 "직원이 직접 멈춤"이 적힌 탭만 꺼 둠 (이전 v1.1: 형식 없는 기록의 want:false 도 멈춤으로 읽어 v1.0 때 열어 둔 탭이 재생되지 않음)
    if (s && isFinite(s.t)) {
      var t = s.t + (s.playing ? Math.max(0, Date.now() - s.at) / 1000 : 0);
      if (au.duration) au.currentTime = t % au.duration; else resumeAt = t;
    }
    paintTime();
  }
  au.addEventListener('loadedmetadata', function () {
    lastDur = au.duration;
    durEl.textContent = fmt(au.duration);
    if (resumeAt !== null) { au.currentTime = resumeAt % au.duration; resumeAt = null; }
    paintTime();
  });
  au.addEventListener('play', function () { paintPlay(); wake(); });
  au.addEventListener('pause', function () { paintPlay(); wake(); });
  au.addEventListener('seeked', paintTime);

  /* ------------------------------------------------------------
     10) 조작
     ------------------------------------------------------------ */
  playBtn.addEventListener('click', function () {
    want = au.paused;                           // 지금 들리지 않으면 틀고, 들리면 멈춤
    if (want && ducked) { duckOverride = true; ducked = false; }   // 다른 소리가 나는 중에 직접 누름 → 사용자 선택 우선
    saveState();
    sync();
  });
  volBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    var open = !el.classList.contains('vopen');
    el.classList.toggle('vopen', open);
    volBtn.setAttribute('aria-expanded', String(open));
  });
  range.addEventListener('input', function () { setVol(range.value / 100); });
  document.addEventListener('pointerdown', function (e) {
    if (el.classList.contains('vopen') && !el.contains(e.target)) { el.classList.remove('vopen'); volBtn.setAttribute('aria-expanded', 'false'); }
  });
  el.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && el.classList.contains('vopen')) { e.stopPropagation(); el.classList.remove('vopen'); volBtn.setAttribute('aria-expanded', 'false'); volBtn.focus(); }
  });
  // 플레이어 위의 휠·터치·키는 페이지로 넘기지 않음 (메뉴 넘기기·Wall 이동 방지)
  ['wheel', 'touchstart', 'touchmove', 'touchend', 'pointerdown'].forEach(function (n) {
    el.addEventListener(n, function (e) { e.stopPropagation(); }, { passive: true });
  });
  el.addEventListener('keydown', function (e) { if (e.target !== el) e.stopPropagation(); });

  /* ------------------------------------------------------------
     11) 페이지 생애: 미리 그려 둔 페이지 · 떠날 때 · 뒤로 가기로 되살아날 때
     ------------------------------------------------------------ */
  window.addEventListener('pagehide', saveState);
  document.addEventListener('visibilitychange', function () { if (document.hidden) saveState(); });
  window.addEventListener('pageshow', function (e) {
    if (!e.persisted) return;                  // 뒤로 가기로 되살아남 → 다른 페이지에서 흘러간 만큼 다시 맞춤
    restore(); checkDuck(); sync(); watchAvoid();
  });
  window.addEventListener('resize', place);

  /* ------------------------------------------------------------
     12) 입장 화면 (Figma 98:2 · 98:216)   // ← [v2.0]
     ------------------------------------------------------------ */
  var entry = null, entrySkyStop = null, heldVideos = [];
  function holdVideo(e) {                                                // 입장 전 자동으로 시작하려는 영상은 멈춰 둠
    var v = e.target;
    if (!entry || !v || v.tagName !== 'VIDEO') return;
    v.pause();
    if (heldVideos.indexOf(v) < 0) heldVideos.push(v);
  }
  function startEntrySky() {
    if (!entry || entrySkyStop) return;
    var c = entry.querySelector('canvas');
    if (window.cnrNightSky) { entrySkyStop = window.cnrNightSky.start(c, ENTRY_SKY); return; }
    var s = document.createElement('script'); s.src = 'assets/night-sky.js?v=1.2';   // event-core.js 의 잠금 안내 창과 같은 주소 (한 번 받으면 같이 씀)   ← [v3.2] 판 번호를 붙여 사주 · 로그인 페이지와도 같은 주소 (이전: 번호 없음 → 같은 파일을 두 번 받음)
    s.onload = startEntrySky;                                                  // 못 불러오면 별 없이 빨강 바탕만 보임
    document.head.appendChild(s);
  }
  function openEntry() {
    entry = document.createElement('div');
    entry.className = 'ev-entry';
    entry.setAttribute('role', 'dialog');
    entry.setAttribute('aria-modal', 'true');                            // page-snap.js 가 이 창이 떠 있는 동안 메뉴 넘기기를 멈춤
    entry.setAttribute('aria-labelledby', 'evEntryTitle');
    entry.innerHTML =
      '<div class="ev-entry-sky" aria-hidden="true"><canvas></canvas></div>' +
      '<div class="ev-entry-panel">' +
        '<h1 id="evEntryTitle"><span>2026</span><span class="up">C&amp;R<br>Year-End<br>Celebration</span></h1>' +
        '<p>2026 씨엔알리서치 송년회에 오신 것을 환영합니다.</p>' +
        '<button class="ev-entry-btn" type="button">입장하기</button>' +
      '</div>';
    document.body.appendChild(entry);
    docs().forEach(function (d) {                                        // ← [v3.0] 틀 + 안쪽 페이지의 영상
      d.querySelectorAll('video').forEach(function (v) { if (!v.paused) holdVideo({ target: v }); });
      d.addEventListener('play', holdVideo, true);
    });
    entry.querySelector('.ev-entry-btn').addEventListener('click', enter);
    ['wheel', 'touchstart', 'touchmove', 'touchend', 'pointerdown'].forEach(function (n) {   // 뒤 페이지(Wall 이동 등)로 넘기지 않음
      entry.addEventListener(n, function (e) { e.stopPropagation(); }, { passive: true });
    });
    startEntrySky();
  }
  function enter() {
    if (!entry) return;
    write(sessionStorage, ENTRY_KEY, '1');
    docs().forEach(function (d) { d.removeEventListener('play', holdVideo, true); });   // ← [v3.0] 틀 + 안쪽 페이지
    var box = entry;                                                     // ← [v2.1] 입장 화면을 먼저 내림 표시 — shouldSound 가 entry 를 보므로 재생보다 앞에 둠
    entry = null;                                                        // ← [v2.1] (이전: 재생 뒤에 내림)
    pendingEntry = false;                                                // ← [v3.1]
    var pw = (MODE === 'shell' && frameWin) ? frameWin : window;         // ← [v3.1] ① 페이지에 "입장함"을 먼저 — 송년사가 이 클릭 안에서 소리 켠 영상을 처음부터 틂
    if (MODE === 'shell' && !frameReady) entryUndelivered = true;        // ← [v3.2] 안쪽 페이지가 아직 열리는 중 → 다 열리면(attachFrame 의 DOMContentLoaded) 보냄 (이전: 신호가 그대로 사라짐)
    else { try { pw.dispatchEvent(new pw.Event('cnr:entered')); } catch (_) {} }   //            (이전: 아래 ③ 에서 틀이 무음 그대로 다시 틂)   ← [v3.2] 안쪽 페이지가 열려 있을 때만 바로 보냄
    heldVideos.forEach(function (v) { try { v.currentTime = 0; } catch (_) {} var p = v.play(); if (p && p.catch) p.catch(function () {}); });   // ② 멈춰 둔 다른 영상 (송년사는 ① 에서 이미 틂 — 겹쳐 불러도 같은 결과)
    heldVideos = [];
    want = true;                                                         // ③ 입장 클릭 = 사용자 동작 → 배경음악
    unlock();                                                            // ← [v3.1] 지금 틀지 않더라도(송년사 소리) 허락을 받아 둠 → 다른 메뉴에서 저절로 시작
    saveState(); checkDuck(); sync();                                    // ← [v3.1] 영상보다 뒤에 판단 — 송년사 소리가 나면 음악은 소리 0 인 채로 바로 멈춤 (이전: 영상보다 먼저 판단)
    document.documentElement.classList.remove('ev-entry-on');            // 뒤 페이지가 비치며 겹쳐 사라짐
    box.classList.add('out');
    setTimeout(function () {
      if (entrySkyStop) { entrySkyStop(); entrySkyStop = null; }
      box.remove();
      var w = (MODE === 'shell' && frameWin) ? frameWin : window;        // ← [v3.0] 신호는 안쪽 페이지에 (Wall 진입 연출)
      try {
        w.cnrPageShown = (w.cnrPageShown || 0) + 1;                      // 진입 연출(Wall)을 입장 뒤에 다시 보여 줌 — page-snap.js 와 같은 신호
        w.dispatchEvent(new w.Event('cnr:pageshown'));
        if (w !== window) w.focus();                                     // ← [v3.0] 키보드(↑↓ 메뉴 넘기기)가 바로 안쪽 페이지로
      } catch (_) {}
    }, 650);
  }

  /* ------------------------------------------------------------
     13) 헤더 로고 → 입장 화면   // ← [v2.1]
     ------------------------------------------------------------ */
  function homeHref(d) {                                                 // 첫 페이지 주소 — page-snap.js 가 정리한 메뉴 링크를 그대로 씀 (.html 있는/없는 주소 형태가 페이지마다 맞춰져 있음)   // ← [v3.0] 어느 문서의 메뉴인지 받음
    var a = d && d.querySelector('.menu a[href="./"], .menu a[href="index.html"], .menu a[href="/"]');
    return a ? a.getAttribute('href') : 'index.html';
  }
  function onHomePage(w) { var f = w.location.pathname.split('/').pop().replace(/\.html$/, ''); return f === '' || f === 'index'; }   // ← [v3.0] 어느 창의 주소인지 받음
  function backToEntry() {
    if (entry) return;
    try { sessionStorage.removeItem(ENTRY_KEY); } catch (_) {}
    want = true;                                                         // 다시 입장하면 재생 (직접 멈춘 기록은 지움)
    job++; au.pause();                                                   // 지금 소리는 바로 멈춤 (진행 중이던 재생·멈춤 예약도 무효)
    try { au.currentTime = 0; } catch (_) {}                             // 곡 처음부터
    resumeAt = null; saveState(); paintPlay(); paintTime();
    el.classList.remove('vopen');
    var hw = (MODE === 'shell' && frameWin) ? frameWin : window;         // ← [v3.0] 틀에서는 안쪽 창 기준
    try {
      if (!onHomePage(hw)) {
        if (hw === window) { location.href = homeHref(document); return; }   // 다른 페이지 → 첫 페이지로 이동 (도착하면 입장 화면이 뜸)
        frameReady = false;                                              // ← [v3.2] 지금 페이지는 곧 떠남 — 입장 신호는 새 첫 페이지가 열린 뒤에 보내야 함
        hw.location.href = homeHref(hw.document);                        // ← [v3.0] 틀: 안쪽 창만 첫 페이지로 (음악 틀은 그대로) — 이어서 입장 화면을 바로 덮음
      }
    } catch (_) {}
    document.documentElement.classList.add('ev-entry-on');              // 첫 페이지 → 그 자리에서 다시 덮음
    openEntry();
  }
  function bindLogo(handler) {                                           // ← [v3.0] 누르면 할 일을 받음 (틀 안쪽 페이지는 틀에 부탁)
    var logo = document.querySelector('.top > b');
    if (!logo) return;                                                   // 헤더가 없는 페이지
    logo.classList.add('ev-home');
    logo.setAttribute('role', 'button');
    logo.setAttribute('tabindex', '0');
    logo.setAttribute('aria-label', '입장 화면으로 돌아가기');
    logo.addEventListener('click', function () { handler(); });          // ← [v3.0]
    logo.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handler(); } });   // ← [v3.0]
  }

  /* ------------------------------------------------------------
     14) 바깥 틀 · 안쪽 페이지 · 바로 연 페이지   // ← [v3.0]
     ------------------------------------------------------------ */
  var frameEl = null, frameWin = null;                                   // 틀의 안쪽 창 (contentWindow 는 안쪽 페이지가 바뀌어도 같은 창을 가리킴)
  var frameReady = false;                                                // ← [v3.2] 지금 안쪽 페이지가 다 열렸는지(DOMContentLoaded) — 입장 신호를 바로 보낼 수 있는지
  function fdoc() { try { return frameWin ? frameWin.document : null; } catch (_) { return null; } }
  function docs() { var d = [document], f = fdoc(); if (f && f !== document) d.push(f); return d; }   // 소리 · 영상 · 클릭 · 비켜 가기를 볼 문서들
  function shellTarget() {                                               // app?to=원래 주소 → 안쪽 창에 열 페이지 (정해진 메뉴 페이지만, 아니면 첫 페이지)
    var local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
    var home = local ? '/index.html' : '/';
    var u = null;
    try { var q = new URLSearchParams(location.search).get('to'); if (q) u = new URL(q, location.href); } catch (_) {}
    if (!u || u.origin !== location.origin || !PAGES.test(u.pathname.split('/').pop())) return home;
    return u.pathname + u.search + u.hash;
  }
  function redirectToShell() {                                           // 메뉴 페이지를 주소로 바로 연 경우 → 그리기 전에 틀로
    var local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
    var app = (local || /\.html$/.test(location.pathname)) ? 'app.html' : 'app';   // Cloudflare 는 .html 없는 주소로 한 번 돌려보내므로 처음부터 그 형태로
    document.documentElement.style.visibility = 'hidden';                // 옮기기 전 잠깐 보이는 깜빡임 방지
    try { var rf = document.referrer, ro = ''; try { ro = rf ? new URL(rf).origin : ''; } catch (_) {} if (rf && ro !== location.origin) sessionStorage.setItem('cnr-event:ref', rf); else sessionStorage.removeItem('cnr-event:ref'); } catch (_) {}   // ← [v3.5] 원래 들어온 곳을 틀의 첫 페이지뷰에 넘김 (이름은 analytics.js 의 REF_KEY 와 같음 · 사이트 안에서 온 경우는 적지 않음)
    var go = function () { location.replace(app + '?to=' + encodeURIComponent(location.pathname + location.search + location.hash)); };
    if (document.prerendering) document.addEventListener('prerenderingchange', go, { once: true }); else go();
  }
  function syncUrl() {                                                   // 주소창 · 탭 제목을 안쪽 페이지에 맞춤
    if (MODE !== 'shell' || !frameWin) return;
    try {
      var l = frameWin.location;
      if (l.origin !== location.origin || !PAGES.test(l.pathname.split('/').pop())) return;
      var url = l.pathname + l.search + l.hash;
      if (url !== location.pathname + location.search + location.hash) history.replaceState(history.state, '', url);
      if (frameWin.document.title) document.title = frameWin.document.title;
    } catch (_) {}
  }
  function attachFrame(win) {                                            // 안쪽 페이지가 열릴 때마다(그 페이지 <head> 에서) 부름
    frameWin = frameEl ? frameEl.contentWindow : win;
    frameReady = false; setUnder(false);                                 // ← [v3.2] 새 페이지: 아직 열리는 중 · 팝업 없음 (앞 페이지에서 팝업이 열린 채 떠났어도 플레이어를 다시 보임)
    var d; try { d = win.document; } catch (_) { return; }
    hookMedia(d);                                                        // 송년사 소리 · 영상 창과 겹치지 않게
    if (entry) d.addEventListener('play', holdVideo, true);              // 입장 화면이 떠 있으면 이 페이지 영상도 멈춰 둠
    if (gestureArmed && gestureGo) GESTURES.forEach(function (n) { d.addEventListener(n, gestureGo, true); });   // 첫 클릭 재생
    d.addEventListener('pointerdown', function () { el.classList.remove('vopen'); volBtn.setAttribute('aria-expanded', 'false'); });   // 안쪽을 누르면 볼륨 창 닫기
    d.addEventListener('DOMContentLoaded', function () {
      frameReady = true;                                                 // ← [v3.2]
      if (entryUndelivered) { entryUndelivered = false; try { win.dispatchEvent(new win.Event('cnr:entered')); } catch (_) {} }   // ← [v3.2] 열리기 전에 입장했으면 지금 "입장함"을 보냄 (페이지 스크립트는 그동안 cnrEntryOpen() 을 보고 기다림)
      syncUrl(); place(); if (!entry) { try { win.focus(); } catch (_) {} }
      try { if (typeof window.cnrTrackView === 'function') window.cnrTrackView(win); } catch (_) {}   // ← [v3.5] GA 페이지뷰 — 주소창 · 제목을 맞춘 뒤 (analytics.js 가 같은 문서는 한 번만 보냄)
    });
    syncUrl(); checkDuck();
  }
  function setupFrame() {                                                // 틀 안쪽 페이지: 플레이어 없이 연결만
    try { SHELL_API.attachFrame(window); } catch (_) {}
    var report = function () { try { SHELL_API.place(); } catch (_) {} };
    var ro = new ResizeObserver(report);
    // ← [v3.2] 팝업(aria-modal 창)이 화면에 떠 있는지 살펴 틀에 알림 — 틀은 그동안 플레이어를 감춤
    //   팝업은 모두 hidden 속성으로 여닫고(정적 창), 영상 창 · 잠금 안내 창은 처음 열 때 body 에 붙음 → 그 두 가지 변화만 지켜봄 (메모 · 반짝임 같은 잦은 변화는 보지 않음)
    //   판정 기준은 page-snap.js 의 modalOpen 과 같음. 한 장면에 한 번만 확인(requestAnimationFrame)
    var modalOn = false, modalRaf = 0;
    var modalCheck = function () {
      modalRaf = 0;
      var on = document.documentElement.hasAttribute('data-bgm-hide'), list = document.querySelectorAll('[aria-modal="true"]');   // ← [v3.4] 플레이어를 숨기는 페이지(<html data-bgm-hide>)면 팝업과 같이 감춤 (이전: on = false 에서 시작)
      for (var i = 0; i < list.length && !on; i++) if (list[i].getClientRects().length) on = true;
      if (on === modalOn) return;
      modalOn = on;
      try { if (typeof SHELL_API.modal === 'function') SHELL_API.modal(on); } catch (_) {}   // 예전 틀이면 그냥 지나감
    };
    var modalSoon = function () { if (!modalRaf) modalRaf = requestAnimationFrame(modalCheck); };
    var ready = function () {
      document.querySelectorAll('[data-bgm-avoid]').forEach(function (n) { ro.observe(n); });
      watchShown(document, report);                                       // ← [v3.2] 나타나고 사라질 때도 틀에 알림
      report();
      bindLogo(function () { try { SHELL_API.backToEntry(); } catch (_) {} });
      try { SHELL_API.syncUrl(); } catch (_) {}
      var mo = new MutationObserver(modalSoon);                           // ← [v3.2]
      mo.observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['hidden'] });
      mo.observe(document.body, { childList: true });
      modalCheck();
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
    window.addEventListener('resize', report);
    window.addEventListener('hashchange', function () { try { SHELL_API.syncUrl(); } catch (_) {} });
  }

  function mount() {
    document.body.appendChild(el);
    if (MODE === 'shell') {                                              // ← [v3.0] 틀: 안쪽 창에 페이지를 엶
      frameEl = document.getElementById('evView');
      if (frameEl) {
        frameWin = frameEl.contentWindow;
        frameEl.addEventListener('load', function () { syncUrl(); place(); checkDuck(); try { if (typeof window.cnrTrackView === 'function') window.cnrTrackView(frameEl.contentWindow); } catch (_) {} });   // ← [v3.5] GA 페이지뷰 보조 — DOMContentLoaded 를 못 받은 문서용 (같은 문서는 analytics.js 가 걸러 냄)
        frameEl.src = shellTo;
      }
    } else bindLogo(backToEntry);                                        // ← [v2.1]  ← [v3.0] 단독 페이지만 (틀에서는 안쪽 페이지가 로고를 가짐)
    paintVol(); paintPlay(); restore();
    new ResizeObserver(layoutRing).observe(el); layoutRing();
    watchAvoid();
    wake();
    if (needEntry) { openEntry(); return; }                            // ← [v2.0] 입장 화면이 있으면 재생은 "입장하기" 클릭에서 시작
    var begin = function () { checkDuck(); if (want) sync(); };
    if (document.prerendering) document.addEventListener('prerenderingchange', begin, { once: true }); else begin();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
