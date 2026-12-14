"use client";
import { useCallback, useEffect, useState } from "react";
import type { Wish, WishApi } from "@/lib/guestApi";
import { M, type MLang } from "@/lib/mgrText";

export default function WishesPanel({ api, lang = "en" }: { api: WishApi; lang?: MLang }) {
  const t = M[lang];
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [err, setErr] = useState("");
  const load = useCallback(async () => {
    const r = await api.list();
    if (r.error) setErr(r.error.includes("wishes") ? "Run supabase/migrations/005_wishes.sql in the SQL Editor." : r.error); else setWishes(r.wishes);
  }, [api]);
  useEffect(() => { load(); }, [load]);

  return (
    <section className={`card ${lang === "km" ? "km" : ""}`} style={{ marginTop: 16 }}>
      <h2>{t.wishes} ({wishes.length})</h2>
      <p className="muted">{t.wishesHelp}</p>
      {err && <div className="notice" style={{ background: "#fdecec", borderColor: "#f3c2c2", color: "#8a1f1f" }}>{err}</div>}
      {!wishes.length && !err && <p className="muted" style={{ textAlign: "center", padding: 20 }}>{t.noWishes}</p>}
      {wishes.map((w) => (
        <div key={w.id} className="row" style={{ opacity: w.hidden ? 0.6 : 1 }}>
          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <b>{w.author}</b>
            {w.hidden && <span style={{ fontSize: 12, padding: "2px 10px", borderRadius: 99, background: "#f1e8dc" }}>{t.hiddenB}</span>}
            <span className="muted">{new Date(w.created_at).toLocaleDateString()}</span>
          </div>
          <div style={{ whiteSpace: "pre-wrap" }}>{w.message}</div>
          <div className="flex gap-2">
            <button className="btn ghost" onClick={async () => { await api.setHidden(w.id, !w.hidden); load(); }}>{w.hidden ? t.show : t.hide}</button>
            <button className="btn danger" onClick={async () => { if (confirm(t.delWish)) { await api.remove(w.id); load(); } }}>{t.del}</button>
          </div>
        </div>
      ))}
    </section>
  );
}
