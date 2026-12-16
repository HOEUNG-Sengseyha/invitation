"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useInvite } from "./ctx";
import { Corner, Crest } from "./Ornaments";
import { dateParts, num, pad2 } from "@/lib/khmer";

/** Velvet Folio entrance: a velvet book cover that opens to a lace card on a brass clip. All artwork is drawn in code. */
const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1).toLowerCase() : "");

/** The couple's gold frame (public/kit/monogram-frame.webp) with their initials set inside it. */
function Medallion({ a, b }: { a: string; b: string }) {
  return (
    <div className="vf-medal">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/kit/monogram-sk.webp" alt={`${a} ${b}`} draggable={false} />
    </div>
  );
}

/** Hanging green amaranthus-style vine (own drawing). */
function Vine({ className = "" }: { className?: string }) {
  const strands = [[8, 120], [22, 170], [36, 95], [50, 140]];
  return (
    <svg className={className} viewBox="0 0 70 190" aria-hidden>
      {strands.map(([x, len], k) => (
        <g key={k}>
          <path d={`M${x} 0C${x + 4} ${len * 0.3} ${x - 4} ${len * 0.6} ${x + 2} ${len}`} stroke="#5d6f2b" strokeWidth="1.4" fill="none" />
          {Array.from({ length: Math.floor(len / 6) }, (_, i) => (
            <ellipse key={i} cx={x + Math.sin(i * 0.9) * 3.2 + (i % 2 ? 3 : -3)} cy={4 + i * 6} rx="3.4" ry="4.2" fill={i % 3 ? "#8a9a3a" : "#b4c25a"} opacity=".92" />
          ))}
        </g>
      ))}
    </svg>
  );
}

export default function VelvetEntry({ onOpenStart, onDone }: { onOpenStart: () => void; onDone: () => void }) {
  const { w, lang, t, guest, setLang } = useInvite();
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
      <Vine className="vf-vine" />
      <div className="vf-lang" onClick={(e) => e.stopPropagation()}>
        <button className={lang === "km" ? "on" : ""} onClick={() => setLang("km")}>ខ្មែរ</button>
        <button className={lang === "en" ? "on" : ""} onClick={() => setLang("en")}>EN</button>
      </div>

      <div className="vf-main">
        <div className="vf-bookbox">
          {/* the book */}
          <div ref={cover} className="vf-book" onClick={(e) => { e.stopPropagation(); openBook(); }} role="button" aria-label={t.tap}>
            <div ref={dl} className="vf-door vf-door-l" />
            <div ref={dr} className="vf-door vf-door-r" />
            <div className="vf-spine" />
            <div ref={face} className="vf-face">
              <Corner className="vf-c vf-c1" /><Corner className="vf-c vf-c2" /><Corner className="vf-c vf-c3" /><Corner className="vf-c vf-c4" />
              <div className="vf-title f-moulpali km">{t.welcome}</div>
              <div className="vf-cap">THE WEDDING OF</div>
              <Medallion a={A[0] ?? "S"} b={B[0] ?? "K"} />
              <div className="vf-names f-script">{A} <span>&amp;</span> {B}</div>
              <div className="vf-bdate f-serif">{dateStr}</div>
            </div>
          </div>

          {/* lace card on a brass clip */}
          <div className="vf-cardpos"><div ref={card} className="vf-cardwrap" aria-hidden={stage !== "card"}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="vf-laceimg" src="/img/lace-card.webp" alt="" draggable={false} />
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
        </div>

        <div ref={hint} className="vf-under">
          {guest && (
            <div className="vf-plate"><small><span className="km">{t.dear.replace("៖", "")}</span> <i>Dear</i></small><b className="km f-moulpali">{guest}</b></div>
          )}
          <button className="vf-open" onClick={(e) => { e.stopPropagation(); openBook(); }}><b className="km">{lang === "km" ? "បើកធៀប" : "Open"}</b> · <span className="f-serif">Open Invitation</span></button>
          <div className="vf-sub km">{lang === "km" ? "ចុចប៊ូតុង · សូមបើកសំឡេង" : "Tap the button · turn the sound on"}</div>
        </div>
      </div>

      {stage === "card" && <div className="vf-hint vf-hint2 km f-body">{lang === "km" ? "ចុចដើម្បីចូល" : "Tap to enter"}</div>}
    </div>
  );
}
