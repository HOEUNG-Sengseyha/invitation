-- RSVP: guests answer from their personal link.
alter table public.guests
  add column if not exists rsvp text check (rsvp in ('coming','declined')),
  add column if not exists party_size int not null default 1,
  add column if not exists rsvp_at timestamptz;

-- Replaces guest_open (return type changes from text to jsonb)
drop function if exists public.guest_open(text);
create function public.guest_open(p_code text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare n text; r text; p int;
begin
  update public.guests
     set opened_at = coalesce(opened_at, now()), open_count = open_count + 1
   where code = p_code
   returning name, rsvp, party_size into n, r, p;
  if n is null then return null; end if;
  return jsonb_build_object('name', n, 'rsvp', r, 'party', p);
end $$;

create or replace function public.guest_rsvp(p_code text, p_status text, p_party int) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if p_status not in ('coming','declined') then return false; end if;
  update public.guests
     set rsvp = p_status,
         party_size = case when p_status = 'coming' then greatest(1, least(coalesce(p_party,1), 20)) else 1 end,
         rsvp_at = now()
   where code = p_code;
  return found;
end $$;

grant execute on function public.guest_open(text) to anon, authenticated;
grant execute on function public.guest_rsvp(text, text, int) to anon, authenticated;
