# C&R EVENT (cnr-event)

2026 송년회 겸 종무식 온라인 이벤트. 빌드 과정 없는 정적 사이트 (HTML/CSS/JS 한 파일씩).

| 파일 | 내용 | 상태 |
|---|---|---|
| `index.html` | CEO 송년사 + 월 카드 링 | 화면 완료. 월 카드는 브랜드실 선정 기사 11건(1~11월, 월 표기는 선정표의 "해당 월"). 사진 있는 카드 5장(4·5·6·7·11월, `assets/news/`), 나머지 6장은 임시 색. 확대 화면의 "기사 원문 보기"는 새 창. 12월 기사·요약 문장·나머지 사진은 자료 대기 |
| `fortune.html` | 포춘 쿠키 + 내 문구 상자 | DB 연결 (1인 7회, 문구 77개는 임시 문구). 실사 접시 사진(`assets/fortune/`) — 쿠키를 누르면 금이 가며 쪽지가 뜸. 접시는 타원으로 확정. 문구 상자에서 다시 펼치기·지우기, 쪽지를 이미지로 저장·공유 |
| `wall.html` | 격려 한마디 & Wall (트리 ↔ 하트) | DB 연결 (실제 직원 명단·실제 글). 받는 대상은 사람 또는 팀 전체 |
| `photos.html` | 팀·동호회 사진 (아치 휠 / 흐르는 사진) | 구분(전체·팀·동호회·행사) → 묶음 2단 필터. 실제 사진 153장 연결(`assets/photos/` — 폴더 하나가 묶음 하나: 팀 9·동호회 4·행사 7). 흰 배경, 카드는 맨 아래 흐림(색 없음) 위에 구분·이름. 사진을 바꾸려면 `assets/photos/` 파일과 `photos.html` 의 `GROUPS` 목록을 함께 고침 |
| `saju.html` | 2027 사주풀이 | 자리만 잡음 (격려 작성 여부는 서버에서 확인) |
| `login.html` | 로그인 (회사 Microsoft 계정) | 로그인이 필요한 동작을 누르면 이 페이지로 왔다가 원래 페이지로 돌아감 |
| `assets/` | 송년사 영상 (투명 배경 webm + 사파리용 mp4 — 12/09 Figma after 기준 색 보정본), 스크롤로 메뉴 넘기기 (`page-snap.js`·`page-snap.css`), 공통 틀 (`event-core.js`·`event-core.css` — 로그인 상태·헤더 계정 자리·서버 함수 호출), 서버 연결 라이브러리 (`vendor/`) | |

## Wall 화면 밖 가리기 (2026-12-09)

- Wall 은 메모·빈자리 가운데 **지금 화면 + 여유 안에 드는 것만** 그린다 (`wall.html` 의 `cull` 한 곳, 값은 `CULL`). 그리는 양이 트리 전체가 아니라 화면 넓이에 묶인다.
- 메모·빈자리를 새로 만들거나 자리를 옮기는 코드를 추가할 때는 그 뒤에 `cull(true)` 를 불러 가릴 것을 다시 계산해야 한다. 메모가 옛 자리에서 새 자리로 날아가는 연출은 `.morph` 처럼 "전부 그리는 구간"으로 감싼다.
- 화면 밖 메모(`n.cut`)에는 반짝임·빛 물결 표시를 붙이지 않는다.
- 반짝임은 메모마다 빛을 만들었다 지우지 않고, 층마다 늘 켜 둔 "빛 조각"(`.gl`)이 꺼져 있는 순간에 다음 메모로 옮겨 가는 방식이다 (`glintPlan` · `glintStep`). 빈도의 기준값은 `GLINT` 한 곳이고, `GLINT.gap`·`GLINT.ms` 를 바꾸면 CSS 의 `glintLoop`(1.4초 · 21.43% · 56.79%)도 같이 바꿔야 한다.

## 헤더 위 띠 배너 · 영상 창 (2026-12-08 · 12-09)

