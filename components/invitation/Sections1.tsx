"use client";
import { useEffect, useState } from "react";
import { useInvite } from "./ctx";
import Photo from "./Photo";
import { Lines, SectionTitle } from "./bits";
import { Corners, Crest, Divider } from "./Ornaments";
import { dateWords, num, pad2 } from "@/lib/khmer";
import type { IconType } from "@/lib/types";

/* ───────────── 3 · Formal invitation ───────────── */
export function FormalInvitation() {
  const { w, lang, t, guest } = useInvite();
  const dw = dateWords(w.wedding_date_iso, lang);
  const paras =
    lang === "km"
      ? w.invitation_body_km.split(/\n+/).filter(Boolean)
      : [
          "With great honour, we invite distinguished guests, family and friends to join us and bless the wedding of our son and daughter.",
          `The wedding banquet will be held on ${dw.weekday}, ${dw.day} ${dw.month} ${dw.year} at the bride's family home. Thank you with all our hearts.`,
        ];
  const parent = (f: string, m: string) => [`${t.mr} ${f}`, `${t.mrs} ${m}`];
  return (
    <section className="section paper" style={{ color: "var(--deep)" }}>
      {w.palette_json.tpl === "velvet" ? (
        <div className="pointer-events-none absolute inset-0 select-none" aria-hidden>
          {/* eslint-disable @next/next/no-img-element */}
          <img className="vgc vgc-tl" src="/img/corner-gold.webp" alt="" draggable={false} />
          <img className="vgc vgc-tr" src="/img/corner-gold.webp" alt="" draggable={false} />
          <img className="vgc vgc-bl" src="/img/corner-gold.webp" alt="" draggable={false} />
          <img className="vgc vgc-br" src="/img/corner-gold.webp" alt="" draggable={false} />
        </div>
      ) : <Corners inset={12} size={70} />}
      <div className="section-inner">
        <Crest style={{ width: 60, margin: "0 auto", color: "var(--foil-start)" }} />
        <SectionTitle light>{w.invitation_title_km}</SectionTitle>
        {guest && <div data-r className="km f-body mb-4" style={{ fontSize: 14 }}>{t.dear} <b className="f-moul" style={{ fontWeight: 400 }}>{guest}</b></div>}
        {w.palette_json.tpl === "velvet" ? (
          <div className="lace-wrap">
            <div data-lace className="lace-card">
              <Lines lines={paras} className="f-body" style={{ fontSize: "clamp(14px, 3.9vw, 16.5px)", textWrap: "pretty" } as any} />
            </div>
          </div>
        ) : (
          <Lines lines={paras} className="f-body" style={{ fontSize: "clamp(14px, 3.9vw, 16.5px)", textWrap: "pretty" } as any} />
        )}

        <div data-pop className="mx-auto my-9" style={{ width: "min(74vw, 300px)" }}>
          <div style={{ borderRadius: "999px 999px 6px 6px", padding: 7, border: "1px solid var(--foil-start)", background: "var(--cream)", boxShadow: "0 18px 38px -18px rgba(60,40,10,.55)" }}>
            <Photo url={w.arch_photo_url} pos={w.palette_json.pos?.arch} style={{ aspectRatio: "3 / 4", borderRadius: "999px 999px 2px 2px", boxShadow: "inset 0 0 0 1px rgba(255,255,255,.25)" }} />
          </div>
        </div>

        <Divider className="mx-auto mb-6" style={{ width: 200 }} />
        <div className="grid grid-cols-2 gap-4">
          {[[t.groomSide, parent(w.groom_father_km, w.groom_mother_km)], [t.brideSide, parent(w.bride_father_km, w.bride_mother_km)]].map(([title, lines], i) => (
            <div key={i}>
              <div data-clip className="km f-moul" style={{ fontSize: "clamp(11px, 3.3vw, 14px)" }}><span className="foil foil-l">{title as string}</span></div>
              <Lines lines={lines as string[]} className="f-body" style={{ fontSize: "clamp(13px, 3.6vw, 15.5px)", marginTop: 4 }} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────── 4 · The couple ───────────── */
function Scallop({ url, pos, label, name, en }: { url: string | null; pos: string; label: string; name: string; en: string }) {
  const n = 34, cx = 100, cy = 125, rx = 91, ry = 116;
  const arcs = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return <circle key={i} cx={cx + rx * Math.cos(a)} cy={cy + ry * Math.sin(a)} r={7.4} />;
  });
  const { w } = useInvite();
  if (w.palette_json.tpl === "velvet") {
    return (
      <div data-pop className="flex flex-col items-center">
        <div className="relative" style={{ width: "min(42vw, 230px)", aspectRatio: "1068 / 1401" }}>
          <Photo url={url} className="absolute" style={{ inset: "11% 13%", borderRadius: "50%", backgroundSize: url ? "190% auto" : undefined, backgroundPosition: url ? `${pos} 30%` : undefined, backgroundRepeat: "no-repeat" }} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/oval-ring.webp" alt="" draggable={false} className="pointer-events-none absolute inset-0 h-full w-full select-none" />
        </div>
        <div className="km f-body mt-3" style={{ fontSize: 12, opacity: 0.75 }}>{label}</div>
        <div className="km f-moul" style={{ fontSize: "clamp(14px, 4.2vw, 18px)" }}><span className="foil foil-l">{name}</span></div>
        <div className="f-serif" style={{ fontSize: 13, letterSpacing: ".16em", textTransform: "uppercase" }}>{en}</div>
      </div>
    );
  }
  return (
    <div data-pop className="flex flex-col items-center">
      <div className="relative" style={{ width: "min(40vw, 220px)", aspectRatio: "200 / 250" }}>
        <Photo url={url} className="absolute" style={{ inset: "6.5% 6%", borderRadius: "50%", backgroundSize: url ? "190% auto" : undefined, backgroundPosition: url ? `${pos} 30%` : undefined, backgroundRepeat: "no-repeat" }} />
        <svg viewBox="0 0 200 250" className="absolute inset-0 h-full w-full" fill="none" stroke="var(--foil-start)" strokeWidth="1.1" aria-hidden>
          {arcs}
          <ellipse cx={cx} cy={cy} rx={rx - 8} ry={ry - 8} />
        </svg>
      </div>
      <div className="km f-body mt-3" style={{ fontSize: 12, opacity: 0.75 }}>{label}</div>
      <div className="km f-moul" style={{ fontSize: "clamp(14px, 4.2vw, 18px)" }}><span className="foil foil-l">{name}</span></div>
      <div className="f-serif" style={{ fontSize: 13, letterSpacing: ".16em", textTransform: "uppercase" }}>{en}</div>
    </div>
  );
}
export function Couple() {
  const { w, t } = useInvite();
  return (
    <section className="section paper-cream" style={{ color: "var(--deep)" }}>
      <div className="section-inner">
        <SectionTitle light>{`${t.groom} · ${t.bride}`}</SectionTitle>
        <div className="grid grid-cols-2 gap-3">
          <Scallop url={w.couple_photo_url} pos="8%" label={t.groom} name={w.groom_name_km} en={w.groom_name_en} />
          <Scallop url={w.couple_photo_url} pos="92%" label={t.bride} name={w.bride_name_km} en={w.bride_name_en} />
        </div>
      </div>
    </section>
  );
}

/* ───────────── 5 · Countdown ───────────── */
export function Countdown() {
  const { w, lang, t } = useInvite();
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const diff = now === null ? 0 : Math.max(0, new Date(w.wedding_date_iso).getTime() - now);
  const parts = [
    [Math.floor(diff / 864e5), t.d], [Math.floor(diff / 36e5) % 24, t.h], [Math.floor(diff / 6e4) % 60, t.m], [Math.floor(diff / 1e3) % 60, t.s],
  ] as const;
  const text = `${t.blessing} · `.repeat(6);
  return (
    <section className="section" style={{ background: "linear-gradient(180deg, #1c160c, #0f0b06)", color: "var(--foil-end)" }}>
      <div aria-hidden className="absolute left-0 top-1/2 -translate-y-1/2 whitespace-nowrap km f-moul" style={{ fontSize: "clamp(40px, 14vw, 92px)", opacity: 0.07, animation: "drift 60s linear infinite", color: "var(--foil-mid)", width: "max-content" }}>
        {text}{text}
      </div>
      <style>{`@keyframes drift{from{transform:translate(0,-50%)}to{transform:translate(-50%,-50%)}}`}</style>
      <div className="section-inner">
        <SectionTitle>{t.countdown}</SectionTitle>
        <div className="grid grid-cols-4 gap-2" data-r>
          {parts.map(([v, label], i) => (
            <div key={i} className="flex flex-col items-center rounded-md py-3" style={{ border: "1px solid rgba(216,196,154,.35)", background: "rgba(255,255,255,.035)" }}>
              <span className="f-serif" style={{ fontSize: "clamp(28px, 9vw, 48px)", lineHeight: 1.2, fontVariantNumeric: "tabular-nums", color: "var(--foil-end)" }}>
                {num(i === 0 ? v : pad2(v), lang)}
              </span>
              <span className="km f-body" style={{ fontSize: 12, opacity: 0.8 }}>{label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────── 6 · Programme ───────────── */
const ICONS: Record<IconType, string[]> = {
  procession: ["M4 11h16v9H4z", "M3 8h18v3H3z", "M12 8v12", "M12 8C10 4 6 4 6 6.5 6 8 8 8 12 8 16 8 18 8 18 6.5 18 4 14 4 12 8"],
  ring: ["M12 3.5l2.2 2.4-2.2 2.4-2.2-2.4z", "M9 21a5 5 0 110-10 5 5 0 010 10z", "M15 21a5 5 0 110-10 5 5 0 010 10z"],
  haircut: ["M8 16.5L18 4", "M16 16.5L6 4", "M6 21a2.6 2.6 0 110-5.2 2.6 2.6 0 010 5.2z", "M18 21a2.6 2.6 0 110-5.2 2.6 2.6 0 010 5.2z"],
  blessing: ["M12 20C8 18 4 14 3 10c4 0 7 2 9 5 2-3 5-5 9-5-1 4-5 8-9 10z", "M12 15C10 11 10 7 12 3c2 4 2 8 0 12z"],
  feast: ["M4 12h16a8 8 0 01-16 0z", "M8 20.5h8", "M9 8c0-2 2-2 2-4", "M14 8c0-2 2-2 2-4"],
};
export function Programme() {
  const { w, lang, t } = useInvite();
  return (
    <section className="section paper" style={{ color: "var(--deep)" }}>
      <div className="section-inner" data-prog>
        <SectionTitle light>{t.programme}</SectionTitle>
        <div className="relative mx-auto text-left" style={{ maxWidth: 440 }}>
          <div className="prog-thread absolute" style={{ left: 27, top: 10, bottom: 10, width: 2, background: "linear-gradient(180deg, var(--foil-start), var(--foil-mid))", transformOrigin: "top", borderRadius: 2 }} />
          <div className="absolute" style={{ left: 27, top: 10, bottom: 10, width: 2, background: "rgba(120,100,60,.15)" }} />
          {w.schedule_json.map((it, i) => (
            <div key={i} className="prog-item relative flex items-center gap-4" style={{ padding: "14px 0" }}>
              <div className="prog-icon relative z-[1] flex shrink-0 items-center justify-center rounded-full" style={{ width: 56, height: 56, background: "var(--paper)", border: "1px solid var(--foil-start)" }}>
                <div className="prog-glow absolute inset-0 rounded-full" style={{ background: "radial-gradient(closest-side, var(--foil-end), transparent 75%)", opacity: 0 }} />
                <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="var(--foil-start)" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" style={{ position: "relative" }}>
                  {(ICONS[it.icon_type] || ICONS.feast).map((d, k) => <path key={k} d={d} pathLength={1} className="prog-path" />)}
                </svg>
              </div>
              <div>
                <div className="f-serif" style={{ fontSize: 15, letterSpacing: ".08em", color: "var(--foil-start)", fontWeight: 600 }}>{lang === "km" ? it.time_km : it.time_en}</div>
                <div className="km f-moul" style={{ fontSize: "clamp(13px, 3.8vw, 16px)", lineHeight: 1.85 }}>{lang === "km" ? it.title_km : it.title_en}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
