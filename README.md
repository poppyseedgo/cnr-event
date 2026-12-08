# C&R EVENT (cnr-event)

2026 송년회 겸 종무식 온라인 이벤트. 빌드 과정 없는 정적 사이트 (HTML/CSS/JS 한 파일씩).

| 파일 | 내용 | 상태 |
|---|---|---|
| `index.html` | CEO 송년사 + 월 카드 링 | 화면 완료 (월 소식 내용은 샘플) |
| `fortune.html` | 포춘 쿠키 + 내 문구 상자 | DB 연결 (1인 7회, 문구 77개는 임시 문구) |
| `wall.html` | 격려 한마디 & Wall (트리 ↔ 하트) | DB 연결 (실제 직원 명단·실제 글) |
| `photos.html` | 팀·동호회 사진 (아치 휠 / 흐르는 사진) | 화면 완료 (사진은 샘플) |
| `saju.html` | 2027 사주풀이 | 자리만 잡음 (격려 작성 여부는 서버에서 확인) |
| `login.html` | 로그인 (회사 Microsoft 계정) | 로그인이 필요한 동작을 누르면 이 페이지로 왔다가 원래 페이지로 돌아감 |
| `assets/` | 송년사 영상 (투명 배경 webm + 사파리용 mp4), 스크롤로 메뉴 넘기기 (`page-snap.js`·`page-snap.css`), 공통 틀 (`event-core.js`·`event-core.css` — 로그인 상태·헤더 계정 자리·서버 함수 호출), 서버 연결 라이브러리 (`vendor/`) | |

## 연결 (2026-12-08)

- **보기는 로그인 없이, 동작은 로그인 뒤에.** 글 쓰기·내가 받은 글/쓴 글·쿠키 뽑기·문구 상자·사주풀이 열람을 누르면 로그인 페이지로 갔다가 돌아와 하려던 동작을 이어서 실행한다.
- **DB:** Supabase 프로젝트 "C&R EVENT" (`seahygtmjvwmwesofyzo`). 표는 전부 잠겨 있고(RLS, 정책 없음) 서버 함수로만 읽고 쓴다. 규칙 숫자(글 7번·받는 글 3회·200자·뽑기 7회·문구 77개)의 정본은 `event_rules()`.
  - 로그인 없이: `wall_list`, `event_rules` / 로그인 뒤: `me`, `directory`, `wall_post`, `fortune_draw`, `fortune_mine`, `admin_hide_note`(숨김 권한자만)
  - 마이그레이션 순서: `event_core_0001` → `event_fortune_phrases_0002` → `event_close_roster_import_0003` → `event_public_read_0004` → `event_mail_dispatch_0005`
- **로그인:** Supabase Auth 의 Azure 제공자 (Entra 앱 "CNR ON Directory Sync"). 로그인한 계정을 직원 명단과 대조해 명단에 있는 사람만 동작할 수 있다.
- **알림 메일:** Edge Function `send-wall-mail` (Resend, 보내는 주소 `space@cnrres.com` — SPACE 와 같은 방식). 매분 대기 메일을 확인해 보낸다. 시크릿 `RESEND_API_KEY` 가 필요하고, `event_private.mail_enabled` 가 `true` 일 때만 발송.
- 접속 주소·공개 키는 `assets/event-core.js` 한 곳에만 있다.
