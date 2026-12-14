"use client";
import { useEffect, useMemo, useState } from "react";
import { createClient, hasSupabase } from "@/lib/supabase/client";
import { tokenApi, tokenWishApi } from "@/lib/guestApi";
import WishesPanel from "./Wishes";
import { M, type MLang } from "@/lib/mgrText";
import GuestsPanel from "./Guests";

interface Info { slug: string; groom_km: string; groom_en: string; groom_short: string; bride_km: string; bride_en: string; bride_short: string }

/** Private manager page for a couple: opened with a secret token, no login. */
export default function Manager({ token }: { token: string }) {
  const sb = useMemo(() => (hasSupabase() ? createClient() : null), []);
  const api = useMemo(() => (sb ? tokenApi(sb, token) : null), [sb, token]);
  const wishApi = useMemo(() => (sb ? tokenWishApi(sb, token) : null), [sb, token]);
  const [lang, setLang] = useState<MLang>("km");
  const [info, setInfo] = useState<Info | null>(null);
  const [state, setState] = useState<"loading" | "ok" | "bad">("loading");
  const t = M[lang];

  useEffect(() => { setLang(new URLSearchParams(location.search).get("lang") === "en" ? "en" : "km"); }, []);
  useEffect(() => {
    if (!sb) return setState("bad");
    sb.rpc("m_get", { p_token: token }).then(({ data }) => { if (data) { setInfo(data as Info); setState("ok"); } else setState("bad"); });
  }, [sb, token]);

  return (
    <main className="adm">
      <div className="mx-auto max-w-[1100px] px-4 pb-16">
        <header className="flex items-center justify-between py-5">
          <div className="brand"><i />Wedding<b>Studio</b></div>
          <button className="btn ghost" onClick={() => setLang(lang === "km" ? "en" : "km")}>{lang === "km" ? "EN" : "ខ្មែរ"}</button>
        </header>
        {state === "loading" && <p className="muted">{t.loading}</p>}
        {state === "bad" && <div className="card">{t.invalid}</div>}
        {state === "ok" && info && api && (
          <>
            <div className={lang === "km" ? "km" : ""}>
              <h1 className="title">{info.groom_short || info.groom_en} &amp; {info.bride_short || info.bride_en} — {t.yourInv}</h1>
              <p className="muted" style={{ fontSize: 15 }}>{t.sub}</p>
              <div className="notice">🔒 {t.private}</div>
              <a className="btn ghost" href={`/i/${info.slug}`} target="_blank" rel="noreferrer">{t.view}</a>
            </div>
            <div style={{ marginTop: 20 }}>
              <GuestsPanel api={api} slug={info.slug} couple={`${info.groom_short || info.groom_en} & ${info.bride_short || info.bride_en}`} lang={lang} />
              {wishApi && <WishesPanel api={wishApi} lang={lang} />}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
