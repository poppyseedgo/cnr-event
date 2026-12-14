-- ============================================================
-- event_report_v2_0016 — 참여 현황 v2: 요약 · 부서 표 · 그래프가 같은 기간 · 같은 기준 (2026-12-14, 고지 "전체 픽스")
-- 실행 순서: event_fortune_soft_delete_0015 다음 (login_events · fortune_draws.deleted_at 사용). 멱등
-- ------------------------------------------------------------
-- 왜: report_stats() 는 요약(12/08 시험부터 누적) · "시험 기록 제외" 체크(오픈 뒤) · 그래프(오늘, 평생 첫 로그인)가 서로 다른 기준이었음
-- 무엇: report_stats2(p_scope) — 기간 하나를 요약 · 부서 표 · 그래프가 함께 씀. 지표 정의의 정본은 이 함수 한 곳
--   · 기간(p_scope): today = 오늘 0시(KST)부터 · open = 오픈(12/14 0시)부터 · all = 처음부터(12/08 시험 포함). 끝은 지금
--   · 로그인(사람)   = 기간 안에 로그인 기록(login_events)이 있거나 참여 기록이 있는 직원 → 참여한 사람은 반드시 로그인 인원에 들어감
--   · 로그인 횟수    = 기간 안에 새로 로그인한 횟수 (같은 사람이 PC · 휴대폰으로 따로 로그인하면 따로 셈)
--   · Wall 작성자·글 = 기간 안에 쓴, 숨기지 않은 글 (팀 전체 글은 1건)
--   · 포춘 쿠키      = 기간 안에 실제로 뽑은 사람·횟수 — 상자에서 지운 문구도 셈 (0015 적용 뒤 기록부터)
--   · 사주운세       = 기간 안에 사주를 연 직원
--   · 종합 참여      = Wall · 포춘 쿠키 · 사주운세 중 하나라도 한 직원
--   · 그래프 칸(KST 날짜 · 시): 로그인 = 각 직원이 기간 안에서 처음 확인된 시각 1번 → 합계 = 로그인(사람) / Wall 글 · 포춘 쿠키 = 건수 → 합계 = 요약
--   · 분모(재직) = 재직 · 휴직 아님 · 12/01 조직도 부서에 연결된 직원. Division 판정은 report_stats() 와 같은 규칙
-- 권한: 조직도 경로에 Management Support 가 있는 재직 직원(MS·HR·GA)만, 그 밖은 NOT_ALLOWED
-- ============================================================
create or replace function public.report_stats2(p_scope text default 'open')
 returns jsonb
 language plpgsql
 stable security definer
 set search_path to 'public', 'pg_temp'
as $function$
declare
  v_me    uuid := public.current_employee_id();
  v_open  timestamptz := timestamptz '2026-12-14 00:00:00+09';
  v_today timestamptz := date_trunc('day', now() at time zone 'Asia/Seoul') at time zone 'Asia/Seoul';
  v_from  timestamptz;
  v_out   jsonb;
