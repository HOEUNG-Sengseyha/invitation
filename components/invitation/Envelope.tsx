"use client";
import { useEffect, useMemo, useRef } from "react";
import gsap from "gsap";
import { useInvite } from "./ctx";
import Photo from "./Photo";
import Monogram from "./Monogram";
import { Corner, Corners, Crest, WaxSeal } from "./Ornaments";
import { dateParts, khGiven, num, pad2 } from "@/lib/khmer";

/* ── geometry, in "width units" (envelope is 100 wide × 92 tall) ── */
const H = 92;
const FLAP_H = 55.2; // flap box height (60% of H)
const TIP_Y = 51.5;  // where the V of the flap ends

function flapPolygon() {
  const pts: [number, number][] = [[0, 0], [100, 0]];
  const edge = (ax: number, ay: number, bx: number, by: number, nx: number, ny: number) => {
    const N = 8, S = 8, amp = 2.1, len = Math.hypot(nx, ny);
    for (let k = 0; k < N; k++)
      for (let j = 0; j < S; j++) {
        const t = (k + j / S) / N, o = Math.sin((Math.PI * j) / S) * amp;
        pts.push([ax + (bx - ax) * t + (nx / len) * o, ay + (by - ay) * t + (ny / len) * o]);
      }
  };
  edge(100, 0, 50, TIP_Y, TIP_Y, 50);
  pts.push([50, TIP_Y]);
  edge(50, TIP_Y, 0, 0, -TIP_Y, 50);
  return `polygon(${pts.map(([x, y]) => `${x.toFixed(2)}% ${((y / FLAP_H) * 100).toFixed(2)}%`).join(",")})`;
}

/** Embossed vine + leaves running along both slopes of the flap, plus a fine gold rule. */
function FlapOrnament() {
  const edges = [
    { a: [100, 0], b: [50, TIP_Y], inward: [-TIP_Y, -50] },
    { a: [0, 0], b: [50, TIP_Y], inward: [TIP_Y, -50] },
  ] as const;
  return (
    <svg viewBox={`0 0 100 ${FLAP_H}`} className="absolute inset-0 h-full w-full" fill="none" stroke="var(--foil-mid)" strokeLinecap="round" aria-hidden>
      {edges.map((e, i) => {
        const dx = e.b[0] - e.a[0], dy = e.b[1] - e.a[1], L = Math.hypot(dx, dy);
        const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
        const n = Math.hypot(e.inward[0], e.inward[1]);
        const ix = e.inward[0] / n, iy = e.inward[1] / n;
        const at = (t: number, off: number, wob = 0) => [e.a[0] + dx * t + ix * (off + wob), e.a[1] + dy * t + iy * (off + wob)];
        const vine = Array.from({ length: 41 }, (_, k) => {
          const t = 0.05 + (k / 40) * 0.9, [x, y] = at(t, 8, Math.sin(k * 0.9) * 1.3);
          return `${k ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`;
        }).join("");
        const [r1x, r1y] = at(0.03, 3.4), [r2x, r2y] = at(0.97, 3.4);
        return (
          <g key={i}>
            <path d={`M${r1x} ${r1y}L${r2x} ${r2y}`} strokeWidth=".3" opacity=".85" />
            <path d={vine} strokeWidth=".35" opacity=".6" />
            {Array.from({ length: 10 }, (_, k) => {
              const t = 0.09 + k * 0.088, [x, y] = at(t, 8), up = k % 2 === 0;
              return (
                <path key={k} transform={`translate(${x} ${y}) rotate(${ang + (up ? -38 : 38)}) scale(${0.85 + (k % 3) * 0.12})`}
                  d="M0 0C1.6 -2.4 4.6 -2.6 6.6 0C4.6 2.6 1.6 2.4 0 0Z" fill="var(--foil-mid)" fillOpacity=".22" strokeWidth=".3" opacity=".9" />
              );
            })}
          </g>
        );
      })}
      <path d="M3 3.4H97" strokeWidth=".3" opacity=".8" />
      <circle cx="50" cy={TIP_Y - 9} r="1.2" fill="var(--foil-mid)" fillOpacity=".5" strokeWidth=".3" />
    </svg>
  );
}

/** Stylised street map for the right panel of the opened card. */
function MiniMap() {
  return (
    <svg viewBox="0 0 120 100" className="w-full" fill="none" stroke="var(--foil-end)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" opacity=".92" aria-hidden>
      <path d="M8 18H112M8 18V92M34 6V60L10 72M34 40L72 30L112 26M72 8V92M96 8V70M72 62H112M96 70H72M20 92H72" />
      <circle cx="98" cy="42" r="9" />
      <path d="M52 68l8-7 8 7v10H52z" fill="var(--foil-end)" fillOpacity=".25" />
    </svg>
  );
}

