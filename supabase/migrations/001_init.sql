-- =====================================================================
-- Khmer wedding e-invitation — schema, RLS, storage
-- Run in Supabase → SQL Editor (or `supabase db push`).
-- =====================================================================
create extension if not exists "pgcrypto";

create table if not exists public.weddings (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  user_id uuid references auth.users(id) on delete cascade,

  groom_name_km text, groom_name_en text, groom_short_en text,
  bride_name_km text, bride_name_en text, bride_short_en text,
  groom_father_km text, groom_mother_km text,
  bride_father_km text, bride_mother_km text,

  wedding_date_iso timestamptz,
  date_display_km text, lunar_date_km text, ceremony_time_km text,

  venue_name_km text, venue_address_km text,
  google_maps_lat double precision, google_maps_lng double precision, google_maps_url text,

  invitation_title_km text, invitation_body_km text,
  love_story_json jsonb not null default '[]'::jsonb,  -- [{image_url, caption_km, caption_en}]
  schedule_json   jsonb not null default '[]'::jsonb,  -- [{time_km,time_en,title_km,title_en,icon_type}]
  palette_json    jsonb not null default '{}'::jsonb,  -- {paper,deep,foil_start,foil_mid,foil_end,cream,accent}

  cover_photo_url text, envelope_bg_url text, arch_photo_url text,
  couple_photo_url text, candlelight_photo_url text,
  gallery_urls text[] not null default '{}',
  khqr_aba_url text, khqr_acleda_url text, music_url text,

  updated_at timestamptz not null default now()
);

create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$ begin new.updated_at = now(); return new; end $$;

drop trigger if exists weddings_touch on public.weddings;
create trigger weddings_touch before update on public.weddings
for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------- RLS
alter table public.weddings enable row level security;

drop policy if exists "weddings public read"  on public.weddings;
drop policy if exists "weddings owner insert" on public.weddings;
drop policy if exists "weddings owner update" on public.weddings;
drop policy if exists "weddings owner delete" on public.weddings;

create policy "weddings public read"  on public.weddings for select using (true);
create policy "weddings owner insert" on public.weddings for insert to authenticated with check (auth.uid() = user_id);
create policy "weddings owner update" on public.weddings for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "weddings owner delete" on public.weddings for delete to authenticated using (auth.uid() = user_id);

-- ------------------------------------------------------------ Storage
-- Layout: {wedding_id}/cover/  {wedding_id}/gallery/  {wedding_id}/qr/  {wedding_id}/audio/
insert into storage.buckets (id, name, public)
values ('wedding-media', 'wedding-media', true)
on conflict (id) do update set public = true;

drop policy if exists "media public read"   on storage.objects;
drop policy if exists "media owner write"   on storage.objects;
drop policy if exists "media owner update"  on storage.objects;
drop policy if exists "media owner delete"  on storage.objects;

create policy "media public read" on storage.objects for select
  using (bucket_id = 'wedding-media');

-- Authenticated users may only touch files inside folders named after a wedding they own.
create policy "media owner write" on storage.objects for insert to authenticated
  with check (bucket_id = 'wedding-media' and (storage.foldername(name))[1] in
    (select id::text from public.weddings where user_id = auth.uid()));
create policy "media owner update" on storage.objects for update to authenticated
  using (bucket_id = 'wedding-media' and (storage.foldername(name))[1] in
    (select id::text from public.weddings where user_id = auth.uid()));
create policy "media owner delete" on storage.objects for delete to authenticated
  using (bucket_id = 'wedding-media' and (storage.foldername(name))[1] in
    (select id::text from public.weddings where user_id = auth.uid()));

