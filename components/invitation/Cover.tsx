"use client";
import { useInvite } from "./ctx";
import Photo from "./Photo";
import Monogram from "./Monogram";
import { Corners, Crest, Divider } from "./Ornaments";
import { dateWords } from "@/lib/khmer";

export default function Cover() {
  const { w, lang, t } = useInvite();
  const dw = dateWords(w.wedding_date_iso, lang);
  const cells = [[t.day, dw.weekday], [t.date, dw.day], [t.month, dw.month], [t.year, dw.year]];
  const grp = (s: string) => s.toLowerCase().replace(/^./, (c) => c.toUpperCase());

  return (
    <section id="top" className="cover-sh relative flex w-full items-center justify-center overflow-hidden text-center" style={{ minHeight: "100svh", height: "100svh", color: "var(--foil-end)" }}>
      <Photo url={w.cover_photo_url} pos={w.palette_json.pos?.cover} className="absolute inset-0" />
      <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(8,5,2,.5) 0%, rgba(8,5,2,.08) 26%, rgba(8,5,2,.08) 46%, rgba(8,5,2,.5) 74%, rgba(8,5,2,.82) 100%)" }} />
      <Corners className="cv-corners" inset={12} size={64} top={60} />

      <div className="relative z-[2] flex h-full w-full max-w-[640px] flex-col items-center justify-between px-6" style={{ paddingTop: "max(64px, 9svh)", paddingBottom: "max(22px, 3svh)" }}>
        <div className="flex flex-col items-center">
          <Crest className="cv-crest" style={{ width: 54, color: "var(--foil-mid)" }} />
          <h1 className="foil f-moul km m-0" style={{ fontSize: "clamp(17px, 5vw, 28px)", marginTop: 4 }}>{w.invitation_title_km || t.welcome}</h1>
          <div className="f-serif" style={{ letterSpacing: ".34em", textTransform: "uppercase", fontSize: 10.5, opacity: 0.85 }}>{t.welcomeEn}</div>
        </div>

        <div className="flex flex-col items-center" style={{ gap: "clamp(6px, 1.4svh, 14px)" }}>
          <Monogram groom={w.groom_short_en} bride={w.bride_short_en} size={14} />
          <div className="f-script" style={{ fontSize: "clamp(34px, 10vw, 54px)", lineHeight: 1.1 }}>
            <span className="foil" style={{ paddingTop: ".15em", paddingBottom: ".2em" }}>{grp(w.groom_short_en)} &amp; {grp(w.bride_short_en)}</span>
          </div>
          <div className="cv-fullen f-serif" style={{ fontSize: 13, letterSpacing: ".22em", textTransform: "uppercase", opacity: 0.9 }}>{w.groom_name_en} &amp; {w.bride_name_en}</div>

          <div className="grid w-full max-w-[340px] grid-cols-4 items-center" style={{ borderTop: "1px solid rgba(216,196,154,.5)", borderBottom: "1px solid rgba(216,196,154,.5)", margin: "6px 0" }}>
            {cells.map(([lab, val], i) => (
              <div key={i} className="flex flex-col items-center justify-center px-1 py-1" style={{ borderLeft: i ? "1px solid rgba(216,196,154,.35)" : 0 }}>
                <span className="km f-body" style={{ fontSize: 10.5, opacity: 0.75 }}>{lab}</span>
                <span className={`km ${i === 1 || i === 3 ? "f-serif" : "f-moul"}`} style={{ fontSize: i === 1 ? 30 : i === 3 ? 22 : 12.5, lineHeight: 1.5, color: "var(--foil-end)" }}>{val}</span>
              </div>
            ))}
          </div>
          <div className="km f-body" style={{ fontSize: 13 }}>{w.lunar_date_km}</div>
          <div className="km f-body" style={{ fontSize: 13, opacity: 0.92 }}>{w.venue_name_km} · {w.venue_address_km}</div>
        </div>

        <div className="scroll-cue cv-cue flex flex-col items-center gap-1" style={{ fontSize: 11, letterSpacing: ".3em", textTransform: "uppercase", fontFamily: "var(--f-serif)" }}>
          <span className="km" style={{ letterSpacing: 0 }}>{t.scroll}</span>
          <svg width="14" height="22" viewBox="0 0 14 22" fill="none" stroke="currentColor" strokeWidth="1.2"><rect x="1" y="1" width="12" height="20" rx="6" /><path d="M7 5v4" strokeLinecap="round" /></svg>
        </div>
      </div>
    </section>
  );
}
