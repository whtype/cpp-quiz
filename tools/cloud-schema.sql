-- Run once in a new Supabase project as the database owner.
begin;
create table public.cpp_quiz_bank (
  id text primary key check (id ~ '^[a-z][a-z0-9_]{1,39}$'),
  payload jsonb not null,
  cat text generated always as (payload->>'cat') stored not null,
  level smallint generated always as ((payload->>'level')::smallint) stored not null,
  course text generated always as (payload->>'course') stored,
  revision uuid not null default gen_random_uuid(),
  published boolean not null default false,
  check (payload ?& array['id','q','cat','level','exp','type','options','ans']),
  check (payload->>'id' = id and level between 1 and 3),
  check (cat in ('syntax','interview','algo','modern')),
  check (jsonb_array_length(payload->'options') between 2 and 8),
  check (jsonb_array_length(payload->'ans') >= 1)
);
create function public.cpp_quiz_revision() returns trigger language plpgsql
set search_path = '' as $$
begin
  new.revision := gen_random_uuid();
  return new;
end;
$$;
create trigger cpp_quiz_change before update on public.cpp_quiz_bank
for each row execute function public.cpp_quiz_revision();
alter table public.cpp_quiz_bank enable row level security;
revoke all on public.cpp_quiz_bank from public, anon, authenticated;
grant select on public.cpp_quiz_bank to anon, authenticated;
create policy read_published on public.cpp_quiz_bank for select to anon, authenticated
using (published);
commit;
