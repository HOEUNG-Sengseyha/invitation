"use client";
import { useEffect, useState } from "react";
import { useInvite } from "./ctx";
import Monogram from "./Monogram";

export default function TopBar({ visible, muted, hasMusic, onToggleMusic }: { visible: boolean; muted: boolean; hasMusic: boolean; onToggleMusic: () => void }) {
  const { w, lang, setLang, t } = useInvite();
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <div className={`topbar ${scrolled ? "scrolled" : ""}`} style={{ opacity: visible ? 1 : 0, pointerEvents: visible ? "auto" : "none" }}>
      <a href="#top" aria-label="top" style={{ lineHeight: 0 }}>
        <Monogram groom={w.groom_short_en} bride={w.bride_short_en} size={4.6} />
      </a>
      <div className="flex items-center gap-2">
        <button className="pill-btn" onClick={() => setLang(lang === "km" ? "en" : "km")} aria-label="language" style={lang === "en" ? { fontFamily: "var(--f-body)" } : undefined}>{t.lang}</button>
        {hasMusic && (
          <button className="pill-btn" onClick={onToggleMusic} aria-label={t.music} aria-pressed={!muted}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 9v6h4l5 4V5L8 9H4z" />
              {muted ? <path d="M17 9l5 6M22 9l-5 6" /> : <path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12" />}
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}
