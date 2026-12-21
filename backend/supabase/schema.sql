-- Kiniko database schema for Supabase PostgreSQL.
-- AUTH_USERS is Supabase-managed (auth.users) and is not created here.
-- The service_role key must remain exclusively on the trusted backend.

create extension if not exists pgcrypto;

-- Teacher profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null unique check (username = lower(username)),
  role text not null default 'teacher' check (role in ('admin', 'teacher')),
  name text not null default 'Guru',
  short_name text,
  created_at timestamptz not null default now()
);

alter table public.profiles
  add column if not exists role text not null default 'teacher'
    check (role in ('admin', 'teacher'));

-- Auth email remains in auth.users; remove any legacy duplicated profile copy.
alter table public.profiles drop column if exists email;

insert into public.profiles (id, username, name, short_name)
select
  users.id,
  lower(coalesce(
    nullif(users.raw_user_meta_data ->> 'username', ''),
    users.email,
    users.id::text
  )),
  coalesce(
    nullif(users.raw_user_meta_data ->> 'name', ''),
    nullif(users.raw_user_meta_data ->> 'full_name', ''),
    split_part(users.email, '@', 1),
    'Guru'
  ),
  coalesce(
    nullif(users.raw_user_meta_data ->> 'short_name', ''),
    nullif(users.raw_user_meta_data ->> 'name', ''),
    nullif(users.raw_user_meta_data ->> 'full_name', ''),
    split_part(users.email, '@', 1),
    'Guru'
  )
from auth.users as users
on conflict (id) do nothing;

-- Quiz sets
create table if not exists public.quiz_sets (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 3 and 60),
  subject_id text not null,
  grade_id text not null,
  mode_id text not null check (mode_id in ('bubble-grab', 'move-jump')),
  user_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists quiz_sets_user_id_idx on public.quiz_sets (user_id);
create index if not exists quiz_sets_updated_at_idx on public.quiz_sets (updated_at desc);

-- Questions. Text and image are independently optional, but at least one is required.
create table if not exists public.questions (
  question_id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quiz_sets (id) on delete cascade,
  description text,
  image text,
  constraint questions_content_check
    check (nullif(btrim(description), '') is not null or nullif(btrim(image), '') is not null),
  choices jsonb not null check (jsonb_typeof(choices) = 'array'),
  correct_index smallint check (correct_index >= 0),
  time_duration integer not null default 60 check (time_duration > 0),
  display_order integer not null default 0 check (display_order >= 0),
  constraint questions_quiz_display_order_unique unique (quiz_id, display_order)
);

create index if not exists questions_quiz_id_order_idx
  on public.questions (quiz_id, display_order);

-- Registered IFP devices
create table if not exists public.devices (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  location text not null default '',
  brand text not null default 'MAXHUB',
  token_hash text not null unique,
  enabled boolean not null default true,
  last_seen_at timestamptz,
  created_at timestamptz not null default now()
);

-- One row per device receiving a quiz in a send operation.
create table if not exists public.quiz_deliveries (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid not null,
  quiz_set_id uuid not null references public.quiz_sets (id) on delete cascade,
  device_id uuid not null references public.devices (id) on delete cascade,
  requested_by uuid not null references public.profiles (id) on delete cascade,
  status text not null check (status in ('queued', 'delivering', 'delivered', 'failed')),
  error_message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Legacy deliveries may have no sender because the prior schema removed this
-- column; new sends always record the authenticated requester.
alter table public.quiz_deliveries
  add column if not exists requested_by uuid references public.profiles (id) on delete cascade;

create index if not exists quiz_deliveries_device_queue_idx
  on public.quiz_deliveries (device_id, status, created_at);
create index if not exists quiz_deliveries_batch_id_idx
  on public.quiz_deliveries (batch_id);
create index if not exists quiz_deliveries_quiz_set_id_idx
  on public.quiz_deliveries (quiz_set_id);
create index if not exists quiz_deliveries_requester_batch_idx
  on public.quiz_deliveries (requested_by, batch_id);

create or replace view public.quiz_set_last_delivery as
select quiz_set_id, max(created_at) as last_sent_at
from public.quiz_deliveries
group by quiz_set_id;

-- Bring an existing installation in line with this schema as well as supporting
-- a clean installation. These drops permanently remove any values in the
-- retired columns; preserve them separately before applying if they are needed.
alter table public.quiz_sets drop column if exists last_sent_at;
alter table public.questions alter column description drop not null;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'questions_content_check'
      and conrelid = 'public.questions'::regclass
  ) then
    alter table public.questions
      add constraint questions_content_check
      check (
        nullif(btrim(description), '') is not null
        or nullif(btrim(image), '') is not null
      );
  end if;
