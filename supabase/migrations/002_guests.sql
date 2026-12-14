-- Short personalised guest links:  /i/{slug}?to={code}
create table if not exists public.guests (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  name text not null,
  code text not null unique,
  opened_at timestamptz,
  open_count int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists guests_wedding_idx on public.guests (wedding_id, created_at);

alter table public.guests enable row level security;
drop policy if exists "guests owner all" on public.guests;
-- Only the wedding owner can list / edit guests (names stay private).
create policy "guests owner all" on public.guests for all to authenticated
  using (exists (select 1 from public.weddings w where w.id = wedding_id and w.user_id = auth.uid()))
  with check (exists (select 1 from public.weddings w where w.id = wedding_id and w.user_id = auth.uid()));

-- Anonymous visitors can only resolve ONE code → name (and it records the open).
create or replace function public.guest_open(p_code text) returns text
language plpgsql security definer set search_path = public as $$
declare n text;
begin
  update public.guests
     set opened_at = coalesce(opened_at, now()), open_count = open_count + 1
   where code = p_code
   returning name into n;
  return n;
end $$;
grant execute on function public.guest_open(text) to anon, authenticated;
