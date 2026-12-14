-- ============================================================
-- event_login_events_0014 — 로그인 기록 표 (2026-12-14, 고지 "전체 픽스")
-- 실행 순서: event_report_leave_0013 다음. 여러 번 실행해도 결과가 같음(멱등)
-- ------------------------------------------------------------
-- 왜: DB 에 로그인 기록이 없었음 — 직원 명단은 처음 로그인 시각(linked_at)만, 인증 서버는 마지막 로그인 시각(last_sign_in_at)만 남김.
--     그래서 참여 현황이 요약(누적 234) · 체크(232) · 그래프(225)를 서로 다른 값으로 대신 셌음
-- 무엇:
--  1) login_events — (세션, KST 날짜)마다 1줄. kind = signin(새로 로그인) / visit(로그인한 채 다른 날 다시 들어옴)
--     잠긴 표(RLS·정책 없음, anon·authenticated 권한 없음) — 서버 함수로만 읽고 씀
--  2) 지금까지의 로그인 채우기: 인증 서버 세션(auth.sessions) 전부 + 첫 세션이 지워진 계정은 계정 생성 시각으로 1줄
--  3) me() — 직원(서버 확인을 통과한 재직 계정)이 화면을 열면 그 세션·그 날짜의 줄이 없을 때 1줄 남김
--     · 세션이 만들어진 날이면 signin(시각 = 인증 서버가 세션을 만든 시각), 다른 날이면 visit(시각 = 지금)
--     · 기록에 실패해도 로그인 자체는 그대로 진행(행사 중 로그인이 막히지 않게)
-- ============================================================
create table if not exists public.login_events (
  session_id  uuid        not null,
  day         date        not null,                       -- KST 날짜
  employee_id uuid        not null references public.employees(id),
  at          timestamptz not null,
  kind        text        not null check (kind in ('signin', 'visit')),
  primary key (session_id, day)
);
create index if not exists login_events_employee_at on public.login_events (employee_id, at);
alter table public.login_events enable row level security;
revoke all on public.login_events from anon, authenticated;

insert into public.login_events (session_id, day, employee_id, at, kind)
select s.id, (s.created_at at time zone 'Asia/Seoul')::date, e.id, s.created_at, 'signin'
  from auth.sessions s join public.employees e on e.auth_user_id = s.user_id
on conflict do nothing;

insert into public.login_events (session_id, day, employee_id, at, kind)   -- 첫 세션이 지워진 계정: 계정 생성 시각 = 첫 로그인 (세션 번호 자리에 계정 번호)
select u.id, (u.created_at at time zone 'Asia/Seoul')::date, e.id, u.created_at, 'signin'
  from auth.users u join public.employees e on e.auth_user_id = u.id
 where not exists (select 1 from auth.sessions s where s.user_id = u.id and s.created_at < u.created_at + interval '60 seconds')
on conflict do nothing;

create or replace function public.me()
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public', 'pg_temp'
as $function$
declare
  v_uid   uuid := auth.uid();
  v_emp   public.employees;
  v_oid   text;
  v_email text;
  v_azure boolean := false;
  v_path  text[];
  v_sid   uuid;          -- [0014]
  v_day   date;          -- [0014]
  v_sat   timestamptz;   -- [0014]
begin
  if v_uid is null then raise exception 'NOT_SIGNED_IN' using errcode = '28000'; end if;

  select * into v_emp from public.employees where auth_user_id = v_uid;
  if v_emp.id is null then
    select true, i.identity_data->'custom_claims'->>'oid', lower(coalesce(i.identity_data->>'email', u.email))
      into v_azure, v_oid, v_email
      from auth.identities i join auth.users u on u.id = i.user_id
     where i.user_id = v_uid and i.provider = 'azure'
     limit 1;
    if coalesce(v_azure, false) then
      if v_oid is not null then
        select * into v_emp from public.employees where azure_oid = v_oid and auth_user_id is null;
      end if;
      if v_emp.id is null and v_email is not null then
        select * into v_emp from public.employees where email = v_email and auth_user_id is null;
      end if;
      if v_emp.id is not null then
        update public.employees set auth_user_id = v_uid, linked_at = now()
         where id = v_emp.id and auth_user_id is null
        returning * into v_emp;
      end if;
    end if;
  end if;

  if v_emp.id is null or not v_emp.is_active then
    return jsonb_build_object('status', 'not_in_roster');
  end if;

  -- [0014] 로그인 기록: 이 세션 · 오늘(KST) 줄이 없으면 1줄
  begin
    v_sid := nullif(auth.jwt()->>'session_id', '')::uuid;
    v_day := (now() at time zone 'Asia/Seoul')::date;
    if v_sid is not null and not exists (select 1 from public.login_events where session_id = v_sid and day = v_day) then
      select s.created_at into v_sat from auth.sessions s where s.id = v_sid and s.user_id = v_uid;
      if v_sat is not null then
        if (v_sat at time zone 'Asia/Seoul')::date = v_day then
          insert into public.login_events (session_id, day, employee_id, at, kind) values (v_sid, v_day, v_emp.id, v_sat, 'signin') on conflict do nothing;
        else
          insert into public.login_events (session_id, day, employee_id, at, kind) values (v_sid, v_day, v_emp.id, now(), 'visit') on conflict do nothing;
        end if;
      end if;
    end if;
  exception when others then
    raise warning 'login_events: %', sqlerrm;
  end;

  select coalesce((select o.path from public.org_units o where o.name = v_emp.unit), '{}'::text[]) into v_path;

  return jsonb_build_object(
    'status', 'ok',
    'id', v_emp.id, 'name', v_emp.name, 'dept', coalesce(v_emp.unit, v_emp.dept), 'avatar_url', v_emp.avatar_url, 'is_admin', v_emp.is_admin,
    'team', v_emp.unit, 'team_label', public.team_label(v_emp.unit), 'teams', to_jsonb(v_path),
    'rules', public.event_rules(),
    'wall_written',  (select count(*) from public.wall_notes where author_id = v_emp.id),
    'wall_received', (select count(*) from public.wall_notes
                       where hidden_at is null
                         and (recipient_id = v_emp.id
                              or (recipient_team = any(v_path) and author_id <> v_emp.id))),
    'fortune_drawn', (select count(*) from public.fortune_draws where employee_id = v_emp.id)
  );
end
$function$;
