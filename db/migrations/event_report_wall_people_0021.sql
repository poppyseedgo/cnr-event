-- event_report_wall_people_0021 — 참여 현황: Wall 글 목록의 "사람별" 보기 (2026-12-15, 고지 "WALL 카드 클릭시 지정대상으로 받은 글 컬럼 추가해줘" → 사람별 보기 추가 선택)
-- 실행 순서: event_report_people_0020 다음. 멱등 (이미 wall_people 이 들어 있으면 아무것도 하지 않음)
-- 무엇: report_people 에 p_kind = 'wall_people' 한 갈래만 추가 (그 밖은 0020 그대로 — 운영 DB 의 함수 본문이 정본)
--   · 한 줄 = 직원 1명: 이름 · 부서 · written(쓴 글) · received(개인으로 지정돼 받은 글 — 팀 전체 글은 넣지 않음)
--   · 세는 글은 같은 기간의 p_kind = 'notes' 목록과 똑같음 (숨김 제외, 전체일 때 14일 전 글 포함) → written 합 = 글 목록 줄 수
--   · 글을 쓰지 않고 받기만 한 직원도 나옴. 순서: 쓴 글 많은 순 → 받은 글 많은 순 → 이름
do $$
declare
  v_def text := pg_get_functiondef('public.report_people(text, text, date)'::regprocedure);
  v_at  text := $a$  elsif p_kind in ('login', 'authors', 'fortune', 'saju', 'engaged') then$a$;
  v_new text := $n$  elsif p_kind = 'wall_people' then   -- [0021] Wall 사람별: 쓴 글 · 받은 글
    with emp as (
      select e.id from public.employees e join public.org_units o on o.name = e.unit
       where e.is_active and not e.on_leave
    ),
    ns as (   -- p_kind = 'notes' 와 같은 글
      select n.author_id, n.recipient_id from public.wall_notes n
       where n.hidden_at is null and n.created_at < v_to
         and ( (n.created_at >= v_from and exists (select 1 from emp where emp.id = n.author_id))
            or (p_scope = 'open' and n.created_at < v_open) )
    ),
    c as (
      select x.id, sum(x.w)::int as written, sum(x.r)::int as received
        from (select author_id as id, 1 as w, 0 as r from ns
              union all
              select recipient_id, 0, 1 from ns where recipient_id is not null) x
       group by x.id
    )
    select coalesce(jsonb_agg(jsonb_build_object('name', e.name, 'unit', coalesce(e.unit, e.dept),
                                                 'written', c.written, 'received', c.received)
                              order by c.written desc, c.received desc, e.name), '[]'::jsonb)
      into v_rows
      from c join public.employees e on e.id = c.id;
$n$;
begin
  if position('wall_people' in v_def) > 0 then return; end if;
  if (length(v_def) - length(replace(v_def, v_at, ''))) / length(v_at) <> 1 then
    raise exception 'report_people 본문에서 끼워 넣을 자리를 찾지 못함';
  end if;
  execute replace(v_def, v_at, v_new || v_at);
end
$$;
