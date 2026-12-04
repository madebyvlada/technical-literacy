begin;

create schema if not exists kt3_private;
revoke all on schema kt3_private from public, anon, authenticated;
grant usage on schema kt3_private to authenticated;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'client' check (role in ('client', 'admin'))
);

create table public.pockets (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80 and name ~ '[^[:space:]]'),
  target_rubles integer not null check (target_rubles between 1 and 1000000000),
  target_date date,
  amount_rubles integer not null default 0 check (amount_rubles >= 0),
  created_at timestamptz not null default now()
);

create index pockets_owner_id_idx on public.pockets (owner_id);

create function kt3_private.create_profile()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;

revoke all on function kt3_private.create_profile() from public, anon, authenticated;
create trigger kt3_create_profile
after insert on auth.users
for each row execute function kt3_private.create_profile();

insert into public.profiles (id) select id from auth.users on conflict do nothing;

create function kt3_private.is_admin()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

revoke all on function kt3_private.is_admin() from public, anon, authenticated;
grant execute on function kt3_private.is_admin() to authenticated;

create function kt3_private.check_target_date()
returns trigger language plpgsql set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' then
    if new.target_date is not distinct from old.target_date then
      return new;
    end if;
  end if;

  if not isfinite(new.target_date) or new.target_date < (now() at time zone 'UTC')::date then
    raise exception 'Invalid target date' using errcode = '23514';
  end if;
  return new;
end;
$$;

revoke all on function kt3_private.check_target_date() from public, anon, authenticated;
create trigger kt3_check_target_date
before insert or update of target_date on public.pockets
for each row execute function kt3_private.check_target_date();

alter table public.profiles enable row level security;
alter table public.pockets enable row level security;

revoke all on public.profiles, public.pockets from public, anon, authenticated;
grant select on public.profiles to authenticated;
grant select, delete on public.pockets to authenticated;
grant insert (name, target_rubles, target_date),
  update (name, target_rubles, target_date) on public.pockets to authenticated;

create policy profile_read_own on public.profiles for select to authenticated
using (id = (select auth.uid()));

create policy pocket_read on public.pockets for select to authenticated
using (owner_id = (select auth.uid()) or (select kt3_private.is_admin()));

create policy pocket_create on public.pockets for insert to authenticated
with check (owner_id = (select auth.uid()) and not (select kt3_private.is_admin()));

create policy pocket_update on public.pockets for update to authenticated
using (owner_id = (select auth.uid()) and not (select kt3_private.is_admin()))
with check (owner_id = (select auth.uid()) and not (select kt3_private.is_admin()));

create policy pocket_delete on public.pockets for delete to authenticated
using (owner_id = (select auth.uid()) and amount_rubles = 0 and not (select kt3_private.is_admin()));

commit;