end;
$$;

-- Remove the previous signatures when upgrading an existing installation.
drop function if exists public.update_quiz_set_metadata(uuid, text, text, text, text);
drop function if exists public.replace_quiz_questions(uuid, jsonb);
drop function if exists public.enqueue_quiz_set(uuid, uuid, uuid, timestamptz);

-- Update quiz-set metadata.
-- p_teacher_id is an authorization argument, not a persisted requester field.
-- A populated quiz set cannot change game mode: existing question choice counts
-- would otherwise become inconsistent with the selected mode.

create or replace function public.update_quiz_set_metadata(
  p_teacher_id uuid,
  p_quiz_set_id uuid,
  p_title text,
  p_subject_id text,
  p_grade_id text,
  p_mode_id text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_mode text;
  has_questions boolean;
begin
  if p_mode_id not in ('bubble-grab', 'move-jump') then
    raise exception 'Unsupported game mode: %', p_mode_id;
  end if;

  select quiz_sets.mode_id into current_mode
  from public.quiz_sets
  where quiz_sets.id = p_quiz_set_id
    and quiz_sets.user_id = p_teacher_id
  for update;

  if not found then
    raise exception 'Quiz set not found or teacher is not its owner.';
  end if;

  if current_mode is distinct from p_mode_id then
    select exists (
      select 1 from public.questions where questions.quiz_id = p_quiz_set_id
    ) into has_questions;

    if has_questions then
      raise exception
        'Game mode cannot be changed while the quiz set contains questions. Remove its questions first.';
    end if;
  end if;

  update public.quiz_sets
  set title = p_title,
      subject_id = p_subject_id,
      grade_id = p_grade_id,
      mode_id = p_mode_id,
      updated_at = now()
  where id = p_quiz_set_id;
end;
$$;

-- Replace all questions in a quiz set. The operation is atomic.
-- Bubble Grab requires 4 choices; Move & Jump requires 2.
-- Each question and each choice may contain text, an image, or both.

create or replace function public.replace_quiz_questions(
  p_teacher_id uuid,
  p_quiz_set_id uuid,
  p_questions jsonb
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  quiz_mode text;
  expected_choice_count integer;
  question_item jsonb;
  choice_item jsonb;
  choice_count integer;
  current_correct_index integer;
  current_time_duration integer;
  question_description text;
  question_image text;
  item_order bigint;
begin
  select quiz_sets.mode_id into quiz_mode
  from public.quiz_sets
  where quiz_sets.id = p_quiz_set_id
    and quiz_sets.user_id = p_teacher_id
  for update;

  if not found then
    raise exception 'Quiz set not found or teacher is not its owner.';
  end if;

  if jsonb_typeof(p_questions) is distinct from 'array' then
    raise exception 'Question payload must be a JSON array.';
  end if;

  expected_choice_count :=
    case quiz_mode
      when 'bubble-grab' then 4
      when 'move-jump' then 2
      else null
    end;

  if expected_choice_count is null then
    raise exception 'Unsupported game mode: %', quiz_mode;
  end if;

  for question_item, item_order in
    select rows.item, rows.item_order
    from jsonb_array_elements(p_questions)
      with ordinality as rows(item, item_order)
  loop
    if jsonb_typeof(question_item) is distinct from 'object' then
      raise exception 'Question at position % must be a JSON object.', item_order;
    end if;

    question_description := nullif(btrim(question_item ->> 'description'), '');
    question_image := nullif(btrim(question_item ->> 'image'), '');

    if question_description is null and question_image is null then
      raise exception 'Question % must contain text, an image, or both.', item_order;
    end if;

    if jsonb_typeof(question_item -> 'choices') is distinct from 'array' then
      raise exception 'Choices for question % must be a JSON array.', item_order;
    end if;

    choice_count := jsonb_array_length(question_item -> 'choices');
    if choice_count <> expected_choice_count then
      raise exception
        'Question % must contain exactly % choices for mode %; received %.',
        item_order, expected_choice_count, quiz_mode, choice_count;
    end if;

    for choice_item in
      select elements.value
      from jsonb_array_elements(question_item -> 'choices') as elements(value)
    loop
      if jsonb_typeof(choice_item) is distinct from 'object' then
        raise exception 'Every answer choice must be a JSON object.';
      end if;

      if nullif(btrim(choice_item ->> 'text'), '') is null
         and nullif(btrim(choice_item ->> 'image'), '') is null then
        raise exception 'Every answer choice must contain text, an image, or both.';
      end if;
    end loop;

    if question_item ? 'correct_index'
       and jsonb_typeof(question_item -> 'correct_index') <> 'null' then
      if jsonb_typeof(question_item -> 'correct_index') <> 'number' then
        raise exception 'correct_index must be an integer or null.';
      end if;

      current_correct_index := (question_item ->> 'correct_index')::integer;
      if current_correct_index < 0
         or current_correct_index >= expected_choice_count then
        raise exception 'correct_index for question % is out of range.', item_order;
      end if;
    end if;

    current_time_duration := coalesce((question_item ->> 'time_duration')::integer, 60);
    if current_time_duration <= 0 then
      raise exception 'time_duration must be greater than zero.';
    end if;
  end loop;

  delete from public.questions where quiz_id = p_quiz_set_id;

  insert into public.questions (
    quiz_id, description, image, choices, correct_index, time_duration, display_order
  )
  select
    p_quiz_set_id,
    nullif(btrim(rows.item ->> 'description'), ''),
    nullif(btrim(rows.item ->> 'image'), ''),
    rows.item -> 'choices',
    case
      when rows.item ->> 'correct_index' is null
        or jsonb_typeof(rows.item -> 'correct_index') = 'null'
      then null
      else (rows.item ->> 'correct_index')::smallint
    end,
    coalesce((rows.item ->> 'time_duration')::integer, 60),
    (rows.item_order - 1)::integer
  from jsonb_array_elements(p_questions)
    with ordinality as rows(item, item_order);

  update public.quiz_sets
  set updated_at = now()
  where id = p_quiz_set_id;
end;
$$;

-- Enqueue a quiz set for recently active devices.
-- p_teacher_id is the authorized user who initiated the send.

create or replace function public.enqueue_quiz_set(
  p_teacher_id uuid,
  p_batch_id uuid,
  p_quiz_set_id uuid,
  p_active_since timestamptz
)
returns table (
  delivery_id uuid,
  batch_id uuid,
  device_id uuid,
  device_name text,
  status text,
  created_at timestamptz,
  queued_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  inserted_count integer;
  queue_timestamp timestamptz := now();
begin
  if not exists (
    select 1 from public.profiles
    where profiles.id = p_teacher_id
      and profiles.role in ('admin', 'teacher')
  ) then
    raise exception 'The requesting user is not an authorized Kiniko user.';
  end if;

  if not exists (
    select 1 from public.quiz_sets
    where quiz_sets.id = p_quiz_set_id
  ) then
    raise exception 'Quiz set not found.';
  end if;

  insert into public.quiz_deliveries (batch_id, quiz_set_id, device_id, requested_by, status)
  select p_batch_id, p_quiz_set_id, devices.id, p_teacher_id, 'queued'
  from public.devices
  where devices.enabled = true
    and devices.last_seen_at >= p_active_since;

  get diagnostics inserted_count = row_count;
  if inserted_count = 0 then
    return;
  end if;

  return query
  select
    deliveries.id,
    deliveries.batch_id,
    deliveries.device_id,
    devices.name,
    deliveries.status,
    deliveries.created_at,
    queue_timestamp
  from public.quiz_deliveries as deliveries
  join public.devices as devices on devices.id = deliveries.device_id
  where deliveries.batch_id = p_batch_id
    and deliveries.quiz_set_id = p_quiz_set_id;
end;
$$;

-- Synchronize profile information with Supabase Auth.

create or replace function public.create_teacher_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  display_name text;
  login_username text;
begin
  display_name := coalesce(
    nullif(new.raw_user_meta_data ->> 'name', ''),
    nullif(new.raw_user_meta_data ->> 'full_name', ''),
    split_part(new.email, '@', 1),
    'Guru'
  );

  login_username := lower(coalesce(
    nullif(new.raw_user_meta_data ->> 'username', ''),
    new.email,
    new.id::text
  ));

  insert into public.profiles (id, username, name, short_name)
  insert into public.profiles (id, username, name, short_name)
  values (
    new.id,
    login_username,
    display_name,
    coalesce(
      nullif(new.raw_user_meta_data ->> 'short_name', ''),
      display_name
    )
  )
  on conflict (id) do update
  set name = excluded.name,
      short_name = excluded.short_name;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert or update of email, raw_user_meta_data on auth.users
  for each row execute procedure public.create_teacher_profile();

-- Function permissions: only the trusted backend's service_role may execute.

revoke all on function public.update_quiz_set_metadata(
  uuid, uuid, text, text, text, text
) from public, anon, authenticated;
revoke all on function public.replace_quiz_questions(uuid, uuid, jsonb)
  from public, anon, authenticated;
revoke all on function public.enqueue_quiz_set(uuid, uuid, uuid, timestamptz)
  from public, anon, authenticated;

grant execute on function public.update_quiz_set_metadata(
  uuid, uuid, text, text, text, text
) to service_role;
grant execute on function public.replace_quiz_questions(uuid, uuid, jsonb)
  to service_role;
grant execute on function public.enqueue_quiz_set(uuid, uuid, uuid, timestamptz)
  to service_role;

-- Row-level security

alter table public.profiles enable row level security;
alter table public.quiz_sets enable row level security;
alter table public.questions enable row level security;
alter table public.devices enable row level security;
alter table public.quiz_deliveries enable row level security;

drop policy if exists "Teachers can read profiles" on public.profiles;
drop policy if exists "Teachers can read own profile" on public.profiles;
create policy "Teachers can read own profile"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()));

drop policy if exists "Teachers can read quiz sets" on public.quiz_sets;
drop policy if exists "Teachers can read own quiz sets" on public.quiz_sets;
create policy "Teachers can read own quiz sets"
  on public.quiz_sets for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "Teachers can read questions" on public.questions;
drop policy if exists "Teachers can read own questions" on public.questions;
create policy "Teachers can read own questions"
  on public.questions for select to authenticated
  using (
    exists (
      select 1
      from public.quiz_sets
      where quiz_sets.id = questions.quiz_id
        and quiz_sets.user_id = (select auth.uid())
    )
  );

revoke all on public.profiles, public.quiz_sets, public.questions,
  public.devices, public.quiz_deliveries
  from anon, authenticated;

grant select on public.profiles, public.quiz_sets, public.questions
  to authenticated;

revoke all on public.quiz_set_last_delivery from public, anon, authenticated;
grant select on public.quiz_set_last_delivery to service_role;

-- RLS bypass does not replace PostgreSQL table privileges for service_role.
grant usage on schema public to service_role;
grant select on public.profiles to service_role;
grant select, insert, delete on public.quiz_sets to service_role;
grant select on public.questions to service_role;
grant select, insert, update on public.devices to service_role;
grant select, update on public.quiz_deliveries to service_role;
