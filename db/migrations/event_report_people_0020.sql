-- event_report_people_0020 — 참여 현황: 카드별 직원 목록 (2026-12-14, 고지 "WALL 작성자 카드를 누르면 모달로 전체 작성자 리스트 … 로그인 한 사람도 최초로그인 순서대로" → "배포")
-- 실행 순서: event_report_wall_split_0019 다음. 멱등 (create or replace + 권한 다시 부여)
-- 무엇: report_people(p_kind, p_scope, p_day) — REPORT 화면이 카드를 눌렀을 때 그 카드의 직원별 행을 돌려줌
--   · 볼 수 있는 사람 · 기간 · 분모(재직, 휴직 제외, 12/01 조직도 연결) · 각 지표의 정의는 report_stats2 와 같음 → 행 수 = 같은 기간 카드의 숫자. 두 함수의 기준을 바꿀 때는 함께 바꿀 것
--   · p_kind: login(처음 확인된 순) · authors(첫 글 순) · notes(작성순) · fortune(뽑은 횟수 많은 순) · saju(연 순) · engaged(참여 항목 많은 순)
--   · notes 만 예외: 기간이 전체(open)면 오픈 전 시험 글도 함께 돌려주고 pre = true 로 표시 (카드 "Wall 글"의 큰 숫자와 같음, 0019)
--   · 사주는 연 시각만 — 일주 · 띠는 돌려주지 않음
create or replace function public.report_people(p_kind text, p_scope text default 'open', p_day date default null)
 returns jsonb
 language plpgsql
 stable security definer
 set search_path to 'public', 'pg_temp'
as $function$
declare
  v_me    uuid := public.current_employee_id();
  v_open  timestamptz := timestamptz '2026-12-14 00:00:00+09';
  v_oday  date := date '2026-12-14';
  v_tday  date := (now() at time zone 'Asia/Seoul')::date;
  v_from  timestamptz;
  v_to    timestamptz;
  v_rows  jsonb;
begin
  if v_me is null then raise exception 'NOT_SIGNED_IN'; end if;
  if not exists (
    select 1 from public.employees e join public.org_units o on o.name = e.unit
     where e.id = v_me and 'Management Support' = any(o.path)
  ) then raise exception 'NOT_ALLOWED'; end if;

  if p_scope = 'open' then
    v_from := v_open; v_to := 'infinity'::timestamptz;
  elsif p_scope = 'day' and p_day is not null and p_day >= v_oday and p_day <= v_tday then
    v_from := p_day::timestamp at time zone 'Asia/Seoul';
    v_to   := (p_day + 1)::timestamp at time zone 'Asia/Seoul';
  else
    raise exception 'INVALID_SCOPE';
  end if;

  if p_kind = 'notes' then
    with emp as (
      select e.id from public.employees e join public.org_units o on o.name = e.unit
       where e.is_active and not e.on_leave
    )
    select coalesce(jsonb_agg(jsonb_build_object(
             'at', n.created_at, 'pre', n.created_at < v_open,
             'author', a.name, 'unit', coalesce(a.unit, a.dept),
             'to', case when n.recipient_team is not null then public.team_label(n.recipient_team) || ' 전체' else r.name end,
             'team', n.recipient_team is not null,
             'body', n.body) order by n.id), '[]'::jsonb)
      into v_rows
      from public.wall_notes n
      join public.employees a on a.id = n.author_id
      left join public.employees r on r.id = n.recipient_id
     where n.hidden_at is null and n.created_at < v_to
       and ( (n.created_at >= v_from and exists (select 1 from emp where emp.id = n.author_id))
          or (p_scope = 'open' and n.created_at < v_open) );
  elsif p_kind in ('login', 'authors', 'fortune', 'saju', 'engaged') then
    with emp as (
      select e.id, e.name, coalesce(e.unit, e.dept) as unit
        from public.employees e join public.org_units o on o.name = e.unit
       where e.is_active and not e.on_leave
    ),
    ev as (
      select l.employee_id as id, l.at, 'login'::text as k, (l.kind = 'signin') as fresh
        from public.login_events l where l.at >= v_from and l.at < v_to
      union all
      select n.author_id, n.created_at, 'note', false
        from public.wall_notes n where n.hidden_at is null and n.created_at >= v_from and n.created_at < v_to
      union all
      select d.employee_id, d.drawn_at, 'draw', false
        from public.fortune_draws d where d.drawn_at >= v_from and d.drawn_at < v_to
      union all
      select s.employee_id, s.created_at, 'saju', false
        from public.saju_profiles s where s.created_at >= v_from and s.created_at < v_to
    ),
    per as (
      select emp.id, emp.name, emp.unit,
             min(ev.at) as first_at,
             min(ev.at) filter (where ev.k = 'note') as first_note,
             min(ev.at) filter (where ev.k = 'draw') as first_draw,
             min(ev.at) filter (where ev.k = 'saju') as first_saju,
             (count(*) filter (where ev.k = 'login' and ev.fresh))::int as signins,
             (count(*) filter (where ev.k = 'note'))::int as wn,
             (count(*) filter (where ev.k = 'draw'))::int as fn,
             coalesce(bool_or(ev.k = 'saju'), false) as sj
        from ev join emp on emp.id = ev.id
       group by emp.id, emp.name, emp.unit
    )
    select case p_kind
      when 'login' then (select jsonb_agg(jsonb_build_object('name', name, 'unit', unit, 'at', first_at, 'signins', signins) order by first_at, name) from per)
      when 'authors' then (select jsonb_agg(jsonb_build_object('name', name, 'unit', unit, 'at', first_note, 'notes', wn) order by first_note, name) from per where wn > 0)
      when 'fortune' then (select jsonb_agg(jsonb_build_object('name', name, 'unit', unit, 'draws', fn, 'at', first_draw) order by fn desc, first_draw, name) from per where fn > 0)
      when 'saju' then (select jsonb_agg(jsonb_build_object('name', name, 'unit', unit, 'at', first_saju) order by first_saju, name) from per where sj)
      else (select jsonb_agg(jsonb_build_object('name', name, 'unit', unit, 'notes', wn, 'draws', fn, 'saju', sj)
                             order by ((wn > 0)::int + (fn > 0)::int + sj::int) desc, wn + fn desc, name)
              from per where wn > 0 or fn > 0 or sj)
    end into v_rows;
  else
    raise exception 'INVALID_KIND';
  end if;

  return jsonb_build_object('kind', p_kind, 'scope', p_scope, 'day', case when p_scope = 'day' then p_day end,
                            'as_of', now(), 'rows', coalesce(v_rows, '[]'::jsonb));
end
$function$;

revoke all on function public.report_people(text, text, date) from public, anon;
grant execute on function public.report_people(text, text, date) to authenticated;