- 헤더가 있는 5개 페이지 맨 위에 문구가 오른쪽으로 흐르는 띠 (Figma 78:203). 로그인 페이지에는 없음.
- 문구·속도(30px/초)·영상 파일은 `assets/event-core.js` 의 `GIFT` 한 곳, 모양·높이(`--gift-h` 39px — Figma 값의 80%)는 `assets/event-core.css` 한 곳. 높이를 바꾸면 헤더와 각 페이지 위쪽 여백이 함께 따라감.
- 띠는 헤더가 읽히는 순간 넣고(`mountGiftEarly`), 흐름은 스크립트가 흐름 하나로 직접 돌린다. 창 크기·글꼴이 바뀌어도 문구를 다시 만들지 않고, 묶음 폭이 달라졌을 때만 흘러온 거리를 유지한 채 다시 맞춘다 (`fit`). 페이지를 옮겨도 위치가 이어진다.
- **띠를 누르면 영상 창** (`openFilm` · `.ev-film`, 12/09): 검은 바탕이 화면 전체를 덮고 `assets/gift-film.mp4` 가 소리를 켠 채 재생된다. 닫기 버튼·Esc 로 닫고, 끝나면 마지막 장면에 멈춘다.
  - 가로 화면은 꽉 채우고, 세로로 든 휴대폰·태블릿은 영상과 버튼을 90도 눕혀 꽉 채운다. 자막이 잘리지 않게 위아래 잘림은 7%까지만 — 값은 `event-core.css` 의 `.ev-film-stage` (2.067 = 16:9 ÷ 0.86). 자막 위치가 다른 영상으로 바꾸면 이 값도 다시 잴 것.
  - 영상 파일은 띠를 처음 누를 때 받는다. 원본은 4K 36MB — Cloudflare Pages 는 파일 하나 25MB 까지라 1080p(4.6MB)로 변환해 올림. 첫 장면 그림은 `assets/gift-film-poster.jpg`.
  - 영상을 바꾸려면 같은 이름으로 덮어쓰거나 `GIFT.film` 의 주소를 고친다. 변환 명령: `ffmpeg -i 원본.mp4 -vf scale=1920:1080:flags=lanczos -c:v libx264 -profile:v high -preset veryslow -crf 22 -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart gift-film.mp4`
  - 열려 있는 동안 뒤 페이지의 스크롤·메뉴 넘김·키 입력을 막고, 재생 중이던 다른 영상(송년사)은 멈췄다가 닫을 때 이어 재생한다.

## 연결 (2026-12-08)

- **보기는 로그인 없이, 동작은 로그인 뒤에.** 글 쓰기·내가 받은 글/쓴 글·쿠키 뽑기·문구 상자·사주풀이 열람을 누르면 로그인 페이지로 갔다가 돌아와 하려던 동작을 이어서 실행한다.
- **DB:** Supabase 프로젝트 "C&R EVENT" (`seahygtmjvwmwesofyzo`). 표는 전부 잠겨 있고(RLS, 정책 없음) 서버 함수로만 읽고 쓴다. 규칙 값(글 수 제한 없음·200자·팀 전체 글은 2명 이상인 팀·뽑기 7회·문구 77개)의 정본은 `event_rules()`.
  - 로그인 없이: `wall_list`, `event_rules` / 로그인 뒤: `me`, `directory`, `teams`, `wall_post`, `wall_post_team`, `fortune_draw`, `fortune_mine`, `fortune_delete`(내 문구 지우기 — 지운 만큼 다시 뽑을 수 있음), `admin_hide_note`(숨김 권한자만)
  - 마이그레이션 순서: `event_core_0001` → `event_fortune_phrases_0002` → `event_close_roster_import_0003` → `event_public_read_0004` → `event_mail_dispatch_0005` → `event_wall_no_limits_0006` → `event_wall_team_0007` → `event_org_units_0008` → `event_drop_team_aliases_0009` → `event_fortune_delete_0010`
- **팀 전체 글 (2026-12-08):** 글 하나의 받는 쪽은 사람 1명 또는 팀 1개(`wall_notes.recipient_id` / `recipient_team` 중 하나만). 팀 글은 트리에 메모 1장, 저장하는 순간 그 팀의 활성 팀원(작성자 제외)마다 메일 대기열 한 줄.
  - 팀의 기준: 실제 조직도("2026.12.01 기준 조직도 및 연락처.xlsx"). 조직 단위는 `org_units`(이름·상위·조직도 순서·고를 수 있는지·경로), 직원의 소속은 `employees.unit`(명부의 부서 = 가장 아래 단위, 메일로 연결). 상위 단위에 쓰면 하위 단위 사람까지 받는다. 회사·본부 5곳은 고를 수 없다.
  - 사람 이름 아래 부서 표기도 조직도 소속(`unit`)이고, 명부에 없는 사람만 계정의 부서 값(`dept`)을 보여 준다. 화면·메일의 단위 표기는 `team_label()`(조직도 이름 그대로).
  - 조직이 바뀌면 `event_org_units_0008` 의 단위 목록·소속 목록을 새 엑셀 기준으로 바꿔 다시 실행한다(멱등, 입력 검증 포함).
  - 직원 명단(`employees`)은 SPACE `profiles` 를 복사한 사본 — 자동 갱신 없음. 12/08 13시 SPACE 재동기화분을 다시 반영함.
  - 같은 사람이 같은 단위에 쓰는 것은 1번(`wall_notes_author_team_once`) — 상위·하위 단위는 서로 다른 단위. 2명 미만인 단위는 목록에 없고 저장도 거절.
- **로그인:** Supabase Auth 의 Azure 제공자 (Entra 앱 "CNR ON Directory Sync"). 로그인한 계정을 직원 명단과 대조해 명단에 있는 사람만 동작할 수 있다.
- **알림 메일:** Edge Function `send-wall-mail` (Resend, 보내는 주소 `space@cnrres.com` — SPACE 와 같은 방식). 매분 대기 메일을 확인해 한 번에 40통씩 보낸다(팀 글은 팀원 수만큼 — 89명 팀이면 3분쯤). 시크릿 `RESEND_API_KEY` 가 필요하고, `event_private.mail_enabled` 가 `true` 일 때만 발송.
- 접속 주소·공개 키는 `assets/event-core.js` 한 곳에만 있다.
