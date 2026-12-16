"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Guest, GuestApi } from "@/lib/guestApi";
import { M, type MLang } from "@/lib/mgrText";

const DEFAULT_MSG = "សូមគោរពអញ្ជើញ {name}\nចូលរួមជាភ្ញៀវកិត្តិយស ក្នុងពិធីអាពាហ៍ពិពាហ៍របស់ {couple} 🙏\n\nសូមចុចតំណខាងក្រោម ដើម្បីមើលសំបុត្រអញ្ជើញ៖\n{link}";

export default function GuestsPanel({ api, slug, couple, lang = "en", onChange }: { api: GuestApi; slug: string; couple: string; lang?: MLang; onChange?: (g: Guest[]) => void }) {
  const t = M[lang];
  const [guests, setGuests] = useState<Guest[]>([]);
  const [names, setNames] = useState("");
  const [msg, setMsg] = useState(DEFAULT_MSG);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("all");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false); // blocks double-clicks before state updates

  useEffect(() => { const m = localStorage.getItem("guest-msg"); if (m) setMsg(m); }, []);
  useEffect(() => { localStorage.setItem("guest-msg", msg); }, [msg]);

  const load = useCallback(async () => {
    const r = await api.list();
    if (r.error) setNote(r.error.includes("guests") ? "Run supabase/migrations/002_guests.sql, 003_rsvp.sql and 004_dashboard.sql in the SQL Editor." : r.error);
    else { const seen = new Set<string>(); const uniq = r.guests.filter((g) => !seen.has(g.id) && seen.add(g.id)); setGuests(uniq); onChange?.(uniq); }
  }, [api, onChange]);
  useEffect(() => { load(); }, [load]);

  const link = (g: Guest) => `${location.origin}/i/${slug}?to=${g.code}`;
  const text = (g: Guest) => msg.replaceAll("{name}", g.name).replaceAll("{couple}", couple).replaceAll("{link}", link(g));
  const flash = (s: string) => { setNote(s); setTimeout(() => setNote(""), 1800); };
  const copy = async (s: string, label: string) => { await navigator.clipboard.writeText(s); flash(label); };

  const create = async () => {
    if (submitting.current) return;
    // de-duplicate within the batch and against guests that already exist (case/space-insensitive)
    const key = (n: string) => n.replace(/\s+/g, " ").trim().toLowerCase();
    const have = new Set(guests.map((g) => key(g.name)));
    const list: string[] = [];
    for (const raw of names.split("\n")) { const n = raw.replace(/\s+/g, " ").trim(); if (n && !have.has(key(n))) { have.add(key(n)); list.push(n); } }
    if (!list.length) { setNames(""); return flash(t.created + " 0"); }
    submitting.current = true; setBusy(true);
    try {
      const err = await api.add(list);
      if (err) return setNote(err);
      setNames(""); flash(`${t.created} ${list.length}`); await load();
    } finally { submitting.current = false; setBusy(false); }
  };
  const rename = async (g: Guest) => { const n = prompt(t.namePrompt, g.name)?.trim(); if (n && n !== g.name) { await api.rename(g.id, n); load(); } };
  const del = async (g: Guest) => { if (confirm(`${t.confirmDel} ${g.name}?`)) { await api.remove(g.id); load(); } };
  const share = async (g: Guest) => { if (navigator.share) { try { await navigator.share({ text: text(g) }); } catch { /* cancelled */ } } else copy(text(g), t.msgCopied); };
  const mobile = typeof navigator !== "undefined" && /Android|iPhone|iPad/i.test(navigator.userAgent);
  const download = () => {
    const csv = "name,link,opened,rsvp,people\n" + guests.map((g) => `"${g.name.replace(/"/g, '""')}",${link(g)},${g.opened_at ? "yes" : "no"},${g.rsvp ?? ""},${g.rsvp === "coming" ? g.party_size : ""}`).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
    a.download = "guests.csv"; a.click();
  };

  const opened = guests.filter((g) => g.opened_at).length;
  const coming = guests.filter((g) => g.rsvp === "coming");
  const people = coming.reduce((n, g) => n + g.party_size, 0);
  const declined = guests.filter((g) => g.rsvp === "declined").length;
  const noReply = guests.filter((g) => !g.rsvp).length;
  const shown = useMemo(() => guests.filter((g) => g.name.toLowerCase().includes(q.toLowerCase()) &&
    (filter === "all" || (filter === "opened" ? !!g.opened_at : filter === "not" ? !g.opened_at : filter === "noreply" ? !g.rsvp : g.rsvp === filter))), [guests, q, filter]);
  const stats: [number, string, string?][] = [[guests.length, t.guests], [opened, t.opened], [coming.length, t.coming, `(${people} ${t.people})`], [declined, t.cantCome], [noReply, t.noReply]];
  const badge = (bg: string): React.CSSProperties => ({ fontSize: 12, padding: "2px 10px", borderRadius: 99, background: bg });

  return (
    <div className={lang === "km" ? "km" : ""}>
      <div className="stats">
        {stats.map(([n, l, sub]) => (
          <div key={l} className="stat"><div className="num">{n}{sub && <small>{sub}</small>}</div><div className="lab">{l}</div></div>
        ))}
      </div>
      <div className="grid2" style={{ marginTop: 16, gap: 16 }}>
        <section className="card">
          <h2>{t.add}</h2>
          <p className="muted">{t.addHelp}</p>
          <textarea value={names} onChange={(e) => setNames(e.target.value)} placeholder={t.placeholder} style={{ minHeight: 150 }} />
          <button className="btn mt-3" onClick={create} disabled={busy}>{busy ? "…" : t.create}</button>
        </section>
        <section className="card">
          <h2>{t.msg}</h2>
          <p className="muted">{t.msgHelp}</p>
          <textarea value={msg} onChange={(e) => setMsg(e.target.value)} style={{ minHeight: 150 }} />
          <button className="btn ghost mt-3" onClick={() => setMsg(DEFAULT_MSG)}>{t.original}</button>
        </section>
      </div>

      <section className="card" style={{ marginTop: 16 }}>
        <div className="flex items-center gap-3">
          <h2 style={{ flex: 1, margin: 0 }}>{t.links} ({guests.length})</h2>
          <span style={{ fontSize: 13, color: "#2a7a3a" }}>{note}</span>
          <button className="btn ghost" onClick={download} disabled={!guests.length}>{t.download}</button>
        </div>
        <div className="grid2" style={{ marginTop: 12 }}>
          <input type="text" placeholder={t.search} value={q} onChange={(e) => setQ(e.target.value)} />
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="all">{t.all}</option><option value="opened">{t.opt_opened}</option><option value="not">{t.opt_not}</option>
            <option value="coming">{t.opt_coming}</option><option value="declined">{t.opt_declined}</option><option value="noreply">{t.opt_noreply}</option>
          </select>
        </div>
        {shown.map((g, i) => (
          <div key={g.id} className="row">
            <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
              <span className="muted" style={{ minWidth: 18 }}>{i + 1}</span><b style={{ fontSize: 16 }}>{g.name}</b>
              <span style={badge(g.rsvp === "coming" ? "#d4efd4" : g.rsvp === "declined" ? "#f8dada" : "#f1e8dc")}>{g.rsvp === "coming" ? `${t.comingB} · ${g.party_size}` : g.rsvp === "declined" ? t.declinedB : t.noReplyB}</span>
            </div>
            <div className="mono">
              <a href={link(g)} target="_blank" rel="noreferrer">{`${typeof location !== "undefined" ? location.origin : ""}/i/${slug}?to=${g.code}`}</a>
              <span className="muted" style={{ marginLeft: 8, fontFamily: "var(--f-body)" }}>{g.opened_at ? `${t.openedX}${g.open_count}` : t.notOpened}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button className="btn" onClick={() => copy(text(g), t.msgCopied)}>{t.copyMsg}</button>
              <button className="btn ghost" onClick={() => copy(link(g), t.linkCopied)}>{t.copyLink}</button>
              <a className="btn" style={{ background: "#4a9ad6", borderColor: "#4a9ad6" }} target="_blank" rel="noreferrer" href={`https://t.me/share/url?url=${encodeURIComponent(link(g))}&text=${encodeURIComponent(text(g).replace(link(g), "").trim())}`}>Telegram</a>
              <a className="btn" style={{ background: "#3b82f6", borderColor: "#3b82f6" }} target="_blank" rel="noreferrer" href={mobile ? `fb-messenger://share?link=${encodeURIComponent(link(g))}` : `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link(g))}`}>Messenger</a>
              <button className="btn ghost" onClick={() => share(g)}>{t.share}</button>
              <button className="btn ghost" onClick={() => rename(g)}>{t.edit}</button>
              <button className="btn danger" onClick={() => del(g)}>{t.del}</button>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
