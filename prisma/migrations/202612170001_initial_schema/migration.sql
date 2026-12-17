do $$
begin
  create type public.app_role as enum ('MANAGER', 'EMPLOYEE');
exception
  when duplicate_object then null;
end $$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text not null check (char_length(trim(full_name)) >= 2),
  role public.app_role not null default 'EMPLOYEE',
  manager_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.monthly_reviews (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.profiles(id) on delete cascade,
  manager_id uuid not null references public.profiles(id),
  review_month date not null check (review_month = date_trunc('month', review_month)::date),
  output_quality smallint not null check (output_quality between 1 and 5),
  attendance smallint not null check (attendance between 1 and 5),
  teamwork smallint not null check (teamwork between 1 and 5),
  comment text not null check (char_length(trim(comment)) between 20 and 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (employee_id, review_month)
);

create index if not exists monthly_reviews_employee_month_idx on public.monthly_reviews(employee_id, review_month desc);
create index if not exists monthly_reviews_manager_idx on public.monthly_reviews(manager_id);

create or replace function public.set_updated_at()
returns trigger language plpgsql security invoker set search_path = '' as $$
begin new.updated_at = now(); return new; end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles for each row execute function public.set_updated_at();
drop trigger if exists monthly_reviews_set_updated_at on public.monthly_reviews;
create trigger monthly_reviews_set_updated_at before update on public.monthly_reviews for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;
alter table public.monthly_reviews enable row level security;

-- RLS controls which rows are visible. PostgreSQL grants control whether the
-- Supabase API roles may access these tables at all.
grant usage on schema public to authenticated, service_role;
grant select on public.profiles to authenticated;
grant select, insert on public.monthly_reviews to authenticated;
grant all privileges on public.profiles to service_role;
grant all privileges on public.monthly_reviews to service_role;

drop policy if exists "Users read their own profile or direct reports" on public.profiles;
create policy "Users read their own profile or direct reports" on public.profiles for select to authenticated using (id = auth.uid() or manager_id = auth.uid());

drop policy if exists "Users read their own or managed reviews" on public.monthly_reviews;
create policy "Users read their own or managed reviews" on public.monthly_reviews for select to authenticated using (employee_id = auth.uid() or manager_id = auth.uid());

drop policy if exists "Managers create direct report reviews" on public.monthly_reviews;
create policy "Managers create direct report reviews" on public.monthly_reviews for insert to authenticated with check (
  manager_id = auth.uid()
  and exists (select 1 from public.profiles where id = auth.uid() and role = 'MANAGER')
  and exists (select 1 from public.profiles where id = monthly_reviews.employee_id and manager_id = auth.uid())
);

notify pgrst, 'reload schema';
