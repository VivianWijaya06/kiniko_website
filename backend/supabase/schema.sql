create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null unique check (username = lower(username)),
  email text not null,
  name text not null default 'Guru',
  short_name text,
  created_at timestamptz not null default now()
);

insert into public.profiles (id, username, email, name, short_name)
select
  users.id,
  lower(coalesce(nullif(users.raw_user_meta_data ->> 'username', ''), users.email)),
  coalesce(users.email, ''),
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
where users.email is not null
on conflict (id) do nothing;

create table if not exists public.quiz_sets (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 3 and 60),
  subject_id text not null,
  grade_id text not null,
  mode_id text not null,
  user_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_sent_at timestamptz
);

create index if not exists quiz_sets_user_id_idx on public.quiz_sets (user_id);
create index if not exists quiz_sets_updated_at_idx on public.quiz_sets (updated_at desc);

create table if not exists public.questions (
  question_id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.quiz_sets (id) on delete cascade,
  description text not null,
  image text,
  choices jsonb not null check (jsonb_typeof(choices) = 'array'),
  correct_index smallint check (correct_index >= 0),
  time_duration integer not null default 60 check (time_duration > 0),
  display_order integer not null default 0 check (display_order >= 0)
);

create index if not exists questions_quiz_id_order_idx
  on public.questions (quiz_id, display_order);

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

create index if not exists quiz_deliveries_device_queue_idx
  on public.quiz_deliveries (device_id, status, created_at);
create index if not exists quiz_deliveries_batch_id_idx
  on public.quiz_deliveries (batch_id);

create or replace function public.update_quiz_set_metadata(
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
begin
  update public.quiz_sets
  set title = p_title,
      subject_id = p_subject_id,
      grade_id = p_grade_id,
      mode_id = p_mode_id,
      updated_at = now()
  where id = p_quiz_set_id;

  if p_mode_id = 'move-jump' then
    update public.questions
    set correct_index = null
    where quiz_id = p_quiz_set_id
      and correct_index >= 2;
  end if;
end;
$$;

create or replace function public.replace_quiz_questions(
  p_quiz_set_id uuid,
  p_questions jsonb
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if jsonb_typeof(p_questions) is distinct from 'array' then
    raise exception 'Question payload must be a JSON array.';
  end if;

  delete from public.questions where quiz_id = p_quiz_set_id;

  insert into public.questions (
    quiz_id,
    description,
    image,
    choices,
    correct_index,
    time_duration,
    display_order
  )
  select
    p_quiz_set_id,
    item ->> 'description',
    item ->> 'image',
    item -> 'choices',
    (item ->> 'correct_index')::smallint,
    coalesce((item ->> 'time_duration')::integer, 60),
    (item_order - 1)::integer
  from jsonb_array_elements(p_questions) with ordinality as question_rows(item, item_order);

  update public.quiz_sets
  set updated_at = now()
  where id = p_quiz_set_id;
end;
$$;

create or replace function public.enqueue_quiz_set(
  p_batch_id uuid,
  p_quiz_set_id uuid,
  p_requested_by uuid,
  p_active_since timestamptz
)
returns table (
  delivery_id uuid,
  batch_id uuid,
  device_id uuid,
  device_name text,
  status text,
  created_at timestamptz,
  sent_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  inserted_count integer;
  queued_at timestamptz := now();
begin
  insert into public.quiz_deliveries (
    batch_id,
    quiz_set_id,
    device_id,
    requested_by,
    status
  )
  select
    p_batch_id,
    p_quiz_set_id,
    devices.id,
    p_requested_by,
    'queued'
  from public.devices
  where devices.enabled = true
    and devices.last_seen_at >= p_active_since;

  get diagnostics inserted_count = row_count;
  if inserted_count = 0 then
    return;
  end if;

  update public.quiz_sets
  set last_sent_at = queued_at
  where id = p_quiz_set_id;

  return query
  select
    deliveries.id,
    deliveries.batch_id,
    deliveries.device_id,
    devices.name,
    deliveries.status,
    deliveries.created_at,
    queued_at
  from public.quiz_deliveries as deliveries
  join public.devices as devices on devices.id = deliveries.device_id
  where deliveries.batch_id = p_batch_id;
end;
$$;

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
  login_username := lower(coalesce(nullif(new.raw_user_meta_data ->> 'username', ''), new.email));
  insert into public.profiles (id, username, email, name, short_name)
  values (
    new.id,
    login_username,
    coalesce(new.email, ''),
    display_name,
    coalesce(
      nullif(new.raw_user_meta_data ->> 'short_name', ''),
      display_name
    )
  )
  on conflict (id) do update
  set email = excluded.email,
      name = excluded.name,
      short_name = excluded.short_name;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert or update of email, raw_user_meta_data on auth.users
  for each row execute procedure public.create_teacher_profile();

revoke all on function public.update_quiz_set_metadata(uuid, text, text, text, text) from public, anon, authenticated;
revoke all on function public.replace_quiz_questions(uuid, jsonb) from public, anon, authenticated;
revoke all on function public.enqueue_quiz_set(uuid, uuid, uuid, timestamptz) from public, anon, authenticated;
grant execute on function public.update_quiz_set_metadata(uuid, text, text, text, text) to service_role;
grant execute on function public.replace_quiz_questions(uuid, jsonb) to service_role;
grant execute on function public.enqueue_quiz_set(uuid, uuid, uuid, timestamptz) to service_role;

alter table public.profiles enable row level security;
alter table public.quiz_sets enable row level security;
alter table public.questions enable row level security;
alter table public.devices enable row level security;
alter table public.quiz_deliveries enable row level security;

drop policy if exists "Teachers can read profiles" on public.profiles;
create policy "Teachers can read profiles"
  on public.profiles for select to authenticated using (true);

drop policy if exists "Teachers can read quiz sets" on public.quiz_sets;
create policy "Teachers can read quiz sets"
  on public.quiz_sets for select to authenticated using (true);

drop policy if exists "Teachers can read questions" on public.questions;
create policy "Teachers can read questions"
  on public.questions for select to authenticated using (true);

revoke all on public.profiles, public.quiz_sets, public.questions, public.devices, public.quiz_deliveries
  from anon, authenticated;
grant select on public.profiles, public.quiz_sets, public.questions to authenticated;
