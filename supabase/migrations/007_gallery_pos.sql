-- Per-photo focal point for the pre-wedding gallery: [{"x":50,"y":50}, ...] (percent, parallel to gallery_urls).
-- Love-story positions live inside love_story_json, so they need no column.
alter table public.weddings add column if not exists gallery_pos jsonb not null default '[]'::jsonb;
