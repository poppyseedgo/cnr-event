# C&R EVENT (cnr-event)

2026 송년회 겸 종무식 온라인 이벤트. 빌드 과정 없는 정적 사이트 (HTML/CSS/JS 한 파일씩).

| 파일 | 내용 | 상태 |
|---|---|---|
| `index.html` | CEO 송년사 + 월 카드 링 | 화면 완료 (월 소식 내용은 샘플) |
| `fortune.html` | 포춘 쿠키 + 내 문구 상자 | 화면 완료 (문구 77개는 샘플) |
| `wall.html` | 격려 한마디 & Wall (트리 ↔ 하트) | 화면 완료 (직원·글은 샘플) |
| `photos.html` | 팀·동호회 사진 (아치 휠 / 흐르는 사진) | 화면 완료 (사진은 샘플) |
| `saju.html` | 2027 사주풀이 | 자리만 잡음 (격려 작성자만 열림) |
| `assets/` | 송년사 영상 (투명 배경 webm + 사파리용 mp4), 스크롤로 메뉴 넘기기 (`page-snap.js`·`page-snap.css`) | |

아직 연결하지 않은 것: 로그인(Azure), DB(Supabase), 알림 메일. 지금은 개인 기록을 브라우저(localStorage)에만 저장한다.
