"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { blankWedding, fromLocalInput } from "@/lib/blank";
import { normalizeWedding } from "@/lib/defaults";
import { dateWords } from "@/lib/khmer";
import type { Wedding } from "@/lib/types";

const RESERVED = new Set(["admin", "login", "m", "i", "invite", "api", "_next", "preview", "auth"]);
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);
const randToken = () => Array.from(crypto.getRandomValues(new Uint8Array(24)), (b) => b.toString(16).padStart(2, "0")).join("");

interface GRow { wedding_id: string; rsvp: string | null; party_size: number; opened_at: string | null }

export default function Dashboard() {
  const router = useRouter();
  const sb = useMemo(() => createClient(), []);
  const [email, setEmail] = useState("");
  const [list, setList] = useState<Wedding[] | null>(null);
  const [guests, setGuests] = useState<GRow[]>([]);
  const [tokens, setTokens] = useState<Record<string, string>>({});
  const [isAdmin, setIsAdmin] = useState(false);
  const [err, setErr] = useState("");
  const [note, setNote] = useState("");
  const [creating, setCreating] = useState(false);
  const [busy, setBusy] = useState(false);
  const [f, setF] = useState({ groomKm: "", groomEn: "", groomShort: "", brideKm: "", brideEn: "", brideShort: "", slug: "", slugTouched: false, date: "2027-02-20T16:00" });

  const load = useCallback(async () => {
    const { data: u } = await sb.auth.getUser();
    if (!u.user) return router.replace("/login");
    setEmail(u.user.email ?? "");
    const [w, g, s] = await Promise.all([
      sb.from("weddings").select("*").eq("user_id", u.user.id).order("updated_at", { ascending: false }),
      sb.from("guests").select("wedding_id, rsvp, party_size, opened_at"),
      sb.from("wedding_secrets").select("wedding_id, manage_token"),
    ]);
    if (w.error) return setErr(w.error.message + " — did you run the SQL migrations?");
    setList((w.data ?? []).map((r) => normalizeWedding(r)));
    setGuests((g.data as GRow[]) ?? []);
    setTokens(Object.fromEntries(((s.data as { wedding_id: string; manage_token: string }[]) ?? []).map((x) => [x.wedding_id, x.manage_token])));
  }, [sb, router]);
  useEffect(() => { load(); sb.rpc("is_platform_admin").then(({ data }) => setIsAdmin(data === true)); }, [load, sb]);

  const flash = (s: string) => { setNote(s); setTimeout(() => setNote(""), 2000); };
  const set = (k: string, v: string) => setF((p) => {
    const n = { ...p, [k]: v } as typeof p;
    if (k === "slug") n.slugTouched = true;
    if (!n.slugTouched && (k === "groomShort" || k === "brideShort")) n.slug = slugify(`${n.groomShort}-${n.brideShort}`);
    return n;
  });

  const create = async (e: React.FormEvent) => {
    e.preventDefault(); setErr("");
    const slug = slugify(f.slug);
    if (slug.length < 3) return setErr("Link name must be at least 3 letters/numbers.");
    if (RESERVED.has(slug)) return setErr(`"${slug}" is reserved — choose another link name.`);
    if (!f.groomShort || !f.brideShort) return setErr("Enter both short names (used in the logo).");
    const { data: u } = await sb.auth.getUser();
    if (!u.user) return router.replace("/login");
    setBusy(true);
    const row = blankWedding({ slug, groomKm: f.groomKm || f.groomEn, groomEn: f.groomEn || f.groomShort, groomShort: f.groomShort, brideKm: f.brideKm || f.brideEn, brideEn: f.brideEn || f.brideShort, brideShort: f.brideShort, dateIso: fromLocalInput(f.date) || "2027-02-20T16:00:00+07:00" });
    const { data, error } = await sb.from("weddings").insert({ ...row, user_id: u.user.id }).select("id").single();
    setBusy(false);
    if (error) return setErr(error.code === "23505" ? "That link name is already taken — try another." : error.message);
    router.push(`/admin/${data.id}`);
  };

  const remove = async (w: Wedding) => {
    if (prompt(`Delete this invitation and all its guests?\nType the link name "${w.slug}" to confirm.`) !== w.slug) return;
    const { error } = await sb.from("weddings").delete().eq("id", w.id!);
    if (error) return setErr(error.message);
    load();
  };
  const copy = async (s: string, label: string) => { await navigator.clipboard.writeText(s); flash(label); };
  const resetLink = async (w: Wedding) => {
    if (!confirm("Create a new private link? The old one stops working.")) return;
    const { error } = await sb.from("wedding_secrets").update({ manage_token: randToken() }).eq("wedding_id", w.id!);
    if (error) return setErr(error.message);
    load(); flash("New private link created");
  };
  const signOut = async () => { await sb.auth.signOut(); router.replace("/login"); router.refresh(); };
  const origin = typeof location !== "undefined" ? location.origin : "";

  return (
    <main className="adm">
      <div className="mx-auto max-w-[1100px] px-4 pb-20">
        <header className="flex items-center justify-between gap-3 py-5">
          <div className="brand"><i />Wedding<b>Studio</b></div>
          <div className="flex items-center gap-3">{isAdmin && <a className="btn ghost" href="/admin/platform">Platform report</a>}<span className="muted hidden sm:inline">{email}</span><button className="btn ghost" onClick={signOut}>Sign out</button></div>
        </header>

        <div className="flex flex-wrap items-end justify-between gap-3">
          <div><h1 className="title">My invitations</h1><p className="muted" style={{ fontSize: 15 }}>Create an invitation, design it, then give the couple their private guest page.</p></div>
          <button className="btn" onClick={() => setCreating((c) => !c)}>{creating ? "Close" : "+ Create invitation"}</button>
        </div>
        {(err || note) && <div className="notice" style={err ? { background: "#fdecec", borderColor: "#f3c2c2", color: "#8a1f1f" } : { background: "#e7f5e8", borderColor: "#bfe3c2", color: "#1f6b2c" }}>{err || note}</div>}

        {creating && (
          <form className="card" onSubmit={create} style={{ marginTop: 16 }}>
            <h2>New invitation</h2>
            <div className="grid2">
              <div><label>Groom (Khmer)</label><input type="text" value={f.groomKm} onChange={(e) => set("groomKm", e.target.value)} /></div>
              <div><label>Bride (Khmer)</label><input type="text" value={f.brideKm} onChange={(e) => set("brideKm", e.target.value)} /></div>
              <div><label>Groom (English)</label><input type="text" value={f.groomEn} onChange={(e) => set("groomEn", e.target.value)} /></div>
              <div><label>Bride (English)</label><input type="text" value={f.brideEn} onChange={(e) => set("brideEn", e.target.value)} /></div>
              <div><label>Groom logo short name *</label><input type="text" required maxLength={12} placeholder="SEYHA" value={f.groomShort} onChange={(e) => set("groomShort", e.target.value)} /></div>
              <div><label>Bride logo short name *</label><input type="text" required maxLength={12} placeholder="KANIKA" value={f.brideShort} onChange={(e) => set("brideShort", e.target.value)} /></div>
              <div><label>Wedding date & time</label><input type="datetime-local" value={f.date} onChange={(e) => set("date", e.target.value)} /></div>
              <div><label>Link name *</label><input type="text" required value={f.slug} onChange={(e) => set("slug", e.target.value)} placeholder="seyha-kanika" /><div className="muted" style={{ marginTop: 4 }}>{origin}/i/{slugify(f.slug) || "…"}</div></div>
            </div>
            <button className="btn mt-4" disabled={busy}>{busy ? "Creating…" : "Create & start designing"}</button>
          </form>
        )}

        <div style={{ marginTop: 20, display: "grid", gap: 16 }}>
          {list === null && !err && <p className="muted">Loading…</p>}
          {list?.length === 0 && <div className="card muted">No invitations yet. Click “Create invitation” to start.</div>}
          {list?.map((w) => {
            const gs = guests.filter((g) => g.wedding_id === w.id);
            const coming = gs.filter((g) => g.rsvp === "coming");
            const d = dateWords(w.wedding_date_iso, "en");
            const token = tokens[w.id!];
            return (
              <section key={w.id} className="card">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="title" style={{ fontSize: 24, margin: 0 }}>{w.groom_short_en} &amp; {w.bride_short_en}</div>
                    <div className="muted">{d.weekday}, {d.day} {d.month} {d.year} · <a href={`/i/${w.slug}`} target="_blank" rel="noreferrer">/i/{w.slug}</a></div>
                  </div>
                  <div className="stats mini">
                    {[[gs.length, "Guests"], [gs.filter((g) => g.opened_at).length, "Opened"], [coming.reduce((n, g) => n + g.party_size, 0), "Coming"], [gs.filter((g) => g.rsvp === "declined").length, "Can't come"]].map(([n, l]) => (
                      <div key={l as string} className="stat"><div className="num">{n}</div><div className="lab">{l}</div></div>
                    ))}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2" style={{ marginTop: 14 }}>
                  <a className="btn" href={`/admin/${w.id}`}>Design / edit</a>
                  <a className="btn ghost" href={`/i/${w.slug}`} target="_blank" rel="noreferrer">View ↗</a>
                  <button className="btn ghost" disabled={!token} onClick={() => copy(`${origin}/m/${token}`, "Private guest page link copied")}>Copy private guest-page link</button>
                  <a className="btn ghost" href={token ? `/m/${token}` : "#"} target="_blank" rel="noreferrer">Open guest page</a>
                  <button className="btn ghost" disabled={!token} onClick={() => resetLink(w)}>New private link</button>
                  <button className="btn danger" onClick={() => remove(w)}>Delete</button>
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </main>
  );
}
