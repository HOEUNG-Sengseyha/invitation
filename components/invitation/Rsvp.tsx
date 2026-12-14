"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useInvite } from "./ctx";
import { SectionTitle } from "./bits";
import { Divider } from "./Ornaments";
import { num } from "@/lib/khmer";

/** RSVP — only for personal links (?to=CODE). Answers are stored via the guest_rsvp RPC. */
export default function RsvpSection() {
  const { t, lang, code, guest, preview, rsvp, setRsvp } = useInvite();
  const [choice, setChoice] = useState<"coming" | "declined" | null>(null);
  const [party, setParty] = useState(1);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(false);
  const [editing, setEditing] = useState(false);
  if (!code && !preview) return null;

  const answered = rsvp && !editing;
  const submit = async () => {
    if (!choice) return;
    setBusy(true); setErr(false);
    if (preview) { setRsvp({ status: choice, party }); setEditing(false); setBusy(false); return; }
    const { data, error } = await createClient().rpc("guest_rsvp", { p_code: code, p_status: choice, p_party: party });
    setBusy(false);
    if (error || data !== true) return setErr(true);
    setRsvp({ status: choice, party: choice === "coming" ? party : 1 }); setEditing(false);
  };
  const opt = (v: "coming" | "declined", label: string) => (
    <button type="button" onClick={() => setChoice(v)} className="km f-body" aria-pressed={choice === v}
      style={{ flex: 1, padding: "14px 10px", borderRadius: 12, fontSize: 14.5, cursor: "pointer", lineHeight: 1.6,
        border: `1.5px solid ${choice === v ? "var(--foil-start)" : "rgba(120,100,60,.35)"}`,
        background: choice === v ? "color-mix(in srgb, var(--foil-mid) 35%, var(--cream))" : "var(--cream)", color: "var(--deep)", fontWeight: choice === v ? 700 : 400 }}>{label}</button>
  );

  return (
    <section className="section paper-cream" style={{ color: "var(--deep)" }}>
      <div className="section-inner" style={{ maxWidth: 480 }}>
        <SectionTitle light>{t.rsvpTitle}</SectionTitle>
        <Divider className="mx-auto mb-5" style={{ width: 160 }} />
        {answered ? (
          <div data-r>
            <div className="km f-body" style={{ fontSize: 15 }}>{rsvp.status === "coming" ? t.rsvpYes : t.rsvpNo}</div>
            {rsvp.status === "coming" && <div className="km f-serif mt-2" style={{ fontSize: 18 }}>{t.people}: {num(rsvp.party, lang)}</div>}
            <button className="btn ghost mt-5 km" onClick={() => { setEditing(true); setChoice(rsvp.status); setParty(rsvp.party); }}>{t.rsvpChange}</button>
          </div>
        ) : (
          <div data-r>
            {guest && <div className="km f-moul mb-1" style={{ fontSize: 15 }}>{guest}</div>}
            <div className="km f-body mb-4" style={{ fontSize: 14.5 }}>{t.rsvpAsk}</div>
            <div className="flex gap-3">{opt("coming", t.coming)}{opt("declined", t.declined)}</div>
            {choice === "coming" && (
              <div className="mt-5 flex items-center justify-center gap-4">
                <span className="km f-body" style={{ fontSize: 14 }}>{t.people}</span>
                <div className="flex items-center gap-3">
                  <button type="button" className="pill-btn" style={{ color: "var(--deep)", background: "var(--cream)", borderColor: "var(--foil-start)" }} onClick={() => setParty((p) => Math.max(1, p - 1))} aria-label="-">−</button>
                  <span className="f-serif" style={{ fontSize: 24, minWidth: 30 }}>{num(party, lang)}</span>
                  <button type="button" className="pill-btn" style={{ color: "var(--deep)", background: "var(--cream)", borderColor: "var(--foil-start)" }} onClick={() => setParty((p) => Math.min(10, p + 1))} aria-label="+">+</button>
                </div>
              </div>
            )}
            {err && <div className="km f-body mt-3" style={{ color: "#a33", fontSize: 13 }}>{t.rsvpErr}</div>}
            <button className="btn mt-6 km" onClick={submit} disabled={!choice || busy} style={{ opacity: choice ? 1 : 0.5 }}>{busy ? t.sending : t.send}</button>
          </div>
        )}
      </div>
    </section>
  );
}
