"use client";
import { useEffect, useState } from "react";
import { createClient, hasSupabase } from "@/lib/supabase/client";
import { useInvite } from "./ctx";
import { SectionTitle } from "./bits";
import { Divider } from "./Ornaments";

interface PublicWish { author: string; message: string; created_at: string }

/** Wishes: visible wishes for everyone; the form only for guests with a personal link. */
export default function WishesSection() {
  const { w, t, code, guest, preview } = useInvite();
  const [list, setList] = useState<PublicWish[]>([]);
  const [text, setText] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done" | "limit" | "err">("idle");

  useEffect(() => {
    if (preview || !hasSupabase()) return;
    createClient().rpc("wishes_public", { p_slug: w.slug }).then(({ data }) => Array.isArray(data) && setList(data as PublicWish[]));
  }, [w.slug, preview]);

  if (!list.length && !code && !preview) return null;

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const m = text.trim();
    if (!m) return;
    setState("busy");
    if (preview) { setList((l) => [{ author: guest || "Guest", message: m, created_at: new Date().toISOString() }, ...l]); setText(""); return setState("done"); }
    const { data, error } = await createClient().rpc("wish_add", { p_code: code, p_message: m });
    if (error || data !== true) return setState("limit");
    setList((l) => [{ author: guest, message: m, created_at: new Date().toISOString() }, ...l]);
    setText(""); setState("done");
  };

  return (
    <section className="section paper" style={{ color: "var(--deep)" }}>
      <div className="section-inner" style={{ maxWidth: 520 }}>
        <SectionTitle light>{t.wishTitle}</SectionTitle>
        <Divider className="mx-auto mb-5" style={{ width: 160 }} />
        {(code || preview) && (
          <form onSubmit={send} data-r className="mb-6">
            <textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={500} placeholder={t.wishPlaceholder} rows={3} className="km f-body"
              style={{ width: "100%", padding: "12px 14px", borderRadius: 14, border: "1px solid var(--foil-start)", background: "var(--cream)", color: "var(--deep)", fontSize: 15, resize: "vertical" }} />
            <button className="btn mt-3 km" disabled={state === "busy" || !text.trim()}>{t.wishSend}</button>
            {state === "done" && <div className="km f-body mt-3" style={{ fontSize: 14 }}>{t.wishThanks}</div>}
            {state === "limit" && <div className="km f-body mt-3" style={{ fontSize: 14, color: "#a33" }}>{t.wishLimit}</div>}
          </form>
        )}
        <div className="flex flex-col gap-3 text-left" data-lenis-prevent style={{ maxHeight: 460, overflowY: "auto", paddingRight: 2 }}>
          {list.map((x, i) => (
            <div key={i} style={{ background: "var(--cream)", border: "1px solid color-mix(in srgb, var(--foil-start) 55%, transparent)", borderRadius: 14, padding: "12px 16px", boxShadow: "0 8px 20px -16px rgba(60,40,10,.6)" }}>
              <div className="km f-moul" style={{ fontSize: 13 }}><span className="foil foil-l">{x.author}</span></div>
              <div className="km f-body" style={{ fontSize: 14.5, whiteSpace: "pre-wrap" }}>{x.message}</div>
            </div>
          ))}
          {!list.length && <div className="km f-body" style={{ textAlign: "center", opacity: 0.7, fontSize: 14 }}>{t.wishNone}</div>}
        </div>
      </div>
    </section>
  );
}