interface Props { onOpenStart: () => void; onDone: () => void }

export default function Envelope({ onOpenStart, onDone }: Props) {
  const { w, lang, t, guest } = useInvite();
  const root = useRef<HTMLDivElement>(null);
  const floatEl = useRef<HTMLDivElement>(null);
  const tilt = useRef<HTMLDivElement>(null);
  const env = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const sideL = useRef<HTMLDivElement>(null);
  const sideR = useRef<HTMLDivElement>(null);
  const flapZ = useRef<HTMLDivElement>(null);
  const flapRot = useRef<HTMLDivElement>(null);
  const seal = useRef<HTMLButtonElement>(null);
  const sealShadow = useRef<HTMLDivElement>(null);
  const hint = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLDivElement>(null);
  const ground = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const tiltApi = useRef<{ x: (v: number) => void; y: (v: number) => void } | null>(null);
  const clip = useMemo(flapPolygon, []);
  const dp = dateParts(w.wedding_date_iso);
  const dateStr = [pad2(dp.day), pad2(dp.month + 1), String(dp.year)].map((x) => num(x, lang)).join(" · ");
  const gK = khGiven(w.groom_name_km), bK = khGiven(w.bride_name_km);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = gsap.context(() => {
      gsap.set(flapZ.current, { z: 4 });
      gsap.set(card.current, { z: 2 });
      gsap.set(sideL.current, { rotateY: 180, z: -1, transformOrigin: "100% 50%" });
      gsap.set(sideR.current, { rotateY: -180, z: -1, transformOrigin: "0% 50%" });
      gsap.from([head.current, hint.current], { opacity: 0, y: 14, duration: 1.2, stagger: 0.15, ease: "power2.out", delay: 0.2 });
      gsap.from(env.current, { opacity: 0, y: 40, duration: 1.4, ease: "power3.out" });
      if (!reduce) gsap.to(floatEl.current, { y: -9, rotateZ: 0.35, duration: 3.2, ease: "sine.inOut", yoyo: true, repeat: -1 });
      tiltApi.current = {
        x: gsap.quickTo(tilt.current, "rotateX", { duration: 0.8, ease: "power3.out" }) as any,
        y: gsap.quickTo(tilt.current, "rotateY", { duration: 0.8, ease: "power3.out" }) as any,
      };
    }, root);

    const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
    const onPointer = (e: PointerEvent) => {
      if (busy.current || e.pointerType === "touch") return;
      tiltApi.current?.y(((e.clientX / innerWidth) * 2 - 1) * 10);
      tiltApi.current?.x(-((e.clientY / innerHeight) * 2 - 1) * 8);
    };
    const onOrient = (e: DeviceOrientationEvent) => {
      if (busy.current || e.gamma == null || e.beta == null) return;
      tiltApi.current?.y(clamp(e.gamma, -30, 30) * 0.4);
      tiltApi.current?.x(-clamp(e.beta - 50, -30, 30) * 0.3);
    };
    window.addEventListener("pointermove", onPointer);
    const DOE: any = (window as any).DeviceOrientationEvent;
    if (DOE && typeof DOE.requestPermission !== "function") window.addEventListener("deviceorientation", onOrient);
    (root.current as any).__orient = onOrient;
    return () => {
      ctx.revert();
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("deviceorientation", onOrient);
    };
  }, []);

  const open = async () => {
    if (busy.current) return;
    busy.current = true;
    onOpenStart(); // music starts inside the user gesture
    const DOE: any = (window as any).DeviceOrientationEvent;
    if (DOE && typeof DOE.requestPermission === "function") {
      DOE.requestPermission().then((r: string) => r === "granted" && window.addEventListener("deviceorientation", (root.current as any).__orient)).catch(() => {});
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const desk = window.matchMedia("(min-width: 900px)").matches; // trifold unfolds on desktop only
    const W = env.current!.offsetWidth, Hh = env.current!.offsetHeight, vh = window.innerHeight;
    const drop = vh * 0.95;

    gsap.killTweensOf(floatEl.current);
    gsap.to(floatEl.current, { y: 0, rotateZ: 0, duration: 0.6, ease: "power2.out" });
    gsap.to(tilt.current, { rotateX: 0, rotateY: 0, duration: 0.6, ease: "power2.out" });

    const tl = gsap.timeline({ defaults: { ease: "power2.inOut" }, onComplete: onDone });
    tl.to(hint.current, { opacity: 0, duration: 0.4 }, 0)
      .to(head.current, { opacity: 0, y: -12, duration: 1.2 }, 3.2)
      // seal presses in…
      .to(seal.current, { scale: 0.9, duration: 0.55, ease: "power2.out" }, 0)
      .to(sealShadow.current, { opacity: 0.15, scale: 0.8, duration: 0.55 }, 0)
      // …lifts with a growing shadow…
      .to(seal.current, { scale: 1.2, y: -20, rotate: -7, duration: 0.9, ease: "power2.out" }, 0.6)
      .to(sealShadow.current, { opacity: 0.55, scale: 1.55, x: 16, y: 30, duration: 0.9, ease: "power2.out" }, 0.6)
      // …and glides off-screen
      .to(seal.current, { x: W * 1.3, y: -Hh * 0.6, rotate: 28, opacity: 0, duration: 1.1, ease: "power2.in" }, 1.55)
      .to(sealShadow.current, { x: W * 1.3 + 20, y: -Hh * 0.5, opacity: 0, duration: 1.1, ease: "power2.in" }, 1.55)
      // flap opens 180° in 3D; z swaps behind the card past 90°
      .to(flapRot.current, { rotateX: 180, duration: 1.6, ease: "power2.inOut" }, 1.8)
      .set(flapZ.current, { z: -3 }, 2.6)
      // card slides out of the pocket
      .to(card.current, { y: -Hh * 0.78, duration: 1.3, ease: "power3.out" }, 3.15)
      // envelope drops away while the card settles to centre
      .to(env.current, { y: drop, rotateX: -12, duration: 1.25, ease: "power2.in" }, 4.1)
      .to(ground.current, { opacity: 0, duration: 0.8 }, 4.1)
      .to(card.current, {
        y: () => {
          const r = card.current!.getBoundingClientRect();
          return (gsap.getProperty(card.current!, "y") as number) + (vh * 0.5 - (r.top + r.height / 2)) - drop;
        },
        scale: () => (desk ? Math.min((innerWidth * 0.78) / (card.current!.offsetWidth * 2.04), (vh * 0.8) / card.current!.offsetHeight, 2.2) : 1.1),
        rotateX: 12, // cancel the envelope's drop-away tilt so the card ends flat
        duration: 1.25, ease: "power2.in",
      }, 4.1);
    if (desk) {
      tl.set([sideL.current, sideR.current], { z: 0 }, 5.3)
        .to(sideL.current, { rotateY: 0, duration: 1.15, ease: "power2.inOut" }, 5.35)
        .to(sideR.current, { rotateY: 0, duration: 1.15, ease: "power2.inOut" }, 5.35)
        .to(root.current, { opacity: 0, duration: 0.9, ease: "power1.inOut" }, 7.2);
    } else {
      tl.to(root.current, { opacity: 0, duration: 0.8, ease: "power1.inOut" }, 4.7);
    }
    if (reduce) tl.timeScale(2.2);
  };

  const sideStyle = { top: 0, height: "100%", width: "52%", backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" } as const;
  const frame = "1.5px solid #c8694b";
  const txt = "calc(var(--W) * .027)";

  return (
    <div ref={root} className="fixed inset-0 z-[100] overflow-hidden" style={{ background: "#0d0a06", ["--W" as any]: "min(88vw, 440px)" }}>
      {/* background photo: darkened only — no blur */}
      <Photo url={w.envelope_bg_url || w.cover_photo_url} className="absolute inset-0" style={{ filter: "brightness(.38) saturate(.9)" }} />
      <div className="absolute inset-0" style={{ background: "radial-gradient(90% 70% at 50% 45%, rgba(0,0,0,0) 0%, rgba(8,5,2,.55) 100%)" }} />

      <div className="relative z-[2] flex h-full flex-col items-center justify-between px-4 text-center" style={{ paddingTop: "max(6svh, 32px)", paddingBottom: "max(5svh, 26px)" }}>
        <div ref={head} className="flex flex-col items-center">
          <div className="foil f-moul km" style={{ fontSize: "clamp(18px, 5.2vw, 30px)" }}>{t.welcome}</div>
          <div className="f-script" style={{ color: "var(--foil-mid)", fontSize: "clamp(20px, 5.5vw, 30px)", lineHeight: 1.2 }}>{t.welcomeEn}</div>
        </div>

        <div className="env-persp" style={{ width: "var(--W)" }}>
          <div ref={ground} className="absolute left-1/2 -translate-x-1/2" style={{ bottom: "-7%", width: "92%", height: 26, background: "radial-gradient(closest-side, rgba(0,0,0,.6), transparent)", filter: "blur(6px)" }} />
          <div ref={floatEl} className="env3d">
            <div ref={tilt} className="env3d">
              <div ref={env} className="env3d" style={{ width: "var(--W)", height: "calc(var(--W) * .92)" }}>
                {/* back panel */}
                <div className="env-face paper-env" style={{ borderRadius: 3, boxShadow: "0 30px 50px -18px rgba(0,0,0,.7), 0 8px 18px rgba(0,0,0,.4)" }}>
                  <div className="absolute inset-0" style={{ background: "rgba(0,0,0,.18)", borderRadius: 3 }} />
                </div>

                {/* the card (centre panel of the trifold) */}
                <div ref={card} className="absolute paper-card" style={{ left: "4%", width: "92%", top: "4%", height: "86%", borderRadius: 4, transformStyle: "preserve-3d", boxShadow: "0 6px 18px rgba(0,0,0,.35)" }}>
                  <div className="absolute" style={{ inset: "3.5%", border: frame, borderRadius: 10, pointerEvents: "none" }} />
                  <Corners inset={5} size={64} />
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center" style={{ padding: "7% 9%", color: "var(--foil-end)" }}>
                    <div className="foil f-moul km" style={{ fontSize: "calc(var(--W) * .034)" }}>{t.welcome}</div>
                    <Monogram groom={gK} bride={bK} className="mono-km" size="calc(var(--W) * .0235)" />
                    <div className="km f-body" style={{ fontSize: "calc(var(--W) * .03)", marginTop: "calc(var(--W) * .012)" }}>{t.invited}</div>
                    {guest && <div className="km f-moul" style={{ fontSize: "calc(var(--W) * .034)", color: "var(--foil-mid)" }}>{guest}</div>}
                    <div className="f-serif" style={{ fontSize: "calc(var(--W) * .03)", letterSpacing: ".3em", marginTop: "calc(var(--W) * .01)", opacity: 0.9 }}>{dateStr}</div>
                  </div>

                  {/* left panel — programme (unfolds on desktop) */}
                  <div ref={sideL} className="absolute paper-card" style={{ ...sideStyle, right: "100%", clipPath: "polygon(0 4%, 6% 0, 40% 0, 48% 11%, 100% 11%, 100% 100%, 0 100%)", borderRadius: "14px 0 0 14px", boxShadow: "-6px 6px 18px rgba(0,0,0,.35)" }}>
                    <div className="absolute" style={{ inset: "3% 4% 4% 4%", border: frame, borderRadius: 12 }} />
                    <div className="absolute inset-0 text-left" style={{ padding: "16% 11% 8%", color: "var(--foil-end)", overflow: "hidden" }}>
                      <div className="foil f-moul km" style={{ fontSize: "calc(var(--W) * .036)" }}>{t.programme}</div>
                      <div style={{ marginTop: 6, display: "grid", gap: "calc(var(--W) * .012)" }}>
                        {w.schedule_json.map((it, i) => (
                          <div key={i} className="km" style={{ fontSize: txt, lineHeight: 1.6 }}>
                            <span className="f-serif" style={{ color: "var(--foil-mid)", fontWeight: 600 }}>{lang === "km" ? it.time_km : it.time_en}</span>
                            <div className="f-body">{lang === "km" ? it.title_km : it.title_en}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* right panel — venue map (unfolds on desktop) */}
                  <div ref={sideR} className="absolute paper-card" style={{ ...sideStyle, left: "100%", clipPath: "polygon(100% 4%, 94% 0, 60% 0, 52% 11%, 0 11%, 0 100%, 100% 100%)", borderRadius: "0 14px 14px 0", boxShadow: "6px 6px 18px rgba(0,0,0,.35)" }}>
                    <div className="absolute" style={{ inset: "3% 4% 4% 4%", border: frame, borderRadius: 12 }} />
                    <div className="absolute inset-0 text-center" style={{ padding: "18% 11% 8%", color: "var(--foil-end)" }}>
                      <MiniMap />
                      <div className="foil f-moul km" style={{ fontSize: "calc(var(--W) * .03)", marginTop: 8 }}>{w.venue_name_km}</div>
                      <div className="km f-body" style={{ fontSize: txt }}>{w.venue_address_km}</div>
                    </div>
                  </div>
                </div>

                {/* folded front pocket panels */}
                <div className="absolute inset-0 paper-env" style={{ clipPath: "polygon(0 0, 51% 57%, 0 100%)", transform: "translateZ(3px)" }}><div className="absolute inset-0 env-shade-l" /><div className="absolute inset-0" style={{ background: "rgba(0,0,0,.16)" }} /></div>
                <div className="absolute inset-0 paper-env" style={{ clipPath: "polygon(100% 0, 49% 57%, 100% 100%)", transform: "translateZ(3.2px)" }}><div className="absolute inset-0 env-shade-r" /><div className="absolute inset-0" style={{ background: "rgba(0,0,0,.16)" }} /></div>
                <div className="absolute inset-0 paper-env" style={{ clipPath: "polygon(0 100%, 50% 46%, 100% 100%)", transform: "translateZ(3.4px)" }}>
                  <div className="absolute inset-0 env-shade-b" /><div className="absolute inset-0" style={{ background: "rgba(0,0,0,.1)" }} />
                  {/* debossed corner ornaments */}
                  {[{ l: "3%", s: "scaleY(-1)" }, { r: "3%", s: "scale(-1,-1)" }].map((p, i) => (
                    <div key={i} className="absolute" style={{ bottom: "3%", left: p.l, right: p.r, width: "17%", transform: p.s, pointerEvents: "none" }}>
                      <Corner style={{ position: "absolute", inset: 0, width: "100%", height: "100%", color: "rgba(0,0,0,.28)", transform: "translate(1px,1px)" }} />
                      <Corner style={{ position: "absolute", inset: 0, width: "100%", height: "100%", color: "rgba(255,255,230,.32)" }} />
                    </div>
                  ))}
                </div>

                {/* scalloped flap with embossed vines + Khmer names */}
                <div ref={flapZ} className="absolute left-0 top-0 env3d" style={{ width: "100%", height: "60%" }}>
                  <div ref={flapRot} className="env3d" style={{ width: "100%", height: "100%", transformOrigin: "50% 0" }}>
                    <div className="env-face paper-env" style={{ clipPath: clip }}>
                      <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(255,255,255,.12), rgba(0,0,0,.08))" }} />
                      <FlapOrnament />
                      <div className="absolute left-1/2 flex -translate-x-1/2 justify-center" style={{ top: "2%", width: "100%" }}>
                        <Monogram groom={gK} bride={bK} className="mono-km" size="calc(var(--W) * .036)" />
                      </div>
                    </div>
                    <div className="env-face paper-cream" style={{ clipPath: clip, transform: "rotateX(180deg)" }}>
                      <div className="absolute inset-0" style={{ background: "linear-gradient(0deg, rgba(120,90,40,.22), rgba(255,255,255,0) 70%)" }} />
                    </div>
                  </div>
                </div>

                {/* wax seal */}
                <button ref={seal} onClick={open} aria-label={t.tap} className="absolute cursor-pointer border-0 bg-transparent p-0" style={{ left: "50%", top: "57%", width: "calc(var(--W) * .22)", height: "calc(var(--W) * .22)", marginLeft: "calc(var(--W) * -.11)", marginTop: "calc(var(--W) * -.125)", transform: "translateZ(8px)" }}>
                  <div ref={sealShadow} className="absolute" style={{ inset: "10% 4% -6% 8%", borderRadius: "50%", background: "rgba(20,10,0,.55)", filter: "blur(7px)", opacity: 0.4, zIndex: -1 }} />
                  <WaxSeal />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div ref={hint} className="flex flex-col items-center gap-3">
          {guest && (
            <div className="km" style={{ border: "1px solid color-mix(in srgb, var(--foil-mid) 60%, transparent)", borderRadius: 6, padding: "0 18px", background: "rgba(20,14,6,.45)" }}>
              <span className="f-body" style={{ color: "var(--foil-end)", fontSize: 13 }}>{t.dear} </span>
              <span className="foil f-moul" style={{ fontSize: 14 }}>{guest}</span>
            </div>
          )}
          <button onClick={open} className="km f-body flex items-center gap-3" style={{ background: "none", border: 0, color: "rgba(247,239,220,.75)", fontSize: 14, cursor: "pointer" }}>
            <i style={{ width: 34, height: 1, background: "rgba(247,239,220,.5)" }} />{t.tapSeal}<i style={{ width: 34, height: 1, background: "rgba(247,239,220,.5)" }} />
          </button>
        </div>
      </div>
    </div>
  );
}
