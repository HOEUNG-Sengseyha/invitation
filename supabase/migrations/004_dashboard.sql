-- Dashboard: private manager links (/m/{token}) so a couple can manage guests without logging in.
-- Tokens live in their own owner-only table (the weddings table is publicly readable).
create table if not exists public.wedding_secrets (
  wedding_id uuid primary key references public.weddings(id) on delete cascade,
  manage_token  text not null unique default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '')
);
alter table public.wedding_secrets enable row level security;
drop policy if exists "secrets owner read"   on public.wedding_secrets;
drop policy if exists "secrets owner update" on public.wedding_secrets;
create policy "secrets owner read" on public.wedding_secrets for select to authenticated
  using (exists (select 1 from public.weddings w where w.id = wedding_id and w.user_id = auth.uid()));
create policy "secrets owner update" on public.wedding_secrets for update to authenticated
  using (exists (select 1 from public.weddings w where w.id = wedding_id and w.user_id = auth.uid()))
  with check (exists (select 1 from public.weddings w where w.id = wedding_id and w.user_id = auth.uid()));

create or replace function public.wedding_secret_init() returns trigger
language plpgsql security definer set search_path = public as $$
begin insert into public.wedding_secrets (wedding_id) values (new.id) on conflict do nothing; return new; end $$;
drop trigger if exists weddings_secret on public.weddings;
create trigger weddings_secret after insert on public.weddings for each row execute function public.wedding_secret_init();
insert into public.wedding_secrets (wedding_id) select id from public.weddings on conflict do nothing;

-- ---- token-gated RPCs used by /m/{token} (anonymous callers) ----
create or replace function public.m_get(p_token text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare wid uuid; w record;
begin
  select wedding_id into wid from public.wedding_secrets where manage_token = p_token;
  if wid is null then return null; end if;
  select slug, groom_name_km, groom_name_en, groom_short_en, bride_name_km, bride_name_en, bride_short_en
    into w from public.weddings where id = wid;
  return jsonb_build_object(
    'slug', w.slug, 'groom_km', w.groom_name_km, 'groom_en', w.groom_name_en, 'groom_short', w.groom_short_en,
    'bride_km', w.bride_name_km, 'bride_en', w.bride_name_en, 'bride_short', w.bride_short_en,
    'guests', coalesce((select jsonb_agg(to_jsonb(g) order by g.created_at)
        from (select id, name, code, opened_at, open_count, created_at, rsvp, party_size
                from public.guests where wedding_id = wid) g), '[]'::jsonb));
end $$;

create or replace function public.m_add_guests(p_token text, p_names text[]) returns int
language plpgsql security definer set search_path = public as $$
declare wid uuid; n text; c text; hex text; i int; ins int; cnt int := 0;
  alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
begin
  select wedding_id into wid from public.wedding_secrets where manage_token = p_token;
  if wid is null then raise exception 'invalid token'; end if;
  if coalesce(array_length(p_names, 1), 0) > 500 then raise exception 'too many names'; end if;
  foreach n in array coalesce(p_names, '{}') loop
    n := btrim(n);
    continue when n = '' or length(n) > 120;
    loop
      hex := replace(gen_random_uuid()::text, '-', ''); c := '';
      for i in 1..8 loop
        c := c || substr(alphabet, 1 + (('x' || substr(hex, 2*i-1, 2))::bit(8)::int % length(alphabet)), 1);
      end loop;
      insert into public.guests (wedding_id, name, code) values (wid, n, c) on conflict (code) do nothing;
      get diagnostics ins = row_count;
      exit when ins = 1;
    end loop;
    cnt := cnt + 1;
  end loop;
  return cnt;
end $$;

create or replace function public.m_rename_guest(p_token text, p_id uuid, p_name text) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  update public.guests g set name = left(btrim(p_name), 120)
   where g.id = p_id and btrim(p_name) <> ''
     and g.wedding_id = (select wedding_id from public.wedding_secrets where manage_token = p_token);
  return found;
end $$;

create or replace function public.m_delete_guest(p_token text, p_id uuid) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  delete from public.guests g where g.id = p_id
     and g.wedding_id = (select wedding_id from public.wedding_secrets where manage_token = p_token);
  return found;
end $$;

grant execute on function public.m_get(text), public.m_add_guests(text, text[]),
  public.m_rename_guest(text, uuid, text), public.m_delete_guest(text, uuid) to anon, authenticated;