-- ------------------------------------------------------------- Seed
-- 1) Create your login in Authentication → Users (email + password).
-- 2) Replace the email below and run this block. (The /admin page can also
--    create this row for you automatically on first login.)
insert into public.weddings (
  slug, user_id,
  groom_name_km, groom_name_en, groom_short_en,
  bride_name_km, bride_name_en, bride_short_en,
  groom_father_km, groom_mother_km, bride_father_km, bride_mother_km,
  wedding_date_iso, date_display_km, lunar_date_km, ceremony_time_km,
  venue_name_km, venue_address_km, google_maps_lat, google_maps_lng,
  invitation_title_km, invitation_body_km,
  love_story_json, schedule_json, palette_json
)
select
  'seyha-kanika', u.id,
  'ហឿង សេងសីហា', 'HOEUNG SENGSEYHA', 'SEYHA',
  'យ៉ា កន្និកា', 'YA Kanika', 'KANIKA',
  'ស គឹមសេង', 'កែវ សុខា', 'សាង យ៉ា', 'ផន្លី',
  '2027-02-20T16:00:00+07:00',
  'ថ្ងៃសៅរ៍ ទី២០ ខែកុម្ភៈ ឆ្នាំ២០២៧',
  'ត្រូវនឹងថ្ងៃសៅរ៍ ១៤កើត ខែមាឃ ឆ្នាំមមី អដ្ឋស័ក ព.ស.២៥៧០',
  'វេលាម៉ោង ៤:០០ ល្ងាច',
  'គេហដ្ឋានខាងស្រី',
  'ភូមិព្រែកហូរលិច១ សង្កាត់ព្រែកហូរ ក្រុងតាខ្មៅ ខេត្តកណ្តាល',
  11.4783, 104.9406,
  'សិរីសួស្តីអាពាហ៍ពិពាហ៍',
  E'មានកិត្តិយសសូមគោរពអញ្ជើញ ឯកឧត្តម អ្នកឧកញ៉ា លោកជំទាវ លោក លោកស្រី អ្នកនាង កញ្ញា និង ប្រិយមិត្តអញ្ជើញចូលរួមជាអធិបតី និងជាភ្ៀវកិត្តិយស ដើម្បីប្រសិទ្ធពរជ័យសិរីសួស្តី ជ័យមង្គលក្នុង ពិធីរៀបអាពាហ៍ពិពាហ៍ កូនប្រុស-ស្រី របស់យើងខ្ញុំ។\nពិសាភោជនាហារប្រព្រឹត្តនៅ ថ្ងៃសៅរ៍ ១៤កើត ខែមាឃ ឆ្នាំមមី អដ្ឋស័ក ព.ស.២៥៧០ ត្រូវនឹងថ្ងៃ ទី២០ ខែកុម្ភៈ ឆ្នាំ២០២៧ វេលាម៉ោង ៤:០០ ល្ងាច ស្ថិតនៅគេហដ្ឋានខាងស្រី ភូមិព្រែកហូរលិច១ សង្កាត់ព្រែកហូរ ក្រុងតាខ្មៅ ខេត្តកណ្តាល ដោយមេត្រីភាព។ សូមអរគុណ!',
  '[{"image_url":null,"caption_km":"ពីមិត្តភាព ដុះដាលជាស្នេហា","caption_en":"From friendship, love quietly grew."},
    {"image_url":null,"caption_km":"ដៃក្នុងដៃ ដើរទៅមុខជាមួយគ្នា","caption_en":"Hand in hand, every step forward."},
    {"image_url":null,"caption_km":"ថ្ងៃនេះ យើងសន្យាជារៀងរហូត","caption_en":"Today, we promise forever."}]'::jsonb,
  '[{"time_km":"៦:៣០ ព្រឹក","time_en":"06:30 AM","title_km":"ហែជំនូន","title_en":"Procession of Gifts","icon_type":"procession"},
    {"time_km":"៧:៣០ ព្រឹក","time_en":"07:30 AM","title_km":"ពិធីបំពាក់ចិញ្ចៀន","title_en":"Ring Ceremony","icon_type":"ring"},
    {"time_km":"៨:៣០ ព្រឹក","time_en":"08:30 AM","title_km":"ពិធីកាត់សក់បង្កក់សិរី","title_en":"Hair-Cutting Ceremony","icon_type":"haircut"},
    {"time_km":"១០:៣០ ព្រឹក","time_en":"10:30 AM","title_km":"ពិធីសំពះផ្ទឹម និងចងដៃ","title_en":"Blessing & Wrist-Tying","icon_type":"blessing"},
    {"time_km":"៤:០០ ល្ងាច","time_en":"04:00 PM","title_km":"ពិសាភោជនាហារពេលល្ងាច","title_en":"Evening Banquet","icon_type":"feast"}]'::jsonb,
  '{"paper":"#efe6d2","deep":"#3b3326","foil_start":"#a38b5b","foil_mid":"#d8c49a","foil_end":"#f7efdc","cream":"#fffaf0","accent":"#7c8b6a"}'::jsonb
from auth.users u
where u.email = 'hoeungsengseyha168@gmail.com'
on conflict (slug) do nothing;
