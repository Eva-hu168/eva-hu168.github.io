-- Herfect website accounts, for a dedicated Supabase project (not the app's).
-- Run once in the SQL Editor. Sign-in uses Supabase Auth email magic links; each auth user gets one profile row.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  name text not null default '' check (char_length(name) <= 80),
  zip text not null default '' check (zip = '' or zip ~ '^\d{5}$'),
  plan text not null default 'undecided' check (plan in ('subscription', 'single', 'undecided')),
  sour_level text not null default '' check (sour_level in ('', 'mild', 'medium', 'extra')),
  flavors text[] not null default '{}' check (flavors <@ array['berry', 'citrus', 'tropical', 'apple']),
  marketing_opt_in boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Admins are listed by email; add rows here (SQL Editor) to grant access to the admin page.
create table public.admins (
  email text primary key
);
insert into public.admins (email) values ('yuhui.hu0123@gmail.com');

create function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from admins where email = auth.jwt() ->> 'email');
$$;

-- A profile row for every new auth user; the plan chosen at sign-up arrives in the user metadata.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, email, plan)
  values (
    new.id,
    lower(new.email),
    coalesce(nullif(new.raw_user_meta_data ->> 'plan', ''), 'undecided')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create function public.touch_updated_at() returns trigger
language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_touch
  before update on public.profiles
  for each row execute function public.touch_updated_at();

alter table public.profiles enable row level security;
alter table public.admins enable row level security;

create policy "read own profile, admins read all" on public.profiles
  for select using (id = auth.uid() or public.is_admin());

create policy "update own profile" on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid());

-- Users can't change their email or id through the table; the email follows auth.users.
revoke update on public.profiles from authenticated;
grant update (name, zip, plan, sour_level, flavors, marketing_opt_in) on public.profiles to authenticated;

-- Deleting an account removes the auth user (and its profile through the cascade); only the user or an admin may.
create function public.delete_account(target uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if target <> auth.uid() and not public.is_admin() then
    raise exception 'not allowed';
  end if;
  delete from auth.users where id = target;
end;
$$;

revoke execute on function public.delete_account(uuid) from public, anon;
grant execute on function public.delete_account(uuid) to authenticated;
