"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient, hasSupabase } from "@/lib/supabase/client";

export default function Login() {
  const r = useRouter();
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  if (!hasSupabase())
    return <main className="adm p-6"><div className="card">Supabase isn’t configured. Copy <code>.env.local.example</code> to <code>.env.local</code> and fill in your keys.</div></main>;
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setErr("");
    const { error } = await createClient().auth.signInWithPassword({ email, password: pw });
    setBusy(false);
    if (error) setErr(error.message); else { r.push("/admin"); r.refresh(); }
  };
  return (
    <main className="adm flex items-center justify-center p-5">
      <form onSubmit={submit} className="card w-full" style={{ maxWidth: 380 }}>
        <h2 style={{ fontSize: 20 }}>Wedding Studio</h2>
        <label>Email</label><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        <label>Password</label><input type="password" required value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" />
        {err && <p style={{ color: "#a33", fontSize: 13 }}>{err}</p>}
        <button className="btn mt-4 w-full" disabled={busy}>{busy ? "…" : "Sign in"}</button>
      </form>
    </main>
  );
}
