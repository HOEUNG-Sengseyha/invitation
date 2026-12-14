-- Guest wishes. Guests post from their personal link; visible wishes show on the invitation.
create table if not exists public.wishes (
  id uuid primary key default gen_random_uuid(),
  wedding_id uuid not null references public.weddings(id) on delete cascade,
  guest_id uuid references public.guests(id) on delete set null,
  author text not null,
  message text not null check (char_length(message) between 1 and 500),
  hidden boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists wishes_wedding_idx on public.wishes (wedding_id, created_at desc);
alter table public.wishes enable row level security;
drop policy if exists "wishes owner all" on public.wishes;
create policy "wishes owner all" on public.wishes for all to authenticated
  using (exists (select 1 from public.weddings w where w.id = wedding_id and w.user_id = auth.uid()))
  with check (exists (select 1 from public.weddings w where w.id = wedding_id and w.user_id = auth.uid()));

-- Public: visible wishes only
create or replace function public.wishes_public(p_slug text) returns jsonb
language sql security definer set search_path = public stable as $$
  select coalesce(jsonb_agg(to_jsonb(x) order by x.created_at desc), '[]'::jsonb)
  from (select wi.author, wi.message, wi.created_at
          from public.wishes wi join public.weddings w on w.id = wi.wedding_id
         where w.slug = p_slug and not wi.hidden
         order by wi.created_at desc limit 100) x;
$$;

-- Guest posts a wish with their personal code (author = their name, max 3 per guest)
create or replace function public.wish_add(p_code text, p_message text) returns boolean
language plpgsql security definer set search_path = public as $$
declare g record; m text := btrim(coalesce(p_message, ''));
begin
  if m = '' or char_length(m) > 500 then return false; end if;
  select id, wedding_id, name into g from public.guests where code = p_code;
  if g.id is null then return false; end if;
  if (select count(*) from public.wishes where guest_id = g.id) >= 3 then return false; end if;
  insert into public.wishes (wedding_id, guest_id, author, message) values (g.wedding_id, g.id, g.name, m);
  return true;
end $$;

-- Couple's private page (token): list all, hide/show, delete
create or replace function public.m_wishes(p_token text) returns jsonb
language sql security definer set search_path = public stable as $$
  select coalesce(jsonb_agg(to_jsonb(x) order by x.created_at desc), '[]'::jsonb)
  from (select wi.id, wi.author, wi.message, wi.hidden, wi.created_at
          from public.wishes wi
         where wi.wedding_id = (select wedding_id from public.wedding_secrets where manage_token = p_token)
         order by wi.created_at desc) x;
$$;
create or replace function public.m_wish_hide(p_token text, p_id uuid, p_hidden boolean) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  update public.wishes set hidden = p_hidden where id = p_id
     and wedding_id = (select wedding_id from public.wedding_secrets where manage_token = p_token);
  return found;
end $$;
create or replace function public.m_wish_delete(p_token text, p_id uuid) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  delete from public.wishes where id = p_id
     and wedding_id = (select wedding_id from public.wedding_secrets where manage_token = p_token);
  return found;
end $$;

grant execute on function public.wishes_public(text), public.wish_add(text, text), public.m_wishes(text),
  public.m_wish_hide(text, uuid, boolean), public.m_wish_delete(text, uuid) to anon, authenticated;
