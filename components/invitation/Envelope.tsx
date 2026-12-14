"use client";
import { useEffect, useMemo, useRef } from "react";
import gsap from "gsap";
import { useInvite } from "./ctx";
import Photo from "./Photo";
import Monogram from "./Monogram";
import { Corners, Crest, WaxSeal, Divider } from "./Ornaments";
import { dateWords } from "@/lib/khmer";

/* ---- scalloped flap outline (computed in width-units so the scallops stay round) ---- */
const FLAP_H = 39.4; // 0.58 * envelope height (68 units tall for 100 wide)
const TIP_Y = 36;
function flapPolygon() {
  const pts: [number, number][] = [[0, 0], [100, 0]];
  const edge = (ax: number, ay: number, bx: number, by: number, nx: number, ny: number) => {
    const N = 7, S = 8, amp = 2.1, len = Math.hypot(nx, ny);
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

interface Props { onOpenStart: () => void; onDone: () => void }

export default function Envelope({ onOpenStart, onDone }: Props) {
  const { w, lang, t, guest } = useInvite();
  const root = useRef<HTMLDivElement>(null);
  const floatEl = useRef<HTMLDivElement>(null);
  const tilt = useRef<HTMLDivElement>(null);
  const env = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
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
  const dw = dateWords(w.wedding_date_iso, lang);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = gsap.context(() => {
      gsap.set(flapZ.current, { z: 4 });
      gsap.set(card.current, { z: 2 });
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
    onOpenStart(); // starts music inside the user gesture
    const DOE: any = (window as any).DeviceOrientationEvent;
    if (DOE && typeof DOE.requestPermission === "function") {
      // iOS: allow gyro tilt on the next interaction; never block the animation on it
      DOE.requestPermission().then((r: string) => r === "granted" && window.addEventListener("deviceorientation", (root.current as any).__orient)).catch(() => {});
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const W = env.current!.offsetWidth, H = env.current!.offsetHeight, vh = window.innerHeight;
    const drop = vh * 0.95;

    gsap.killTweensOf(floatEl.current);
    gsap.to(floatEl.current, { y: 0, rotateZ: 0, duration: 0.6, ease: "power2.out" });
    gsap.to(tilt.current, { rotateX: 0, rotateY: 0, duration: 0.6, ease: "power2.out" });

    const tl = gsap.timeline({ defaults: { ease: "power2.inOut" }, onComplete: onDone });
    tl.to(hint.current, { opacity: 0, duration: 0.4 }, 0)
      .to(head.current, { opacity: 0, y: -12, duration: 1.2 }, 3.2)
      // 1 · seal presses in…
      .to(seal.current, { scale: 0.9, duration: 0.55, ease: "power2.out" }, 0)
      .to(sealShadow.current, { opacity: 0.15, scale: 0.8, duration: 0.55 }, 0)
      // 2 · …lifts with a growing shadow…
      .to(seal.current, { scale: 1.2, y: -20, rotate: -7, duration: 0.9, ease: "power2.out" }, 0.6)
      .to(sealShadow.current, { opacity: 0.55, scale: 1.55, x: 16, y: 30, duration: 0.9, ease: "power2.out" }, 0.6)
      // 3 · …and glides off-screen
      .to(seal.current, { x: W * 1.3, y: -H * 0.6, rotate: 28, opacity: 0, duration: 1.1, ease: "power2.in" }, 1.55)
      .to(sealShadow.current, { x: W * 1.3 + 20, y: -H * 0.5, opacity: 0, duration: 1.1, ease: "power2.in" }, 1.55)
      // 4 · flap opens 180° in 3D; z swaps behind the card past 90°
      .to(flapRot.current, { rotateX: 180, duration: 1.6, ease: "power2.inOut" }, 1.8)
      .set(flapZ.current, { z: -3 }, 2.6)
      // 5 · card slides out of the pocket
      .to(card.current, { y: -H * 0.74, duration: 1.3, ease: "power3.out" }, 3.15)
      // 6 · envelope drops away while the card settles to centre
      .to(env.current, { y: drop, rotateX: -12, duration: 1.25, ease: "power2.in" }, 4.1)
      .to(ground.current, { opacity: 0, duration: 0.8 }, 4.1)
      .to(card.current, {
        y: () => {
          const r = card.current!.getBoundingClientRect();
          return (gsap.getProperty(card.current!, "y") as number) + (vh * 0.5 - (r.top + r.height / 2)) - drop;
        },
        scale: 1.1, duration: 1.25, ease: "power2.in",
      }, 4.1)
      // 7 · crossfade into the cover
      .to(root.current, { opacity: 0, duration: 0.8, ease: "power1.inOut" }, 4.7);
    if (reduce) tl.timeScale(2.2);
  };

  const guestLine = guest ? `${t.dear} ${guest}` : "";

  return (
    <div ref={root} className="fixed inset-0 z-[100] overflow-hidden" style={{ background: "#0d0a06", ["--W" as any]: "min(88vw, 440px)" }}>
      <Photo url={w.envelope_bg_url || w.cover_photo_url} className="absolute" style={{ inset: "-6%", filter: "blur(14px) brightness(.42) saturate(.9)" }} />
      <div className="absolute inset-0" style={{ background: "radial-gradient(90% 70% at 50% 45%, rgba(0,0,0,0) 0%, rgba(8,5,2,.65) 100%)" }} />

      <div className="relative z-[2] flex h-full flex-col items-center justify-between px-4 text-center" style={{ paddingTop: "max(7svh, 36px)", paddingBottom: "max(6svh, 30px)" }}>
        <div ref={head} className="flex flex-col items-center">
          <div className="foil f-moul km" style={{ fontSize: "clamp(16px, 4.8vw, 26px)" }}>{t.welcome}</div>
          <div className="f-serif" style={{ color: "var(--foil-end)", letterSpacing: ".34em", textTransform: "uppercase", fontSize: 11, opacity: 0.85, marginTop: 2 }}>{t.welcomeEn}</div>
          <Divider className="mt-2" style={{ width: 150 }} />
        </div>

        <div className="env-persp" style={{ width: "var(--W)" }}>
          <div ref={ground} className="absolute left-1/2 -translate-x-1/2" style={{ bottom: "-9%", width: "92%", height: 26, background: "radial-gradient(closest-side, rgba(0,0,0,.6), transparent)", filter: "blur(6px)" }} />
          <div ref={floatEl} className="env3d">
            <div ref={tilt} className="env3d">
              <div ref={env} className="env3d" style={{ width: "var(--W)", height: "calc(var(--W) * .68)" }}>
                {/* back panel */}
                <div className="env-face paper-dark" style={{ borderRadius: 3, boxShadow: "0 30px 50px -18px rgba(0,0,0,.65), 0 8px 18px rgba(0,0,0,.35)" }} />

                {/* inner card */}
                <div ref={card} className="absolute paper-cream" style={{ left: "4%", width: "92%", top: "5%", height: "88%", borderRadius: 3, boxShadow: "0 1px 0 rgba(255,255,255,.7) inset, 0 4px 14px rgba(0,0,0,.25)", transformStyle: "flat" }}>
                  <Corners inset={6} size={44} />
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center" style={{ color: "var(--deep)", padding: "6% 8%" }}>
                    <Crest style={{ width: "13%", color: "var(--foil-start)" }} />
                    <div className="foil foil-l f-moul km" style={{ fontSize: "calc(var(--W) * .036)" }}>{t.welcome}</div>
                    <Monogram groom={w.groom_short_en} bride={w.bride_short_en} size="calc(var(--W) * .02)" light />
                    <div className="f-script" style={{ fontSize: "calc(var(--W) * .058)", color: "var(--deep)", lineHeight: 1.1, marginTop: "calc(var(--W) * .01)" }}>{w.groom_short_en.toLowerCase().replace(/^./, (c) => c.toUpperCase())} &amp; {w.bride_short_en.toLowerCase().replace(/^./, (c) => c.toUpperCase())}</div>
                    <div className="f-serif" style={{ fontSize: "calc(var(--W) * .028)", letterSpacing: ".2em", marginTop: 4 }}>{dw.day} {dw.month.toUpperCase()} {dw.year}</div>
                    {guestLine && <div className="km f-body" style={{ fontSize: "calc(var(--W) * .03)", marginTop: 6, color: "var(--foil-start)" }}>{guestLine}</div>}
                  </div>
                </div>

                {/* folded front pocket panels */}
                <div className="absolute inset-0 paper" style={{ clipPath: "polygon(0 0, 52% 56%, 0 100%)", transform: "translateZ(3px)" }}><div className="absolute inset-0 env-shade-l" /></div>
                <div className="absolute inset-0 paper" style={{ clipPath: "polygon(100% 0, 48% 56%, 100% 100%)", transform: "translateZ(3.2px)" }}><div className="absolute inset-0 env-shade-r" /></div>
                <div className="absolute inset-0 paper" style={{ clipPath: "polygon(0 100%, 50% 44%, 100% 100%)", transform: "translateZ(3.4px)" }}><div className="absolute inset-0 env-shade-b" /></div>

                {/* scalloped flap */}
                <div ref={flapZ} className="absolute left-0 top-0 env3d" style={{ width: "100%", height: "58%" }}>
                  <div ref={flapRot} className="env3d" style={{ width: "100%", height: "100%", transformOrigin: "50% 0" }}>
                    <div className="env-face paper" style={{ clipPath: clip }}>
                      <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(255,255,255,.18), rgba(70,50,15,.1))" }} />
                      <div className="absolute left-1/2 -translate-x-1/2 flex justify-center" style={{ top: "7%", width: "100%" }}>
                        <Monogram groom={w.groom_short_en} bride={w.bride_short_en} size="calc(var(--W) * .022)" light />
                      </div>
                    </div>
                    <div className="env-face paper-cream" style={{ clipPath: clip, transform: "rotateX(180deg)" }}>
                      <div className="absolute inset-0" style={{ background: "linear-gradient(0deg, rgba(120,90,40,.22), rgba(255,255,255,0) 70%)" }} />
                    </div>
                  </div>
                </div>

                {/* wax seal */}
                <button ref={seal} onClick={open} aria-label={t.tap} className="absolute cursor-pointer border-0 bg-transparent p-0" style={{ left: "50%", top: "58%", width: "calc(var(--W) * .22)", height: "calc(var(--W) * .22)", marginLeft: "calc(var(--W) * -.11)", marginTop: "calc(var(--W) * -.125)", transform: "translateZ(8px)" }}>
                  <div ref={sealShadow} className="absolute" style={{ inset: "10% 4% -6% 8%", borderRadius: "50%", background: "rgba(20,10,0,.55)", filter: "blur(7px)", opacity: 0.4, zIndex: -1 }} />
                  <WaxSeal />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div ref={hint} className="flex flex-col items-center gap-2">
          {guest && (
            <div className="km" style={{ border: "1px solid color-mix(in srgb, var(--foil-mid) 60%, transparent)", borderRadius: 4, padding: "0 18px", background: "rgba(20,14,6,.4)", backdropFilter: "blur(4px)" }}>
              <span className="f-body" style={{ color: "var(--foil-end)", fontSize: 13 }}>{t.dear} </span>
              <span className="foil f-moul" style={{ fontSize: 14 }}>{guest}</span>
            </div>
          )}
          <button onClick={open} className="pill-btn km" style={{ height: 38, fontFamily: "var(--f-body)", letterSpacing: 0, padding: "0 20px" }}>{t.tap}</button>
        </div>
      </div>
    </div>
  );
}
