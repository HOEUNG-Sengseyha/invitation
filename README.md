# ធៀបការឌីជីថល — Khmer Wedding E-Invitation

Next.js 14 (App Router) · TypeScript · Tailwind · GSAP + Lenis · Supabase (DB + Storage + Auth)

## Structure
```
app/
  page.tsx                 "/"  → default wedding (NEXT_PUBLIC_DEFAULT_SLUG)
  [slug]/page.tsx          "/seyha-kanika?to=Guest"  (+ generateMetadata → og tags)
  invite/[slug]/page.tsx   "/invite/seyha-kanika?to=Guest"
  login/ · admin/          Supabase-Auth protected Wedding Studio (middleware.ts)
  admin/preview/           iframe target for the Studio's live preview
components/invitation/     Envelope (3D), Cover (WebGL shimmer on desktop), 12 sections, TopBar, Ornaments, Monogram
components/admin/          Studio, drop-zone uploaders
lib/                       types, defaults (seed), khmer (numerals/dates/i18n), themes, media (WebP compress+upload), gsap
supabase/migrations/001_init.sql   table, RLS, storage bucket + policies, seed
```

## 1 · Connect Supabase
1. Create a project at supabase.com.
2. **Authentication → Users → Add user** (email + password) — this is the couple's admin login.
3. **SQL Editor** → paste `supabase/migrations/001_init.sql`. Before running, replace `YOUR_EMAIL@example.com` in the seed block with that user's email (or delete the seed block — `/admin` creates the default wedding on first login).
4. **Settings → API**: copy the Project URL and `anon` key.
5. `cp .env.local.example .env.local` and fill the values.

## 2 · Run locally
```bash
npm install
npm run dev          # http://localhost:3000
```
- Without Supabase keys the site still renders the seed data (no admin).
- `/admin` → sign in → edit text, dates, palette, upload photos / QR / music → **Save**. The right-hand pane is a live preview (draft is pushed via `postMessage`; no save needed to see changes).
- Guest links: `/seyha-kanika?to=ឯកឧត្តម+សុខ+ដារ៉ា` (also `?guest=`). The Studio's generator builds and copies them.

## 3 · Deploy to Vercel
1. Push to GitHub → **Add New Project** on vercel.com → import.
2. Add env vars: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL` (your https domain — used for og:image & share links), `NEXT_PUBLIC_DEFAULT_SLUG`.
3. Deploy. Pages revalidate every 30 s, so edits in the Studio appear on the live link within a minute.
4. Telegram/Messenger cache link previews: after changing the cover photo, re-scrape with Facebook's Sharing Debugger / `@WebpageBot` in Telegram.

## Notes
- Image uploads are converted to WebP (≤2000 px) in the browser; QR codes stay lossless PNG so they scan.
- Storage policy: anyone can read `wedding-media`; only the owner of a wedding may write/delete under `{wedding_id}/…`.
- Khmer rules implemented: HTML text over SVG only; `.foil` has `padding .35em/.25em`; line masks `.4em`; clip-path reveals use negative insets and are cleared on completion; `line-height ≥ 1.85`, `letter-spacing 0`; Khmer numerals in Khmer mode.
- Music autoplay starts on the envelope tap (browser gesture requirement). Add a `.mp3` in the Studio to enable the mute button.
- Browser-only features to verify on a real phone: gyroscope tilt (iOS asks permission on tap), pinch-zoom lightbox, music in Telegram/Messenger in-app browsers.
