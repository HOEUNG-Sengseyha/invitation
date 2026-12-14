"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

interface Totals { users: number; invitations: number; guests: number; opened: number; coming: number; people: number; declined: number; wishes: number }
interface U { id: string; email: string; created_at: string; last_sign_in_at: string | null; invitations: number }
interface W { id: string; slug: string; groom: string; bride: string; date: string; updated_at: string; owner_email: string | null; token: string | null; guests: number; opened: number; coming: number; declined: number; wishes: number }
interface Overview { totals: Totals; users: U[]; weddings: W[] }

const fmt = (s: string | null) => (s ? new Date(s).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }) : "—");

/** Platform owner report: every user and invitation, with totals. Only platform admins get data. */
export default function Platform() {
  const router = useRouter();
  const sb = useMemo(() => createClient(), []);
  const [d, setD] = useState<Overview | null>(null);
  const [err, setErr] = useState("");
  const [q, setQ] = useState("");

  const load = useCallback(async () => {
    const { data: u } = await sb.auth.getUser();
    if (!u.user) return router.replace("/login");
    const { data, error } = await sb.rpc("admin_overview");
    if (error) return setErr(error.message.includes("forbidden") ? "You are not a platform admin." : error.message.includes("admin_overview") ? "Run supabase/migrations/006_platform_admin.sql in the SQL Editor." : error.message);
    setD(data as Overview);
  }, [sb, router]);
  useEffect(() => { load(); }, [load]);

  const del = async (w: W) => {
    if (prompt(`Delete "${w.groom} & ${w.bride}" and ALL its guests and wishes?\nType the link name "${w.slug}" to confirm.`) !== w.slug) return;
    const { error } = await sb.rpc("admin_delete_wedding", { p_id: w.id });
    if (error) return setErr(error.message);
    load();
  };
  const csv = () => {
    if (!d) return;
    const rows = ["email,groom,bride,slug,wedding_date,guests,opened,coming_people,declined,wishes", ...d.weddings.map((w) => [w.owner_email, w.groom, w.bride, w.slug, w.date, w.guests, w.opened, w.coming, w.declined, w.wishes].map((x) => `"${String(x ?? "").replace(/"/g, '""')}"`).join(","))];
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["﻿" + rows.join("\n")], { type: "text/csv;charset=utf-8" }));
    a.download = "platform-report.csv"; a.click();
  };

  const t = d?.totals;
  const cards: [number | undefined, string][] = [[t?.users, "Users (couples)"], [t?.invitations, "Invitations"], [t?.guests, "Guests"], [t?.opened, "Opened link"], [t?.people, "People coming"], [t?.declined, "Can't come"], [t?.wishes, "Wishes"]];
  const ws = (d?.weddings ?? []).filter((w) => `${w.groom} ${w.bride} ${w.slug} ${w.owner_email}`.toLowerCase().includes(q.toLowerCase()));
  const origin = typeof location !== "undefined" ? location.origin : "";

  return (
    <main className="adm">
      <div className="mx-auto max-w-[1200px] px-4 pb-20">
        <header className="flex items-center justify-between py-5">
          <div className="brand"><i />Wedding<b>Studio</b></div>
          <a className="btn ghost" href="/admin">← My invitations</a>
        </header>
        <h1 className="title">Platform report</h1>
        <p className="muted" style={{ fontSize: 15 }}>Every couple (user) and invitation on this site.</p>
        {err && <div className="notice" style={{ background: "#fdecec", borderColor: "#f3c2c2", color: "#8a1f1f" }}>{err}</div>}

        {d && (
          <>
            <div className="stats" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", marginTop: 12 }}>
              {cards.map(([n, l]) => <div key={l} className="stat"><div className="num">{n ?? 0}</div><div className="lab">{l}</div></div>)}
            </div>

            <section className="card" style={{ marginTop: 18 }}>
              <div className="flex flex-wrap items-center gap-3">
                <h2 style={{ flex: 1, margin: 0 }}>Invitations ({ws.length})</h2>
                <input type="text" placeholder="Search couple, link or email" value={q} onChange={(e) => setQ(e.target.value)} style={{ maxWidth: 280 }} />
                <button className="btn ghost" onClick={csv}>Download CSV</button>
              </div>
              <div style={{ overflowX: "auto", marginTop: 12 }}>
                <table className="tbl">
                  <thead><tr><th>Couple</th><th>Owner</th><th>Date</th><th>Guests</th><th>Opened</th><th>Coming</th><th>Can&apos;t</th><th>Wishes</th><th /></tr></thead>
                  <tbody>
                    {ws.map((w) => (
                      <tr key={w.id}>
                        <td><b>{w.groom} &amp; {w.bride}</b><div className="muted"><a href={`/i/${w.slug}`} target="_blank" rel="noreferrer">/i/{w.slug}</a></div></td>
                        <td>{w.owner_email ?? "—"}</td><td>{fmt(w.date)}</td>
                        <td>{w.guests}</td><td>{w.opened}</td><td>{w.coming}</td><td>{w.declined}</td><td>{w.wishes}</td>
                        <td style={{ whiteSpace: "nowrap" }}>
                          {w.token && <a className="btn ghost" style={{ padding: ".4em .9em" }} href={`${origin}/m/${w.token}`} target="_blank" rel="noreferrer">Guest page</a>}{" "}
                          <button className="btn danger" style={{ padding: ".4em .9em" }} onClick={() => del(w)}>Delete</button>
                        </td>
                      </tr>
                    ))}
                    {!ws.length && <tr><td colSpan={9} className="muted" style={{ textAlign: "center", padding: 20 }}>No invitations</td></tr>}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="card">
              <h2>Users ({d.users.length})</h2>
              <div style={{ overflowX: "auto" }}>
                <table className="tbl">
                  <thead><tr><th>Email</th><th>Joined</th><th>Last sign-in</th><th>Invitations</th></tr></thead>
                  <tbody>{d.users.map((u) => <tr key={u.id}><td>{u.email}</td><td>{fmt(u.created_at)}</td><td>{fmt(u.last_sign_in_at)}</td><td>{u.invitations}</td></tr>)}</tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
