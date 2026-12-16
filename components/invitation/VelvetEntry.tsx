"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useInvite } from "./ctx";
import { Corner, Crest } from "./Ornaments";
import { dateParts, num, pad2 } from "@/lib/khmer";

/** Velvet Folio entrance: a velvet book cover that opens to a lace card on a brass clip. All artwork is drawn in code. */
const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1).toLowerCase() : "");

/** Gold filigree oval: scalloped ring + double rule, monogram letters inside. */
function Medallion({ a, b }: { a: string; b: string }) {
  const n = 40, cx = 100, cy = 120, rx = 84, ry = 104;
  return (
    <svg viewBox="0 0 200 240" className="vf-medal" aria-hidden>
      <defs>
        <linearGradient id="vfg" x1="0" y1="0" x2="1" y2=".4">
          <stop offset="0" stopColor="var(--foil-start)" /><stop offset=".35" stopColor="var(--foil-end)" /><stop offset=".6" stopColor="var(--foil-mid)" /><stop offset="1" stopColor="var(--foil-start)" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="url(#vfg)">
        {Array.from({ length: n }, (_, i) => {
          const t = (i / n) * Math.PI * 2, x = cx + rx * Math.cos(t), y = cy + ry * Math.sin(t), r = (t * 180) / Math.PI;
          return <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}><path d="M0 0C6 -8 14 -8 17 -1C12 -4 6 -2 0 0Z" fill="url(#vfg)" strokeWidth=".6" /><circle cx="-3" cy="0" r="2.1" fill="url(#vfg)" stroke="none" /></g>;
        })}
        <ellipse cx={cx} cy={cy} rx={rx - 6} ry={ry - 6} strokeWidth="2.4" />
        <ellipse cx={cx} cy={cy} rx={rx - 15} ry={ry - 15} strokeWidth="1" />
        <ellipse cx={cx} cy={cy} rx={rx - 30} ry={ry - 34} strokeWidth="1.2" opacity=".8" />
      </g>
      <text x="76" y="124" textAnchor="middle" fontFamily="var(--font-pinyon), cursive" fontSize="64" fill="url(#vfg)">{a}</text>
      <text x="124" y="156" textAnchor="middle" fontFamily="var(--font-pinyon), cursive" fontSize="64" fill="url(#vfg)">{b}</text>
      <path d="M62 150C84 132 112 108 140 92" stroke="url(#vfg)" strokeWidth="1" fill="none" opacity=".8" />
    </svg>
  );
}

export default function VelvetEntry({ onOpenStart, onDone }: { onOpenStart: () => void; onDone: () => void }) {
  const { w, lang, t, guest } = useInvite();
  const root = useRef<HTMLDivElement>(null);
  const cover = useRef<HTMLDivElement>(null);
  const face = useRef<HTMLDivElement>(null);
  const dl = useRef<HTMLDivElement>(null);
  const dr = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const hint = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState<"cover" | "card">("cover");
  const busy = useRef(false);
  const A = cap(w.groom_short_en), B = cap(w.bride_short_en);
  const dp = dateParts(w.wedding_date_iso);
  const dateStr = [pad2(dp.day), pad2(dp.month + 1), String(dp.year)].map((x) => num(x, lang)).join(" · ");

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.set([dl.current, dr.current], { transformPerspective: 1200 });
      gsap.set(card.current, { opacity: 0 });
      gsap.from(cover.current, { y: 40, opacity: 0, duration: 1.4, ease: "power3.out" });
      gsap.from(hint.current, { opacity: 0, duration: 1.2, delay: 0.8 });
      gsap.to(cover.current, { y: -6, duration: 3, ease: "sine.inOut", yoyo: true, repeat: -1, delay: 1.5 });
    }, root);
    return () => ctx.revert();
  }, []);

  const openBook = () => {
    if (busy.current) return;
    busy.current = true;
    onOpenStart(); // music starts inside the user gesture
    gsap.killTweensOf(cover.current);
    const tl = gsap.timeline({ defaults: { ease: "power2.inOut" }, onComplete: () => { busy.current = false; } });
    tl.to(hint.current, { opacity: 0, duration: 0.4 }, 0)
      .to(face.current, { opacity: 0, duration: 0.7 }, 0)
      .to(dl.current, { rotateY: -112, duration: 1.7 }, 0.15)
      .to(dr.current, { rotateY: 112, duration: 1.7 }, 0.15)
      .set(card.current, { opacity: 1 }, 0.7)
      .fromTo(card.current, { y: 90, scale: 0.9, rotateX: -18, opacity: 0, transformPerspective: 900, transformOrigin: "50% 100%" }, { y: 0, scale: 1, rotateX: 0, opacity: 1, duration: 1.8, ease: "expo.out" }, 0.8)
      .to(cover.current, { opacity: 0, duration: 0.8, ease: "power1.in" }, 1.5)
      .add(() => setStage("card"), 1.6);
  };

  const enter = () => {
    if (busy.current || stage !== "card") return;
    busy.current = true;
    gsap.timeline({ onComplete: onDone })
      .to(card.current, { scale: 1.18, y: -30, opacity: 0, duration: 1.1, ease: "power2.in" }, 0)
      .to(root.current, { opacity: 0, duration: 0.9, ease: "power1.inOut" }, 0.4);
  };

  return (
    <div ref={root} className="vf-stage fixed inset-0 z-[100] overflow-hidden" onClick={stage === "card" ? enter : undefined}>
      {/* the book */}
      <div ref={cover} className="vf-book" onClick={(e) => { e.stopPropagation(); openBook(); }} role="button" aria-label={t.tap}>
        <div ref={dl} className="vf-door vf-door-l" />
        <div ref={dr} className="vf-door vf-door-r" />
        <div className="vf-spine" />
        <div ref={face} className="vf-face">
          <Corner className="vf-c vf-c1" /><Corner className="vf-c vf-c2" /><Corner className="vf-c vf-c3" /><Corner className="vf-c vf-c4" />
          <div className="foil f-moulpali km vf-title">{t.welcome}</div>
          <div className="vf-cap">{lang === "km" ? "THE WEDDING OF" : "THE WEDDING OF"}</div>
          <Medallion a={A[0] ?? "S"} b={B[0] ?? "K"} />
          <div className="vf-names f-script">{A} <span>&amp;</span> {B}</div>
        </div>
      </div>

      {/* lace card on a brass clip */}
      <div className="vf-cardpos"><div ref={card} className="vf-cardwrap" aria-hidden={stage !== "card"}>
        <div className="vf-clip" />
        <div className="vf-lace">
          <div className="vf-laceinner">
            <Crest className="vf-lcrest" />
            <div className="km f-moulpali vf-inv">{t.invited}</div>
            {guest && <div className="km f-moul vf-guest">{guest}</div>}
            <div className="vf-n f-script">{A}</div>
            <div className="vf-amp f-serif">&amp;</div>
            <div className="vf-n f-script">{B}</div>
            <div className="vf-date f-serif">{dateStr}</div>
          </div>
        </div>
      </div></div>

      <div ref={hint} className="vf-hint km f-body">{t.tap}</div>
      {stage === "card" && <div className="vf-hint vf-hint2 km f-body">{lang === "km" ? "ចុចដើម្បីចូល" : "Tap to enter"}</div>}
    </div>
  );
}
