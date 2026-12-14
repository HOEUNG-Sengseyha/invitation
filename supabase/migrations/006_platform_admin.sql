-- Platform owner role: sees every user / invitation and can remove them.
create table if not exists public.platform_admins (user_id uuid primary key references auth.users(id) on delete cascade);
alter table public.platform_admins enable row level security;   -- no policies: only the functions below can read it

-- >>> Make yourself the platform admin (change the email if needed) <<<
insert into public.platform_admins (user_id)
select id from auth.users where email = 'hoeungsengseyha168@gmail.com' on conflict do nothing;

create or replace function public.is_platform_admin() returns boolean
language sql security definer set search_path = public stable as $$
  select exists (select 1 from public.platform_admins where user_id = auth.uid());
$$;

create or replace function public.admin_overview() returns jsonb
language plpgsql security definer set search_path = public, auth as $$
begin
  if not public.is_platform_admin() then raise exception 'forbidden'; end if;
  return jsonb_build_object(
    'totals', jsonb_build_object(
      'users',       (select count(*) from auth.users),
      'invitations', (select count(*) from public.weddings),
      'guests',      (select count(*) from public.guests),
      'opened',      (select count(*) from public.guests where opened_at is not null),
      'coming',      (select count(*) from public.guests where rsvp = 'coming'),
      'people',      (select coalesce(sum(party_size), 0) from public.guests where rsvp = 'coming'),
      'declined',    (select count(*) from public.guests where rsvp = 'declined'),
      'wishes',      (select count(*) from public.wishes)),
    'users', (select coalesce(jsonb_agg(jsonb_build_object(
        'id', u.id, 'email', u.email, 'created_at', u.created_at, 'last_sign_in_at', u.last_sign_in_at,
        'invitations', (select count(*) from public.weddings w where w.user_id = u.id)) order by u.created_at desc), '[]'::jsonb)
      from auth.users u),
    'weddings', (select coalesce(jsonb_agg(jsonb_build_object(
        'id', w.id, 'slug', w.slug, 'groom', w.groom_short_en, 'bride', w.bride_short_en,
        'date', w.wedding_date_iso, 'updated_at', w.updated_at, 'owner_email', u.email, 'token', s.manage_token,
        'guests',   (select count(*) from public.guests g where g.wedding_id = w.id),
        'opened',   (select count(*) from public.guests g where g.wedding_id = w.id and g.opened_at is not null),
        'coming',   (select coalesce(sum(g.party_size), 0) from public.guests g where g.wedding_id = w.id and g.rsvp = 'coming'),
        'declined', (select count(*) from public.guests g where g.wedding_id = w.id and g.rsvp = 'declined'),
        'wishes',   (select count(*) from public.wishes x where x.wedding_id = w.id)) order by w.updated_at desc), '[]'::jsonb)
      from public.weddings w
      left join auth.users u on u.id = w.user_id
      left join public.wedding_secrets s on s.wedding_id = w.id));
end $$;

create or replace function public.admin_delete_wedding(p_id uuid) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_platform_admin() then raise exception 'forbidden'; end if;
  delete from public.weddings where id = p_id;
  return found;
end $$;

grant execute on function public.is_platform_admin(), public.admin_overview(), public.admin_delete_wedding(uuid) to authenticated;
revoke execute on function public.admin_overview(), public.admin_delete_wedding(uuid) from anon;
