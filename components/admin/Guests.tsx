"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";

interface Guest { id: string; name: string; code: string; opened_at: string | null; open_count: number; created_at: string; rsvp: "coming" | "declined" | null; party_size: number }

const DEFAULT_MSG = "សូមគោរពអញ្ជើញ {name}\nចូលរួមជាភ្ញៀវកិត្តិយស ក្នុងពិធីអាពាហ៍ពិពាហ៍របស់ {couple} 🙏\n\nសូមចុចតំណខាងក្រោម ដើម្បីមើលសំបុត្រអញ្ជើញ៖\n{link}";
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789"; // no look-alikes
const makeCode = () => Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => ALPHABET[b % ALPHABET.length]).join("");

export default function GuestsPanel({ sb, weddingId, slug, couple }: { sb: SupabaseClient; weddingId: string; slug: string; couple: string }) {
  const [guests, setGuests] = useState<Guest[]>([]);
  const [names, setNames] = useState("");
  const [msg, setMsg] = useState(DEFAULT_MSG);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("all");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => { const m = localStorage.getItem("guest-msg"); if (m) setMsg(m); }, []);
  useEffect(() => { localStorage.setItem("guest-msg", msg); }, [msg]);

  const load = useCallback(async () => {
    const { data, error } = await sb.from("guests").select("*").eq("wedding_id", weddingId).order("created_at");
    if (error) setNote(error.message.includes("guests") ? "Run supabase/migrations/002_guests.sql in the SQL Editor first." : error.message.includes("rsvp") ? "Run supabase/migrations/003_rsvp.sql in the SQL Editor." : error.message);
    else setGuests(data as Guest[]);
  }, [sb, weddingId]);
  useEffect(() => { load(); }, [load]);

  const link = (g: Guest) => `${location.origin}/i/${slug}?to=${g.code}`;
  const text = (g: Guest) => msg.replaceAll("{name}", g.name).replaceAll("{couple}", couple).replaceAll("{link}", link(g));
  const flash = (t: string) => { setNote(t); setTimeout(() => setNote(""), 1800); };
  const copy = async (t: string, label: string) => { await navigator.clipboard.writeText(t); flash(label); };

  const create = async () => {
    const list = Array.from(new Set(names.split("\n").map((n) => n.trim()).filter(Boolean)));
    if (!list.length) return;
    setBusy(true);
    for (let attempt = 0; attempt < 3; attempt++) {
      const rows = list.map((name) => ({ wedding_id: weddingId, name, code: makeCode() }));
      const { error } = await sb.from("guests").insert(rows);
      if (!error) { setNames(""); setBusy(false); flash(`Created ${rows.length} link(s)`); return load(); }
      if (error.code !== "23505") { setBusy(false); return setNote(error.message); }
    }
    setBusy(false); setNote("Could not create unique codes, try again.");
  };
  const rename = async (g: Guest) => {
    const n = prompt("Guest name", g.name)?.trim();
    if (n && n !== g.name) { await sb.from("guests").update({ name: n }).eq("id", g.id); load(); }
  };
  const del = async (g: Guest) => { if (confirm(`Delete ${g.name}?`)) { await sb.from("guests").delete().eq("id", g.id); load(); } };
  const share = async (g: Guest) => { if (navigator.share) { try { await navigator.share({ text: text(g) }); } catch {} } else copy(text(g), "Message copied"); };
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
  const shown = useMemo(() => guests.filter((g) => g.name.toLowerCase().includes(q.toLowerCase()) && (filter === "all" || (filter === "opened" ? !!g.opened_at : filter === "not" ? !g.opened_at : filter === "noreply" ? !g.rsvp : g.rsvp === filter))), [guests, q, filter]);

  return (
    <section className="card">
      <h2>Guest links</h2>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5" style={{ marginBottom: 12 }}>
        {[[guests.length, "Guests"], [opened, "Opened link"], [coming.length, `Coming (${people} people)`], [declined, "Can't come"], [noReply, "No reply"]].map(([n, l]) => (
          <div key={l as string} style={{ border: "1px solid #e6dcc3", borderRadius: 12, padding: "8px 12px" }}>
            <div style={{ fontSize: 22, fontWeight: 700 }}>{n}</div><div style={{ fontSize: 12, color: "#6b5f48" }}>{l}</div>
          </div>
        ))}
      </div>
      <div className="grid2">
        <div>
          <label>1. Add guests — one name per line</label>
          <textarea value={names} onChange={(e) => setNames(e.target.value)} placeholder={"សុខ ដារា\nចាន់ សុភា"} style={{ minHeight: 130 }} />
          <button className="btn mt-2" onClick={create} disabled={busy}>{busy ? "…" : "Create links"}</button>
        </div>
        <div>
          <label>2. Message — {"{name}"} {"{couple}"} {"{link}"}</label>
          <textarea value={msg} onChange={(e) => setMsg(e.target.value)} style={{ minHeight: 130 }} />
          <button className="btn ghost mt-2" onClick={() => setMsg(DEFAULT_MSG)}>Use the original message</button>
        </div>
      </div>

      <div className="flex items-center gap-2" style={{ marginTop: 16 }}>
        <b style={{ flex: 1, fontSize: 15 }}>3. Guest links ({guests.length})</b>
        <span style={{ fontSize: 12, color: "#2a7a3a" }}>{note}</span>
        <button className="btn ghost" onClick={download} disabled={!guests.length}>Download list</button>
      </div>
      <div className="grid2" style={{ marginTop: 6 }}>
        <input type="text" placeholder="Search a name" value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={filter} onChange={(e) => setFilter(e.target.value)}><option value="all">All</option><option value="opened">Opened</option><option value="not">Not opened</option><option value="coming">Coming</option><option value="declined">{"Can't come"}</option><option value="noreply">No reply</option></select>
      </div>
      {shown.map((g, i) => (
        <div key={g.id} style={{ border: "1px solid #e6dcc3", borderRadius: 12, padding: 12, marginTop: 10 }}>
          <div style={{ display: "flex", gap: 8, alignItems: "baseline", flexWrap: "wrap" }}>
            <span style={{ color: "#999", fontSize: 12 }}>{i + 1}</span><b>{g.name}</b>
            <span style={{ fontSize: 11, padding: "1px 8px", borderRadius: 99, background: g.opened_at ? "#dff3e2" : "#f1e8dc" }}>{g.opened_at ? `Opened ×${g.open_count}` : "Not opened yet"}</span>
            <span style={{ fontSize: 11, padding: "1px 8px", borderRadius: 99, background: g.rsvp === "coming" ? "#cfeccf" : g.rsvp === "declined" ? "#f7d7d7" : "#f1e8dc" }}>{g.rsvp === "coming" ? `Coming · ${g.party_size}` : g.rsvp === "declined" ? "Can't come" : "No reply"}</span>
          </div>
          <div style={{ fontFamily: "monospace", fontSize: 12, wordBreak: "break-all", margin: "6px 0" }}>{`${typeof location !== "undefined" ? location.origin : ""}/i/${slug}?to=${g.code}`}</div>
          <div className="flex flex-wrap gap-2">
            <button className="btn" onClick={() => copy(text(g), "Message copied")}>Copy message</button>
            <button className="btn ghost" onClick={() => copy(link(g), "Link copied")}>Copy link</button>
            <a className="btn" style={{ background: "#4a9ad6", color: "#fff", borderColor: "#4a9ad6" }} target="_blank" rel="noreferrer" href={`https://t.me/share/url?url=${encodeURIComponent(link(g))}&text=${encodeURIComponent(text(g).replace(link(g), "").trim())}`}>Telegram</a>
            <a className="btn" style={{ background: "#3b82f6", color: "#fff", borderColor: "#3b82f6" }} target="_blank" rel="noreferrer" href={mobile ? `fb-messenger://share?link=${encodeURIComponent(link(g))}` : `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link(g))}`}>Messenger</a>
            <button className="btn ghost" onClick={() => share(g)}>Share…</button>
            <button className="btn ghost" onClick={() => rename(g)}>Edit</button>
            <button className="btn danger" onClick={() => del(g)}>Delete</button>
          </div>
        </div>
      ))}
    </section>
  );
}
