"use client";
import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { useInvite } from "./ctx";
import Photo from "./Photo";
import { GALLERY_RATIOS, galleryRatio, posAt, posCss } from "@/lib/pos";
import Monogram from "./Monogram";
import { SectionTitle } from "./bits";
import { Corners, Crest, Divider } from "./Ornaments";
import { dateWords } from "@/lib/khmer";

const css = (n: string) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();

/* ───────────── 7 · Love story ───────────── */
export function LoveStory() {
  const { w, lang, t } = useInvite();
  const sec = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const dusk = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mm = gsap.matchMedia();
    const to = css("--cream");
    mm.add("(min-width: 900px)", () => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: sec.current, start: "top top", end: () => "+=" + (track.current!.scrollWidth - window.innerWidth * 0.4), pin: true, scrub: 0.8, invalidateOnRefresh: true } });
      tl.to(track.current, { x: () => -(track.current!.scrollWidth - window.innerWidth + 120), ease: "none" }, 0)
        .to(dusk.current, { opacity: 1, ease: "none" }, 0)
        .to(head.current, { color: to, ease: "none" }, 0);
    });
    mm.add("(max-width: 899px)", () => {
      gsap.to(dusk.current, { opacity: 1, ease: "none", scrollTrigger: { trigger: sec.current, start: "top 75%", end: "bottom 45%", scrub: true } });
      gsap.to(head.current, { color: to, ease: "none", scrollTrigger: { trigger: sec.current, start: "top 60%", end: "bottom 50%", scrub: true } });
    });
    return () => mm.revert();
  }, [w.love_story_json.length]);

  return (
    <section ref={sec} className="section story-sec" style={{ padding: "clamp(72px,12vw,110px) 0", minHeight: "100svh", justifyContent: "center", background: "linear-gradient(180deg, #f6e9c8, #efdcae)" }}>
      <div ref={dusk} className="absolute inset-0" style={{ opacity: 0, background: "linear-gradient(180deg, #3a2748 0%, #6a3b4e 55%, #c2724f 120%)" }} />
      <div ref={head} style={{ color: "var(--deep)", position: "relative", zIndex: 2 }} className="w-full">
        <SectionTitle light>{t.story}</SectionTitle>
      </div>
      <div className="relative z-[2] w-full">
        <div ref={track} className="story-snap md:!flex md:!overflow-visible md:!px-[10vw]" style={{ width: "max-content", minWidth: "100%", gap: 28 } as any}>
          {w.love_story_json.map((s, i) => (
            <figure key={i} className="m-0 shrink-0 md:!w-[340px]" style={{ background: "var(--cream)", padding: 10, borderRadius: 4, boxShadow: "0 24px 40px -20px rgba(0,0,0,.55)", transform: `rotate(${i % 2 ? 1.2 : -1.2}deg)`, color: "var(--deep)" }}>
              <Photo url={s.image_url} pos={s.pos} style={{ aspectRatio: "4 / 5" }} />
              <figcaption className="km f-body px-2 py-3 text-center" style={{ fontSize: 14.5 }}>{lang === "km" ? s.caption_km : s.caption_en}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────── 8 · Candlelight blessing ───────────── */
const LOTUS = `<svg viewBox="0 0 64 56" width="64" height="56"><defs><radialGradient id="lg" cx="50%" cy="70%" r="60%"><stop offset="0" stop-color="#fff6d0"/><stop offset=".6" stop-color="#ffc765"/><stop offset="1" stop-color="#e48a2c"/></radialGradient></defs>
<path d="M32 50C16 48 4 38 2 26c10 0 18 4 22 11C25 26 28 16 32 6c4 10 7 20 8 31 4-7 12-11 22-11-2 12-14 22-30 24z" fill="url(#lg)" stroke="#fff0c0" stroke-width="1"/>
<ellipse cx="32" cy="50" rx="24" ry="4" fill="rgba(255,190,90,.45)"/></svg>`;

export function Candle() {
  const { w, t } = useInvite();
  const box = useRef<HTMLDivElement>(null);
  const onDown = (e: React.PointerEvent) => {
    const el = box.current!, r = el.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    for (let i = 0; i < 3; i++) {
      const d = document.createElement("div");
      d.className = "ripple"; d.style.left = x + "px"; d.style.top = y + "px"; d.style.width = d.style.height = "60px";
      el.appendChild(d);
      gsap.fromTo(d, { scale: 0, opacity: 0.9 }, { scale: 6 + i * 2, opacity: 0, duration: 2.6, delay: i * 0.35, ease: "power2.out", onComplete: () => d.remove() });
    }
    const l = document.createElement("div");
    l.className = "lantern"; l.style.left = x + "px"; l.style.top = y + "px"; l.innerHTML = LOTUS;
    el.appendChild(l);
    const sway = gsap.utils.random(-50, 50);
    gsap.timeline({ onComplete: () => l.remove() })
      .fromTo(l, { scale: 0.3, opacity: 0 }, { scale: 1, opacity: 1, duration: 1, ease: "power2.out" }, 0)
      .to(l, { y: -(y + 90), duration: 9, ease: "power1.in" }, 0.2)
      .to(l, { x: sway, duration: 9, ease: "sine.inOut" }, 0.2)
      .to(l, { opacity: 0, duration: 2.2 }, 7);
  };
  return (
    <section className="relative flex w-full select-none flex-col items-center justify-between overflow-hidden text-center" style={{ minHeight: "100svh", color: "var(--foil-end)" }}>
      <div ref={box} onPointerDown={onDown} className="absolute inset-0 cursor-pointer" style={{ touchAction: "manipulation" }}>
        <Photo url={w.candlelight_photo_url} pos={w.palette_json.pos?.candle} className="absolute inset-0" />
        <div className="absolute inset-0 pointer-events-none" style={{ background: "linear-gradient(180deg, rgba(8,5,2,.78), rgba(8,5,2,.35) 45%, rgba(8,5,2,.72))" }} />
        <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(60% 40% at 50% 80%, rgba(255,170,70,.22), transparent)", animation: "glow 4s ease-in-out infinite" }} />
        <style>{`@keyframes glow{0%,100%{opacity:.7}50%{opacity:1}}`}</style>
      </div>
      <div className="pointer-events-none relative z-[2] px-6" style={{ paddingTop: "max(80px, 12svh)" }}>
        <SectionTitle>{t.candle}</SectionTitle>
      </div>
      <div className="pointer-events-none relative z-[2] px-6 pb-14">
        <div className="km f-body" style={{ fontSize: 14, opacity: 0.9 }}>{t.candleHint}</div>
        <div className="scroll-cue mt-2" style={{ fontSize: 22 }}>✦</div>
      </div>
    </section>
  );
}

/* ───────────── 9 · Gallery + lightbox ───────────── */
function Lightbox({ urls, start, onClose }: { urls: string[]; start: number; onClose: () => void }) {
  const [i, setI] = useState(start);
  const [z, setZ] = useState({ s: 1, x: 0, y: 0 });
  const [dx, setDx] = useState(0);
  const pts = useRef(new Map<number, { x: number; y: number }>());
  const g = useRef({ d0: 0, s0: 1, x0: 0, y0: 0, px: 0, py: 0, moved: false, last: 0 });
  const go = (n: number) => { setI((i + n + urls.length) % urls.length); setZ({ s: 1, x: 0, y: 0 }); };
  useEffect(() => {
    const k = (e: KeyboardEvent) => (e.key === "Escape" ? onClose() : e.key === "ArrowRight" ? go(1) : e.key === "ArrowLeft" && go(-1));
    window.addEventListener("keydown", k);
    const prev = document.documentElement.style.overflow; document.documentElement.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.documentElement.style.overflow = prev; };
  });
  const dist = () => { const [a, b] = Array.from(pts.current.values()); return Math.hypot(a.x - b.x, a.y - b.y); };
  const down = (e: React.PointerEvent) => {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const s = g.current; s.moved = false;
    if (pts.current.size === 2) { s.d0 = dist(); s.s0 = z.s; } else { s.px = e.clientX; s.py = e.clientY; s.x0 = z.x; s.y0 = z.y; }
  };
  const move = (e: React.PointerEvent) => {
    if (!pts.current.has(e.pointerId)) return;
    pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const s = g.current;
    if (pts.current.size === 2) { s.moved = true; setZ((p) => ({ ...p, s: Math.min(4, Math.max(1, (s.s0 * dist()) / s.d0)) })); return; }
    const ddx = e.clientX - s.px, ddy = e.clientY - s.py;
    if (Math.abs(ddx) + Math.abs(ddy) > 6) s.moved = true;
    if (z.s > 1) setZ((p) => ({ ...p, x: s.x0 + ddx, y: s.y0 + ddy })); else setDx(ddx);
  };
  const up = (e: React.PointerEvent) => {
    const s = g.current; pts.current.delete(e.pointerId);
    if (pts.current.size) return;
    if (z.s === 1 && Math.abs(dx) > 60) go(dx < 0 ? 1 : -1);
    else if (!s.moved) { const now = Date.now(); if (now - s.last < 300) setZ(z.s > 1 ? { s: 1, x: 0, y: 0 } : { s: 2.4, x: 0, y: 0 }); s.last = now; }
    setDx(0);
    if (z.s < 1.02) setZ({ s: 1, x: 0, y: 0 });
  };
  return (
    <div data-lenis-prevent className="fixed inset-0 z-[200] flex items-center justify-center" style={{ background: "rgba(8,5,2,.96)", touchAction: "none" }} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
      <img src={urls[i]} alt="" draggable={false} style={{ maxWidth: "100vw", maxHeight: "100svh", objectFit: "contain", transform: `translate(${z.x + dx}px, ${z.y}px) scale(${z.s})`, transition: pts.current.size ? "none" : "transform .25s", userSelect: "none" }} />
      <button className="pill-btn" style={{ position: "absolute", top: "max(14px, env(safe-area-inset-top))", right: 14 }} onPointerDown={(e) => e.stopPropagation()} onClick={onClose} aria-label="close">✕</button>
      <div style={{ position: "absolute", bottom: 18, color: "#fff", font: "12px var(--f-serif)", letterSpacing: ".2em" }}>{i + 1} / {urls.length}</div>
      {urls.length > 1 && (
        <>
          <button className="pill-btn hidden md:flex" style={{ position: "absolute", left: 14 }} onPointerDown={(e) => e.stopPropagation()} onClick={() => go(-1)}>‹</button>
          <button className="pill-btn hidden md:flex" style={{ position: "absolute", right: 14 }} onPointerDown={(e) => e.stopPropagation()} onClick={() => go(1)}>›</button>
        </>
      )}
    </div>
  );
}
export function Gallery() {
  const { w, t } = useInvite();
  const [open, setOpen] = useState<number | null>(null);
  const urls = w.gallery_urls;
  const ratios = GALLERY_RATIOS;
  return (
    <section className="section paper-cream" style={{ color: "var(--deep)" }}>
      <div className="section-inner" style={{ maxWidth: 900 }}>
        <SectionTitle light>{t.gallery}</SectionTitle>
        <div className="masonry">
          {urls.length
            ? urls.map((u, i) => (
                <button key={u + i} data-pop onClick={() => setOpen(i)} className="cursor-zoom-in border-0 bg-transparent p-0" style={{ borderRadius: 3, overflow: "hidden", boxShadow: "0 10px 24px -14px rgba(60,40,10,.6)" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={u} alt="" loading="lazy" style={{ display: "block", width: "100%", aspectRatio: galleryRatio(i), objectFit: "cover", objectPosition: posCss(posAt(w.gallery_pos, i)) }} />
                </button>
              ))
            : ratios.map((r, i) => <Photo key={i} style={{ aspectRatio: r, borderRadius: 3, opacity: 0.85 }} />)}
        </div>
      </div>
      {open !== null && <Lightbox urls={urls} start={open} onClose={() => setOpen(null)} />}
    </section>
  );
}

/* ───────────── 10 · Venue & map ───────────── */
function buildIcs(w: ReturnType<typeof useInvite>["w"]) {
  const fmt = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const s = new Date(w.wedding_date_iso), e = new Date(s.getTime() + 5 * 36e5);
  const esc = (x: string) => x.replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n");
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Wedding Invitation//KM", "BEGIN:VEVENT", `UID:${w.slug}-${s.getTime()}@invitation`, `DTSTAMP:${fmt(new Date())}`, `DTSTART:${fmt(s)}`, `DTEND:${fmt(e)}`,
    `SUMMARY:${esc(`Wedding of ${w.groom_short_en} & ${w.bride_short_en}`)}`, `LOCATION:${esc(`${w.venue_name_km} ${w.venue_address_km}`)}`, `DESCRIPTION:${esc(`${w.groom_name_km} & ${w.bride_name_km}`)}`,
    "BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", "DESCRIPTION:Wedding tomorrow", "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
}
export function Venue() {
  const { w, t } = useInvite();
  const { google_maps_lat: lat, google_maps_lng: lng } = w;
  const hasMap = lat != null && lng != null;
  const link = w.google_maps_url || (hasMap ? `https://www.google.com/maps?q=${lat},${lng}` : `https://www.google.com/maps?q=${encodeURIComponent(w.venue_address_km)}`);
  const saveIcs = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([buildIcs(w)], { type: "text/calendar;charset=utf-8" }));
    a.download = `${w.slug}.ics`; document.body.appendChild(a); a.click(); a.remove();
  };
  return (
    <section className="section paper" style={{ color: "var(--deep)" }}>
      <div className="section-inner">
        <Crest style={{ width: 54, margin: "0 auto", color: "var(--foil-start)" }} />
        <SectionTitle light>{t.venue}</SectionTitle>
        <div data-r className="km f-moul" style={{ fontSize: "clamp(15px, 4.4vw, 19px)" }}>{w.venue_name_km}</div>
        <div data-r className="km f-body mb-5" style={{ fontSize: 14.5 }}>{w.venue_address_km}</div>
        <div data-pop className="relative overflow-hidden" style={{ borderRadius: 6, border: "1px solid var(--foil-start)", padding: 5, background: "var(--cream)" }}>
          {hasMap ? (
            <iframe title="map" loading="lazy" referrerPolicy="no-referrer-when-downgrade" src={`https://maps.google.com/maps?q=${lat},${lng}&output=embed`} style={{ width: "100%", height: 280, border: 0, display: "block" }} />
          ) : (
            <Photo style={{ height: 220 }} />
          )}
        </div>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <a className="btn" href={link} target="_blank" rel="noopener noreferrer">📍 {t.openMap}</a>
          <button className="btn ghost" onClick={saveIcs}>🗓 {t.saveCal}</button>
        </div>
      </div>
    </section>
  );
}

/* ───────────── 11 · Gift ───────────── */
async function saveImage(url: string, name: string) {
  try {
    const b = await (await fetch(url)).blob();
    const a = document.createElement("a");
    a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  } catch { window.open(url, "_blank"); }
}
export function Gift() {
  const { w, t } = useInvite();
  const qrs = [{ label: "ABA", url: w.khqr_aba_url }, { label: "ACLEDA", url: w.khqr_acleda_url }];
  return (
    <section className="section paper-cream" style={{ color: "var(--deep)" }}>
      <div className="section-inner">
        <SectionTitle light>{t.gift}</SectionTitle>
        <div data-r className="km f-body mb-6" style={{ fontSize: 14 }}>{t.giftNote}</div>
        <div className="grid grid-cols-2 gap-3">
          {qrs.map((q) => (
            <div key={q.label} data-pop className="flex flex-col items-center rounded-md p-2" style={{ background: "#fff", border: "1px solid var(--foil-start)", boxShadow: "0 14px 28px -18px rgba(60,40,10,.6)" }}>
              <div className="f-serif mb-1" style={{ letterSpacing: ".2em", fontWeight: 600, fontSize: 13 }}>{q.label} · KHQR</div>
              {q.url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={q.url} alt={`${q.label} KHQR`} style={{ width: "100%", height: "auto", display: "block" }} />
              ) : (
                <div className="flex w-full items-center justify-center" style={{ aspectRatio: "3/4", background: "repeating-conic-gradient(#ece3cc 0 25%, #fff 0 50%) 0 0/18px 18px", opacity: 0.7, fontSize: 12 }}>QR</div>
              )}
              {q.url && <button className="btn mt-2 !px-3 !py-2 km" style={{ fontSize: 12 }} onClick={() => saveImage(q.url!, `${q.label}-khqr.png`)}>⬇ {t.saveQr}</button>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────── 12 · Thank you & share ───────────── */
export function ThankYou() {
  const { w, lang, t } = useInvite();
  const ref = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    const ctx = gsap.context(() => {
      const flames = gsap.utils.toArray<HTMLElement>(".ty-flame");
      gsap.set(flames, { scale: 0, opacity: 0, transformOrigin: "50% 100%" });
      gsap.to(flames, { scale: 1, opacity: 1, duration: 0.9, ease: "back.out(2)", stagger: 0.45, scrollTrigger: { trigger: ref.current, start: "top 60%", once: true } });
    }, ref);
    return () => ctx.revert();
  }, []);
  const [base, setBase] = useState("");
  const [mobile, setMobile] = useState(false);
  useEffect(() => { setBase(location.origin + location.pathname); setMobile(/Android|iPhone|iPad/i.test(navigator.userAgent)); }, []);
  const url = () => base;
  const text = `${w.groom_name_km} & ${w.bride_name_km}`;
  const links = [
    ["Telegram", () => `https://t.me/share/url?url=${encodeURIComponent(url())}&text=${encodeURIComponent(text)}`],
    ["Messenger", () => (mobile ? `fb-messenger://share?link=${encodeURIComponent(url())}` : `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url())}`)],
    ["Facebook", () => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url())}`],
  ] as const;
  const copy = async () => { try { await navigator.clipboard.writeText(url()); } catch { /* ignore */ } setCopied(true); setTimeout(() => setCopied(false), 1800); };
  const dw = dateWords(w.wedding_date_iso, lang);
  return (
    <section ref={ref} className="section" style={{ background: "linear-gradient(180deg, #14100a, #0a0703)", color: "var(--foil-end)", paddingBottom: 56 }}>
      <div className="section-inner">
        <div className="mb-6 flex items-end justify-center gap-5">
          {[28, 40, 34, 44, 30].map((h, i) => (
            <svg key={i} width="22" height={h + 26} viewBox={`0 0 22 ${h + 26}`} aria-hidden>
              <g className="ty-flame"><path className="flame" d="M11 2C6 9 5 13 11 18c6-5 5-9 0-16z" fill="#ffd27a" /><path d="M11 9c-2 3-2 5 0 7 2-2 2-4 0-7z" fill="#fff4cf" /></g>
              <rect x="6" y="20" width="10" height={h + 6} rx="1.5" fill="var(--foil-mid)" opacity=".9" />
              <rect x="6" y="20" width="4" height={h + 6} fill="#fff" opacity=".18" />
            </svg>
          ))}
        </div>
        <h2 data-clip className="km f-moul m-0" style={{ fontSize: "clamp(26px, 8vw, 44px)" }}><span className="foil">{t.thanks}</span></h2>
        <div data-r className="my-4 flex justify-center"><Monogram groom={w.groom_short_en} bride={w.bride_short_en} size={14} /></div>
        <div data-r className="f-serif" style={{ letterSpacing: ".22em", textTransform: "uppercase", fontSize: 12, opacity: 0.8 }}>{dw.day} {dw.month} {dw.year}</div>
        <Divider className="mx-auto my-6" style={{ width: 180 }} />
        <div data-r className="km f-body mb-3" style={{ fontSize: 13, opacity: 0.85 }}>{t.share}</div>
        <div data-r className="flex flex-wrap justify-center gap-2">
          {links.map(([n, f]) => (
            <a key={n} className="pill-btn" style={{ height: 40, padding: "0 18px" }} href={f()} target="_blank" rel="noopener noreferrer">{n}</a>
          ))}
          <button className="pill-btn km" style={{ height: 40, padding: "0 18px", fontFamily: "var(--f-body)", letterSpacing: 0 }} onClick={copy}>{copied ? t.copied : t.copy}</button>
        </div>
      </div>
    </section>
  );
}

/* ───────────── Dress code (Velvet Folio template) ───────────── */
export function DressCode() {
  const { lang } = useInvite();
  const km = lang === "km";
  const sw: [string, string, string][] = [["#4b2f22", "ត្នោតកំណាត់ទុំ", "Brown velvet"], ["#6b7340", "បៃតងអូលីវ", "Olive"], ["#f1e7d3", "ពណ៌ភ្លុក", "Ivory"], ["#d8be8b", "ពណ៌សាំបាញ៉ែ", "Champagne"]];
  return (
    <section className="section paper-cream" style={{ color: "var(--deep)" }}>
      <div className="section-inner" style={{ maxWidth: 520 }}>
        <SectionTitle light>{km ? "ពណ៌សម្លៀកបំពាក់" : "Colours of our evening"}</SectionTitle>
        <div data-r className="dress-tray">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/img/tray.webp" alt="" draggable={false} className="dress-tray-img" />
          <div className="dress-tray-in">
            {sw.map(([c, k, e]) => (
              <div key={c} className="flex flex-col items-center gap-1.5">
                <i className="dress-sw" style={{ background: c }} />
                <span className="km f-body" style={{ fontSize: 11.5, color: "#2b2b2b" }}>{km ? k : e}</span>
              </div>
            ))}
          </div>
        </div>
        <p data-r className="km f-body mt-6" style={{ fontSize: 15, textWrap: "pretty" } as any}>
          {km ? "យើងខ្ញុំសូមអញ្ជើញភ្ញៀវទាំងអស់ស្លៀកពាក់តាមពណ៌ខាងលើ។ សូមជៀសវាងពណ៌ស និងពណ៌ខ្មៅទាំងស្រុង។" : "We would love our guests to dress in these tones. Please avoid all-white and all-black outfits."}
        </p>
      </div>
    </section>
  );
}
