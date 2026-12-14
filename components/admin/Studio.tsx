"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { DEFAULT_WEDDING, normalizeWedding } from "@/lib/defaults";
import { PALETTE_KEYS, THEMES } from "@/lib/themes";
import { removeMedia } from "@/lib/media";
import type { IconType, Palette, Wedding } from "@/lib/types";
import { DropZone, Hex, ImageField, Text } from "./Fields";

const ICON_TYPES: IconType[] = ["procession", "ring", "haircut", "blessing", "feast"];

/* ISO ⇄ <input type=datetime-local> in Cambodia time (UTC+7, no DST) */
const toLocal = (iso: string) => {
  const p: Record<string, string> = {};
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Phnom_Penh", hour12: false, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(new Date(iso)).forEach((x) => (p[x.type] = x.value));
  return `${p.year}-${p.month}-${p.day}T${p.hour === "24" ? "00" : p.hour}:${p.minute}`;
};
const fromLocal = (v: string) => (v ? new Date(`${v}:00+07:00`).toISOString() : "");
const move = <T,>(a: T[], i: number, d: number) => { const b = [...a], j = i + d; if (j < 0 || j >= b.length) return a; [b[i], b[j]] = [b[j], b[i]]; return b; };

export default function Studio() {
  const router = useRouter();
  const sb = useMemo<SupabaseClient>(() => createClient(), []);
  const [w, setW] = useState<Wedding | null>(null);
  const [saved, setSaved] = useState<Wedding | null>(null);
  const [status, setStatus] = useState("Loading…");
  const [guest, setGuest] = useState("");
  const [copied, setCopied] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  const [frameKey, setFrameKey] = useState(0);

  // load (or create) the signed-in user's wedding
  useEffect(() => {
    (async () => {
      const { data: u } = await sb.auth.getUser();
      if (!u.user) return router.replace("/login");
      const { data, error } = await sb.from("weddings").select("*").eq("user_id", u.user.id).limit(1).maybeSingle();
      if (error) return setStatus("Error: " + error.message + " — did you run the SQL migration?");
      let row = data;
      if (!row) {
        const base: any = { ...DEFAULT_WEDDING, user_id: u.user.id };
        delete base.id;
        let ins = await sb.from("weddings").insert(base).select().single();
        if (ins.error?.code === "23505") ins = await sb.from("weddings").insert({ ...base, slug: `${base.slug}-${Math.random().toString(36).slice(2, 6)}` }).select().single();
        if (ins.error) return setStatus("Error: " + ins.error.message);
        row = ins.data;
      }
      const n = normalizeWedding(row);
      setW(n); setSaved(n); setStatus("");
    })();
  }, [sb, router]);

  const set = useCallback(<K extends keyof Wedding>(k: K, v: Wedding[K]) => setW((p) => (p ? { ...p, [k]: v } : p)), []);
  const dirty = JSON.stringify(w) !== JSON.stringify(saved);

  // live preview: push draft into the iframe
  const push = useCallback(() => { if (w) frame.current?.contentWindow?.postMessage({ type: "wedding-draft", data: w }, location.origin); }, [w]);
  useEffect(() => { const id = setTimeout(push, 250); return () => clearTimeout(id); }, [push]);
  useEffect(() => {
    const on = (e: MessageEvent) => e.data?.type === "preview-ready" && push();
    window.addEventListener("message", on);
    return () => window.removeEventListener("message", on);
  }, [push]);

  if (!w) return <main className="adm p-6"><div className="card">{status}</div></main>;
  const id = w.id!;

  const save = async () => {
    setStatus("Saving…");
    const { id: _i, user_id: _u, updated_at: _t, ...rest } = w as any;
    const { data, error } = await sb.from("weddings").update(rest).eq("id", id).select().single();
    if (error) return setStatus(error.code === "23505" ? "That slug is already taken." : "Error: " + error.message);
    const n = normalizeWedding(data); setW(n); setSaved(n); setStatus("Saved ✓");
    if (n.slug !== saved?.slug) setFrameKey((k) => k + 1);
    setTimeout(() => setStatus(""), 2500);
  };
  const origin = typeof location !== "undefined" ? location.origin : "";
  const guestLink = `${origin}/${w.slug}${guest.trim() ? `?to=${encodeURIComponent(guest.trim())}` : ""}`;
  const copy = async () => { await navigator.clipboard.writeText(guestLink); setCopied(true); setTimeout(() => setCopied(false), 1500); };
  const pal = w.palette_json;
  const setPal = (p: Palette) => set("palette_json", p);
  const up = { sb, weddingId: id } as const;

  const Card = ({ title, children }: { title: string; children: React.ReactNode }) => <section className="card"><h2>{title}</h2>{children}</section>;

  return (
    <div className="adm">
      <header style={{ position: "sticky", top: 0, zIndex: 20, background: "#2a241a", color: "#fff", padding: "10px 14px", display: "flex", gap: 10, alignItems: "center" }}>
        <b style={{ flex: 1 }}>Wedding Studio</b>
        <span style={{ fontSize: 12, opacity: 0.85 }}>{status || (dirty ? "Unsaved changes" : "")}</span>
        <button className="btn lg:hidden" style={{ padding: ".4em 1em" }} onClick={() => setPreviewOpen((o) => !o)}>{previewOpen ? "Edit" : "Preview"}</button>
        <a className="btn ghost" style={{ color: "#fff" }} href={`/${w.slug}`} target="_blank">Open</a>
        <button className="btn" onClick={save} disabled={!dirty}>Save</button>
        <button className="btn ghost" style={{ color: "#fff" }} onClick={async () => { await sb.auth.signOut(); router.replace("/login"); }}>Sign out</button>
      </header>

      <div className="mx-auto grid max-w-[1400px] gap-4 p-3 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div className={previewOpen ? "hidden lg:block" : ""}>
          <Card title="Guest link generator">
            <Text label="Guest name (e.g. ឯកឧត្តម ឧកញ៉ា …)" value={guest} onChange={setGuest} />
            <div style={{ fontSize: 12, wordBreak: "break-all", margin: "8px 0", color: "#6b5f48" }}>{guestLink}</div>
            <button className="btn" onClick={copy}>{copied ? "Copied ✓" : "Copy Personalized Link"}</button>
          </Card>

          <Card title="Couple">
            <Text label="Link slug (domain.com/…)" value={w.slug} onChange={(v) => set("slug", v.toLowerCase().replace(/[^a-z0-9-]/g, "-"))} />
            <div className="grid2">
              <Text label="Groom (Khmer)" value={w.groom_name_km} onChange={(v) => set("groom_name_km", v)} />
              <Text label="Groom (English)" value={w.groom_name_en} onChange={(v) => set("groom_name_en", v)} />
              <Text label="Groom logo short" value={w.groom_short_en} onChange={(v) => set("groom_short_en", v.toUpperCase())} />
              <span />
              <Text label="Bride (Khmer)" value={w.bride_name_km} onChange={(v) => set("bride_name_km", v)} />
              <Text label="Bride (English)" value={w.bride_name_en} onChange={(v) => set("bride_name_en", v)} />
              <Text label="Bride logo short" value={w.bride_short_en} onChange={(v) => set("bride_short_en", v.toUpperCase())} />
              <span />
              <Text label="Groom's father" value={w.groom_father_km} onChange={(v) => set("groom_father_km", v)} />
              <Text label="Groom's mother" value={w.groom_mother_km} onChange={(v) => set("groom_mother_km", v)} />
              <Text label="Bride's father" value={w.bride_father_km} onChange={(v) => set("bride_father_km", v)} />
              <Text label="Bride's mother" value={w.bride_mother_km} onChange={(v) => set("bride_mother_km", v)} />
            </div>
          </Card>

          <Card title="Ceremony">
            <div className="grid2">
              <div><label>Date & time (Cambodia, UTC+7)</label><input type="datetime-local" value={toLocal(w.wedding_date_iso)} onChange={(e) => set("wedding_date_iso", fromLocal(e.target.value) || w.wedding_date_iso)} /></div>
              <Text label="Ceremony time (Khmer)" value={w.ceremony_time_km} onChange={(v) => set("ceremony_time_km", v)} />
            </div>
            <Text label="Date display (Khmer)" value={w.date_display_km} onChange={(v) => set("date_display_km", v)} />
            <Text label="Lunar date (Khmer)" value={w.lunar_date_km} onChange={(v) => set("lunar_date_km", v)} />
            <Text label="Venue name" value={w.venue_name_km} onChange={(v) => set("venue_name_km", v)} />
            <Text label="Venue address" value={w.venue_address_km} onChange={(v) => set("venue_address_km", v)} />
            <div className="grid2">
              <Text label="Latitude" type="number" value={w.google_maps_lat} onChange={(v) => set("google_maps_lat", v === "" ? null : +v)} />
              <Text label="Longitude" type="number" value={w.google_maps_lng} onChange={(v) => set("google_maps_lng", v === "" ? null : +v)} />
            </div>
            <Text label="Google Maps share URL (optional)" value={w.google_maps_url} onChange={(v) => set("google_maps_url", v || null)} />
          </Card>

          <Card title="Invitation text">
            <Text label="Title" value={w.invitation_title_km} onChange={(v) => set("invitation_title_km", v)} />
            <Text label="Body (new line = new paragraph)" area value={w.invitation_body_km} onChange={(v) => set("invitation_body_km", v)} />
          </Card>

          <Card title="Ceremony programme">
            {w.schedule_json.map((s, i) => {
              const upd = (patch: Partial<typeof s>) => set("schedule_json", w.schedule_json.map((x, k) => (k === i ? { ...x, ...patch } : x)));
              return (
                <div key={i} style={{ borderTop: i ? "1px solid #eee" : 0, paddingTop: i ? 10 : 0, marginTop: i ? 10 : 0 }}>
                  <div className="grid2">
                    <Text label="Title (Khmer)" value={s.title_km} onChange={(v) => upd({ title_km: v })} />
                    <Text label="Title (English)" value={s.title_en} onChange={(v) => upd({ title_en: v })} />
                    <Text label="Time (Khmer)" value={s.time_km} onChange={(v) => upd({ time_km: v })} />
                    <Text label="Time (English)" value={s.time_en} onChange={(v) => upd({ time_en: v })} />
                  </div>
                  <label>Icon</label>
                  <select value={s.icon_type} onChange={(e) => upd({ icon_type: e.target.value as IconType })}>{ICON_TYPES.map((t) => <option key={t}>{t}</option>)}</select>
                  <div className="mt-2 flex gap-2">
                    <button className="btn ghost" onClick={() => set("schedule_json", move(w.schedule_json, i, -1))}>↑</button>
                    <button className="btn ghost" onClick={() => set("schedule_json", move(w.schedule_json, i, 1))}>↓</button>
                    <button className="btn danger" onClick={() => set("schedule_json", w.schedule_json.filter((_, k) => k !== i))}>Delete</button>
                  </div>
                </div>
              );
            })}
            <button className="btn mt-3" onClick={() => set("schedule_json", [...w.schedule_json, { time_km: "", time_en: "", title_km: "", title_en: "", icon_type: "blessing" }])}>+ Add item</button>
          </Card>

          <Card title="Theme">
            <div className="flex flex-wrap gap-2">
              {THEMES.map((t) => (
                <button key={t.id} className="btn ghost" onClick={() => setPal(t.palette)} style={{ display: "flex", gap: 6, alignItems: "center" }}>
                  {[t.palette.paper, t.palette.foil_mid, t.palette.deep].map((c) => <i key={c} style={{ width: 14, height: 14, borderRadius: 7, background: c, border: "1px solid #0003" }} />)}
                  {t.name}
                </button>
              ))}
            </div>
            <div className="grid2" style={{ marginTop: 6 }}>
              {PALETTE_KEYS.map((k) => (
                <div key={k}>
                  <label>{k}</label>
                  <div className="flex gap-2">
                    <input type="color" value={pal[k]} onChange={(e) => setPal({ ...pal, [k]: e.target.value })} style={{ width: 44, height: 38, padding: 0, border: 0, background: "none" }} />
                    <Hex value={pal[k]} onChange={(v) => setPal({ ...pal, [k]: v })} />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card title="Key photos">
            <div className="grid2">
              <ImageField {...up} label="Envelope background" url={w.envelope_bg_url} onChange={(u) => set("envelope_bg_url", u)} />
              <ImageField {...up} label="Cover hero photo (also link preview, 1200×630 works best)" url={w.cover_photo_url} onChange={(u) => set("cover_photo_url", u)} />
              <ImageField {...up} label="Arched invitation photo" aspect="3/4" url={w.arch_photo_url} onChange={(u) => set("arch_photo_url", u)} />
              <ImageField {...up} label="Couple portrait" url={w.couple_photo_url} onChange={(u) => set("couple_photo_url", u)} />
              <ImageField {...up} label="Candlelight photo" url={w.candlelight_photo_url} onChange={(u) => set("candlelight_photo_url", u)} />
            </div>
          </Card>

          <Card title="Pre-wedding gallery">
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {w.gallery_urls.map((u, i) => (
                <div key={u} style={{ position: "relative" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={u} alt="" style={{ width: "100%", aspectRatio: "1", objectFit: "cover", borderRadius: 6 }} />
                  <div style={{ position: "absolute", inset: "auto 0 0 0", display: "flex", justifyContent: "space-between", padding: 3, background: "#000a", borderRadius: "0 0 6px 6px" }}>
                    {[["←", () => set("gallery_urls", move(w.gallery_urls, i, -1))], ["✕", () => { removeMedia(sb, u); set("gallery_urls", w.gallery_urls.filter((_, k) => k !== i)); }], ["→", () => set("gallery_urls", move(w.gallery_urls, i, 1))]].map(([l, f]: any) => (
                      <button key={l} onClick={f} style={{ color: "#fff", background: "none", border: 0, fontSize: 15, padding: "0 6px", cursor: "pointer" }}>{l}</button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-3"><DropZone {...up} folder="gallery" multiple label="Drop or tap to add photos (multiple)" onUploaded={(u) => setW((p) => (p ? { ...p, gallery_urls: [...p.gallery_urls, u] } : p))} /></div>
          </Card>

          <Card title="Love story">
            {w.love_story_json.map((s, i) => {
              const upd = (patch: Partial<typeof s>) => set("love_story_json", w.love_story_json.map((x, k) => (k === i ? { ...x, ...patch } : x)));
              return (
                <div key={i} style={{ borderTop: i ? "1px solid #eee" : 0, paddingTop: i ? 12 : 0, marginTop: i ? 12 : 0 }}>
                  <ImageField {...up} label={`Chapter ${i + 1} photo`} aspect="4/5" url={s.image_url} onChange={(u) => upd({ image_url: u })} />
                  <Text label="Caption (Khmer)" value={s.caption_km} onChange={(v) => upd({ caption_km: v })} />
                  <Text label="Caption (English)" value={s.caption_en} onChange={(v) => upd({ caption_en: v })} />
                  <div className="mt-2 flex gap-2">
                    <button className="btn ghost" onClick={() => set("love_story_json", move(w.love_story_json, i, -1))}>↑</button>
                    <button className="btn ghost" onClick={() => set("love_story_json", move(w.love_story_json, i, 1))}>↓</button>
                    <button className="btn danger" onClick={() => { removeMedia(sb, s.image_url); set("love_story_json", w.love_story_json.filter((_, k) => k !== i)); }}>Delete</button>
                  </div>
                </div>
              );
            })}
            <button className="btn mt-3" onClick={() => set("love_story_json", [...w.love_story_json, { image_url: null, caption_km: "", caption_en: "" }])}>+ Add chapter</button>
          </Card>

          <Card title="Gift QR codes">
            <div className="grid2">
              <ImageField {...up} folder="qr" aspect="3/4" label="ABA KHQR" url={w.khqr_aba_url} onChange={(u) => set("khqr_aba_url", u)} />
              <ImageField {...up} folder="qr" aspect="3/4" label="ACLEDA KHQR" url={w.khqr_acleda_url} onChange={(u) => set("khqr_acleda_url", u)} />
            </div>
          </Card>

          <Card title="Background music">
            {w.music_url && <audio controls src={w.music_url} style={{ width: "100%", marginBottom: 8 }} />}
            <DropZone {...up} folder="audio" accept="audio/mpeg,audio/*" label="Upload .mp3" onUploaded={(u) => { removeMedia(sb, w.music_url); set("music_url", u); }} />
            <Text label="…or paste an audio URL" value={w.music_url} onChange={(v) => set("music_url", v || null)} />
          </Card>
        </div>

        <aside className={`${previewOpen ? "" : "hidden"} lg:block`}>
          <div style={{ position: "sticky", top: 62 }}>
            <div className="card" style={{ padding: 8 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, padding: "0 4px 6px" }}>
                <b>Live preview</b><button className="btn ghost" style={{ padding: ".2em .8em" }} onClick={() => setFrameKey((k) => k + 1)}>Reload</button>
              </div>
              <iframe key={frameKey} ref={frame} title="preview" src="/admin/preview" onLoad={push} style={{ width: "100%", height: "calc(100svh - 150px)", minHeight: 520, border: "1px solid #ddd", borderRadius: 14, background: "#000" }} />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
