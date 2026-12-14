-- ============================================================
-- event_fortune_soft_delete_0015 — 포춘 쿠키: 지운 문구의 뽑기 기록 보존 (2026-12-14, 고지 "전체 픽스")
-- 실행 순서: event_login_events_0014 다음 (me() 를 이어서 고침). 멱등
-- ------------------------------------------------------------
-- 왜: 직원이 문구 상자에서 문구를 지우면 fortune_delete 가 줄을 완전히 지워서, 참여 현황이 "지금 상자에 남은 수"만 셀 수 있었음
-- 무엇: 지울 때 줄을 없애지 않고 deleted_at 만 적음. 문구 상자 · 남은 횟수 · 다시 뽑기는 전과 똑같이 동작
--   · fortune_draws.deleted_at 추가
--   · "같은 직원 · 같은 문구 1번" 잠금은 상자에 있는 문구끼리만 (지웠던 문구가 다시 나올 수 있어야 함)
--   · fortune_draw: 횟수 = 상자에 있는 수, 순번 = 지운 것 포함 가장 큰 순번 + 1
--   · fortune_delete: deleted_at 기록 / fortune_mine · me().fortune_drawn: 상자에 있는 것만
--   · report_stats(): 전과 같은 값이 나오게 상자에 있는 것만 (화면이 v2 로 바뀌면 삭제 예정)
--   · 이미 지워진 기록은 DB 에 없어 되살릴 수 없음 — 이 적용 뒤부터 정확
-- ============================================================
alter table public.fortune_draws add column if not exists deleted_at timestamptz;
alter table public.fortune_draws drop constraint if exists fortune_draws_employee_id_phrase_no_key;
create unique index if not exists fortune_draws_box_phrase_once on public.fortune_draws (employee_id, phrase_no) where deleted_at is null;

create or replace function public.fortune_draw()
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public', 'pg_temp'
as $function$
declare
  v_me    uuid  := public.current_employee_id();
  v_rules jsonb := public.event_rules();
  v_total int   := (v_rules->>'fortune_total')::int;
  v_max   int   := (v_rules->>'fortune_max')::int;
  v_n     int;
  v_seq   int;
  v_no    int;
  v_try   int := 0;
begin
  if v_me is null then raise exception 'NOT_ALLOWED' using errcode = '42501'; end if;
  perform 1 from public.employees where id = v_me for update;   -- 연달아 눌러도 횟수를 넘지 않게
  select count(*) filter (where deleted_at is null), coalesce(max(seq), 0) + 1 into v_n, v_seq from public.fortune_draws where employee_id = v_me;   -- [0015] 횟수는 상자에 있는 수, 순번은 지운 것 포함 가장 큰 순번 + 1
  if v_n >= v_max then raise exception 'FORTUNE_LIMIT'; end if;
  loop
    v_no := ((nextval('public.fortune_cursor') - 1) % v_total)::int + 1;
    exit when not exists (select 1 from public.fortune_draws where employee_id = v_me and phrase_no = v_no and deleted_at is null);   -- [0015] 상자에 있는 문구와만 겹치지 않게
    v_try := v_try + 1;
    if v_try > v_total then raise exception 'FORTUNE_EXHAUSTED'; end if;
  end loop;
  insert into public.fortune_draws (employee_id, seq, phrase_no) values (v_me, v_seq, v_no);
  return jsonb_build_object('seq', v_seq, 'no', v_no,
                            'body', (select body from public.fortune_phrases where no = v_no),
                            'drawn', v_n + 1, 'left', v_max - v_n - 1);
end
$function$;

create or replace function public.fortune_delete(p_seq integer)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public', 'pg_temp'
as $function$
declare
  v_me  uuid := public.current_employee_id();
  v_max int  := (public.event_rules()->>'fortune_max')::int;
  v_n   int;
begin
  if v_me is null then raise exception 'NOT_ALLOWED' using errcode = '42501'; end if;
  perform 1 from public.employees where id = v_me for update;   -- 뽑기와 같은 잠금 — 지우기와 뽑기가 겹쳐도 횟수가 어긋나지 않게
  update public.fortune_draws set deleted_at = now() where employee_id = v_me and seq = p_seq and deleted_at is null;   -- [0015] 줄을 지우지 않고 지운 시각만 적음
  if not found then raise exception 'FORTUNE_NOT_FOUND'; end if;
  select count(*) into v_n from public.fortune_draws where employee_id = v_me and deleted_at is null;   -- [0015]
  return jsonb_build_object('seq', p_seq, 'drawn', v_n, 'left', greatest(v_max - v_n, 0));
end
$function$;

create or replace function public.fortune_mine()
 returns table(seq integer, no integer, body text, drawn_at timestamp with time zone)
 language sql
 stable security definer
 set search_path to 'public', 'pg_temp'
as $function$
  select d.seq, d.phrase_no, p.body, d.drawn_at
    from public.fortune_draws d join public.fortune_phrases p on p.no = d.phrase_no
   where d.employee_id = public.current_employee_id()
     and d.deleted_at is null   -- [0015] 상자에 있는 것만
   order by d.seq
$function$;

-- me() · report_stats(): 뽑기 기록을 읽는 자리만 "상자에 있는 것만"으로 바꿈 (그 밖의 본문은 그대로 — 지금 정의를 읽어 그 자리만 고쳐 다시 올림)
do $patch$
declare
  d text; n text;
begin
  d := pg_get_functiondef('public.me()'::regprocedure);
  if position('deleted_at' in d) = 0 then
    n := replace(d, 'from public.fortune_draws where employee_id = v_emp.id)', 'from public.fortune_draws where employee_id = v_emp.id and deleted_at is null)');
    if n = d then raise exception 'PATCH_ME_NOT_FOUND'; end if;
    execute n;
  end if;
  d := pg_get_functiondef('public.report_stats()'::regprocedure);
  if position('deleted_at' in d) = 0 then
    n := replace(d, 'from public.fortune_draws group by 1', 'from public.fortune_draws where deleted_at is null group by 1');
    if n = d then raise exception 'PATCH_REPORT_1_NOT_FOUND'; end if;
    d := n;
    n := replace(d, 'where (d.drawn_at at time zone ''Asia/Seoul'') >= v_day', 'where d.deleted_at is null and (d.drawn_at at time zone ''Asia/Seoul'') >= v_day');
    if n = d then raise exception 'PATCH_REPORT_2_NOT_FOUND'; end if;
    execute n;
  end if;
end
$patch$;
