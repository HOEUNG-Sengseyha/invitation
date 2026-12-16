"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Lang, Wedding } from "@/lib/types";
import { normalizeWedding } from "@/lib/defaults";
import { createClient, hasSupabase } from "@/lib/supabase/client";
import { gsap, ScrollTrigger, setupProgramme, setupReveals } from "@/lib/gsap";
import { Ctx, dictFor, type Rsvp } from "./ctx";
import Envelope from "./Envelope";
import VelvetEntry from "./VelvetEntry";
import VelvetHero from "./VelvetHero";
import Cover from "./Cover";
import TopBar from "./TopBar";
import { FormalInvitation, Couple, Countdown, Programme } from "./Sections1";
import { LoveStory, Candle, Gallery, Venue, DressCode, Gift, ThankYou } from "./Sections2";
import RsvpSection from "./Rsvp";
import WishesSection from "./Wishes";

export default function InvitationApp({ wedding, preview = false }: { wedding: Wedding; preview?: boolean }) {
  const [w, setW] = useState(wedding);
  const [lang, setLang] = useState<Lang>("km");
  const [guest, setGuest] = useState("");
  const [code, setCode] = useState("");
  const [rsvp, setRsvp] = useState<Rsvp | null>(null);
  const [opened, setOpened] = useState(preview);
  const [showEnv, setShowEnv] = useState(!preview);
  const [muted, setMuted] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const main = useRef<HTMLElement>(null);

  // personalised guest name: ?to= or ?guest=
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const raw = (q.get("to") || q.get("guest") || "").trim().slice(0, 120);
    const isCode = /^[A-Za-z0-9]{8}$/.test(raw);
    setGuest(isCode ? "" : raw); // looks like a short code → wait for lookup
    if (isCode && !preview && hasSupabase()) {
      createClient().rpc("guest_open", { p_code: raw }).then(({ data }) => {
        const d = data as { name?: string; rsvp?: "coming" | "declined" | null; party?: number } | null;
        if (d && typeof d === "object") {
          setCode(raw); setGuest(d.name || ""); if (d.rsvp) setRsvp({ status: d.rsvp, party: d.party || 1 });
        } else setGuest(raw);
      });
    }
  }, [preview]);

  // live preview from /admin (iframe + postMessage)
  useEffect(() => {
    if (!preview) return;
    const on = (e: MessageEvent) => {
      if (e.origin === location.origin && e.data?.type === "wedding-draft") setW(normalizeWedding(e.data.data));
    };
    window.addEventListener("message", on);
    window.parent?.postMessage({ type: "preview-ready" }, location.origin);
    return () => window.removeEventListener("message", on);
  }, [preview]);

  useEffect(() => { document.documentElement.lang = lang === "km" ? "km" : "en"; }, [lang]);

  // lock scroll behind the envelope
  useEffect(() => {
    document.documentElement.style.overflow = opened ? "" : "hidden";
    if (!opened) window.scrollTo(0, 0);
    return () => { document.documentElement.style.overflow = ""; };
  }, [opened]);

  // palette → CSS variables
  const p = w.palette_json;
  const vars = useMemo(
    () => ({ "--paper": p.paper, "--deep": p.deep, "--foil-start": p.foil_start, "--foil-mid": p.foil_mid, "--foil-end": p.foil_end, "--cream": p.cream, "--accent": p.accent, "--env": p.envelope || "#6f7f4a" }) as React.CSSProperties,
    [p]
  );
  useEffect(() => {
    // expose on <html> too: gallery lightbox, tweens reading CSS vars
    Object.entries(vars).forEach(([k, v]) => document.documentElement.style.setProperty(k, String(v)));
  }, [vars]);

  // scroll choreography (after open)
  useEffect(() => {
    if (!opened || !main.current) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let lenis: any, raf = 0;
    const desktop = matchMedia("(hover: hover) and (pointer: fine)").matches;
    (async () => {
      if (desktop && !reduce) {
        const { default: Lenis } = await import("lenis");
        lenis = new Lenis({ duration: 1.15, smoothWheel: true });
        lenis.on("scroll", ScrollTrigger.update);
        const tick = (t: number) => { lenis.raf(t); raf = requestAnimationFrame(tick); };
        raf = requestAnimationFrame(tick);
      }
    })();
    const c1 = setupReveals(main.current);
    const c2 = setupProgramme(main.current);
    const refresh = () => ScrollTrigger.refresh();
    const tm = setTimeout(refresh, 400);
    window.addEventListener("load", refresh);
    return () => { clearTimeout(tm); window.removeEventListener("load", refresh); cancelAnimationFrame(raf); lenis?.destroy(); c1.revert(); c2.revert(); };
  }, [opened, w.love_story_json.length, w.schedule_json.length, w.gallery_urls.length]);

  const startMusic = useCallback(() => {
    const a = audio.current;
    if (a && w.music_url) { a.volume = 0.7; a.play().then(() => setMuted(false)).catch(() => setMuted(true)); }
  }, [w.music_url]);
  const toggleMusic = () => {
    const a = audio.current; if (!a) return;
    if (a.paused) { a.play().catch(() => {}); setMuted(false); } else { a.pause(); setMuted(true); }
  };

  // pause music when tab hidden (Telegram/Messenger in-app browsers)
  useEffect(() => {
    const on = () => { const a = audio.current; if (!a) return; if (document.hidden) a.pause(); else if (!muted && opened && w.music_url) a.play().catch(() => {}); };
    document.addEventListener("visibilitychange", on);
    return () => document.removeEventListener("visibilitychange", on);
  }, [muted, opened, w.music_url]);

  const ctx = useMemo(() => ({ w, lang, t: dictFor(lang), guest, setLang, code, preview, rsvp, setRsvp }), [w, lang, guest, code, preview, rsvp]);

  return (
    <Ctx.Provider value={ctx}>
      <div className={`${lang === "km" ? "" : "lang-en"} ${w.palette_json.tpl === "velvet" ? "tpl-velvet" : ""}`} style={{ ...vars, background: "var(--deep)", minHeight: "100svh" }}>
        {w.music_url && <audio ref={audio} src={w.music_url} loop preload="auto" />}
        <TopBar visible={opened} muted={muted} hasMusic={!!w.music_url} onToggleMusic={toggleMusic} />
        <main ref={main}>
          {w.palette_json.tpl === "velvet" ? <VelvetHero /> : <Cover />}
          <FormalInvitation />
          <Couple />
          <Countdown />
          <Programme />
          <LoveStory />
          <Candle />
          <Gallery />
          <Venue />
          {w.palette_json.tpl === "velvet" && <DressCode />}
          <RsvpSection />
          <WishesSection />
          <Gift />
          <ThankYou />
        </main>
        {showEnv && (w.palette_json.tpl === "velvet" ? <VelvetEntry onOpenStart={() => { startMusic(); }} onDone={() => { setOpened(true); setShowEnv(false); }} /> : <Envelope onOpenStart={() => { startMusic(); }} onDone={() => { setOpened(true); setShowEnv(false); }} />)}
      </div>
    </Ctx.Provider>
  );
}
