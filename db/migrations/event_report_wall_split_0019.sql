-- event_report_wall_split_0019 — 참여 현황: Wall 글을 "14일 전 · 오픈 이후"로 나눠 돌려줌 (2026-12-14, 고지 "A로 가돼, 14일 전 47건, 오픈 이후 000건 이렇게 표기")
-- 실행 순서: event_report_v2_period_0018 다음. 멱등 (이미 wall_pre_open 이 들어 있으면 아무것도 하지 않음)
-- 왜: Wall 화면에는 시험 기간(12/08~12/13) 글까지 213건이 보이는데 카드 "Wall 글"은 오픈 이후 166건만 세서, 숫자가 달라 보였음
-- 무엇: report_stats2(text, date) 가 돌려주는 값에 두 칸만 추가 (그 밖의 집계 · 기간 · 권한은 0018 그대로 — 운영 DB 의 함수 본문이 정본)
--   · wall_pre_open   : 오픈(12/14 0시 KST) 전에 쓴, 숨기지 않은 글 수 — Wall 화면에 보이는 그대로(글쓴이 조건 없음)
--   · wall_since_open : 오픈 이후에 쓴, 숨기지 않은 글 수 — 카드 "Wall 글"과 같은 기준(분모에 드는 재직 직원이 쓴 글). 기간을 '전체'로 고르면 카드 숫자와 같음
--   · 두 값은 고른 기간(p_scope · p_day)과 상관없이 늘 같은 기준
do $$
declare
  v_def text := pg_get_functiondef('public.report_stats2(text, date)'::regprocedure);
  v_at  text := $a$'inactive_in_org', (select$a$;
  v_new text := $n$'wall_pre_open', (select count(*)::int from public.wall_notes n
                        where n.hidden_at is null and n.created_at < v_open),                          -- [0019] 14일 전(시험 기간) 글
    'wall_since_open', (select count(*)::int from public.wall_notes n join emp on emp.id = n.author_id
                          where n.hidden_at is null and n.created_at >= v_open),                       -- [0019] 오픈 이후 글 (카드와 같은 기준)
    $n$;
begin
  if position('wall_pre_open' in v_def) > 0 then return; end if;
  if (length(v_def) - length(replace(v_def, v_at, ''))) / length(v_at) <> 1 then
    raise exception 'report_stats2 본문에서 끼워 넣을 자리를 찾지 못함';
  end if;
  execute replace(v_def, v_at, v_new || v_at);
end
$$;