begin
  if v_me is null then raise exception 'NOT_SIGNED_IN'; end if;
  if not exists (
    select 1 from public.employees e join public.org_units o on o.name = e.unit
     where e.id = v_me and 'Management Support' = any(o.path)
  ) then raise exception 'NOT_ALLOWED'; end if;

  v_from := case p_scope when 'today' then v_today
                         when 'open'  then v_open
                         when 'all'   then '-infinity'::timestamptz end;   -- 기간의 정본
  if v_from is null then raise exception 'INVALID_SCOPE'; end if;

  with div as (
    select o.name as unit, o.sort,
           coalesce(
             (select p from unnest(o.path) as p where p like '% Division' limit 1),
             case when array_length(o.path, 1) >= 2
                  then o.path[2] || case when exists (select 1 from public.org_units x
                                                       where x.path[2] = o.path[2] and x.name like '% Division')
                                         then ' 직속' else '' end
                  else o.path[1] end
           ) as division
      from public.org_units o
  ),
  emp as (   -- 분모
    select e.id, d.unit, d.division, d.sort
      from public.employees e join div d on d.unit = e.unit
     where e.is_active and not e.on_leave
  ),
  ev as (    -- 기간 안의 기록 전부
    select l.employee_id as id, l.at, 'login'::text as k, (l.kind = 'signin') as fresh, false as team
      from public.login_events l where l.at >= v_from
    union all
    select n.author_id, n.created_at, 'note', false, n.recipient_team is not null
      from public.wall_notes n where n.hidden_at is null and n.created_at >= v_from
    union all
    select d.employee_id, d.drawn_at, 'draw', false, false
      from public.fortune_draws d where d.drawn_at >= v_from
    union all
    select s.employee_id, s.created_at, 'saju', false, false
      from public.saju_profiles s where s.created_at >= v_from
  ),
  evi as (select ev.* from ev join emp on emp.id = ev.id),
  per as (
    select id,
           min(at) as first_at,
           count(*) filter (where k = 'login' and fresh) as signins,
           count(*) filter (where k = 'note') as wn,
           count(*) filter (where k = 'note' and team) as tn,
           count(*) filter (where k = 'draw') as fn,
           bool_or(k = 'saju') as sj
      from evi group by id
  ),
  units as (
    select emp.unit, emp.division, min(emp.sort) as sort,
           count(*)::int as headcount,
           count(per.id)::int as logins,
           coalesce(sum(per.signins), 0)::int as signins,
           (count(*) filter (where per.wn > 0))::int as authors,
           coalesce(sum(per.wn), 0)::int as notes,
           coalesce(sum(per.tn), 0)::int as team_notes,
           (count(*) filter (where per.fn > 0))::int as drawers,
           coalesce(sum(per.fn), 0)::int as draws,
           (count(*) filter (where per.sj))::int as saju,
           (count(*) filter (where per.wn > 0 or per.fn > 0 or per.sj))::int as engaged
      from emp left join per on per.id = emp.id
     group by emp.unit, emp.division
  ),
  x as (
    select first_at as at, 'logins'::text as k from per
    union all select at, 'notes' from evi where k = 'note'
    union all select at, 'draws' from evi where k = 'draw'
  ),
  buckets as (
    select (at at time zone 'Asia/Seoul')::date as day,
           extract(hour from at at time zone 'Asia/Seoul')::int as hour,
           (count(*) filter (where k = 'logins'))::int as logins,
           (count(*) filter (where k = 'notes'))::int as notes,
           (count(*) filter (where k = 'draws'))::int as draws
      from x group by 1, 2
  )
  select jsonb_build_object(
    'as_of', now(),
    'scope', p_scope,
    'from', case when p_scope = 'all' then null else v_from end,
    'open_at', v_open,
    'today', (now() at time zone 'Asia/Seoul')::date,
    'now_hour', extract(hour from now() at time zone 'Asia/Seoul')::int,
    'units', coalesce((select jsonb_agg(to_jsonb(units) order by sort) from units), '[]'::jsonb),
    'buckets', coalesce((select jsonb_agg(to_jsonb(buckets) order by day, hour) from buckets), '[]'::jsonb),
    'outside', (select jsonb_build_object(
                  'headcount', count(*)::int,
                  'logins', (count(*) filter (where exists (select 1 from ev where ev.id = e.id)))::int)
                  from public.employees e
                 where e.is_active and not e.on_leave
                   and not exists (select 1 from public.org_units o where o.name = e.unit)),
    'on_leave', (select count(*)::int from public.employees e where e.is_active and e.on_leave),
    'inactive_in_org', (select count(*)::int from public.employees e
                         where not e.is_active and exists (select 1 from public.org_units o where o.name = e.unit))
  ) into v_out;
  return v_out;
end
$function$;
revoke all on function public.report_stats2(text) from public, anon;
grant execute on function public.report_stats2(text) to authenticated, service_role;
