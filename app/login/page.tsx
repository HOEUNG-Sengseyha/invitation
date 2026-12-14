"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient, hasSupabase } from "@/lib/supabase/client";

// Sign-up is closed unless you set NEXT_PUBLIC_ALLOW_SIGNUP=true (also switch it in Supabase → Authentication → Sign In / Providers).
const ALLOW_SIGNUP = process.env.NEXT_PUBLIC_ALLOW_SIGNUP === "true";

export default function Login() {
  const r = useRouter();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (hasSupabase()) createClient().auth.getUser().then(({ data }) => data.user && r.replace("/admin")); }, [r]);

  if (!hasSupabase())
    return <main className="adm p-6"><div className="card">Supabase isn’t configured. Copy <code>.env.local.example</code> to <code>.env.local</code> and fill in your keys.</div></main>;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setErr(""); setInfo("");
    const sb = createClient();
    if (mode === "in") {
      const { error } = await sb.auth.signInWithPassword({ email, password: pw });
      if (error) setErr(error.message); else { r.push("/admin"); r.refresh(); }
    } else if (mode === "up") {
      const { data, error } = await sb.auth.signUp({ email, password: pw, options: { emailRedirectTo: `${location.origin}/admin` } });
      if (error) setErr(error.message);
      else if (data.session) { r.push("/admin"); r.refresh(); }
      else setInfo("Check your email to confirm your account, then sign in.");
    }
    setBusy(false);
  };

  return (
    <main className="adm flex items-center justify-center p-5">
      <form onSubmit={submit} className="card w-full" style={{ maxWidth: 400 }}>
        <div className="brand" style={{ marginBottom: 14 }}><i />Wedding<b>Studio</b></div>
        <h1 className="title" style={{ fontSize: 26 }}>{mode === "in" ? "Sign in" : "Create account"}</h1>
        <label>Email</label><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        <><label>Password</label><input type="password" required minLength={6} value={pw} onChange={(e) => setPw(e.target.value)} autoComplete={mode === "in" ? "current-password" : "new-password"} /></>
        {err && <div className="notice" style={{ background: "#fdecec", borderColor: "#f3c2c2", color: "#8a1f1f" }}>{err}</div>}
        {info && <div className="notice" style={{ background: "#e7f5e8", borderColor: "#bfe3c2", color: "#1f6b2c" }}>{info}</div>}
        <button className="btn mt-4 w-full" disabled={busy}>{busy ? "…" : mode === "in" ? "Sign in" : "Create account"}</button>
        <div className="muted mt-4 flex flex-wrap justify-between gap-2" style={{ fontSize: 13 }}>
          {mode !== "in" && <button type="button" className="lnk" onClick={() => { setMode("in"); setErr(""); setInfo(""); }}>← Sign in</button>}
          {mode === "in" && ALLOW_SIGNUP && <button type="button" className="lnk" onClick={() => { setMode("up"); setErr(""); setInfo(""); }}>Create account</button>}
        </div>
      </form>
    </main>
  );
}
