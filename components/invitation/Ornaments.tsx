import type { CSSProperties } from "react";

/* Original flowing leaf-scroll corner (drawn for the top-left; rotate/flip for the others). */
export function Corner({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 140 140" className={className} style={style} fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" aria-hidden>
      <path d="M6 134 C6 78 34 42 82 36 C108 33 126 20 134 6" />
      <path d="M6 134 C14 96 36 70 66 60" opacity=".6" />
      <path d="M82 36 C66 34 56 46 63 57 C70 66 84 60 81 49 C79 43 70 43 68 49" />
      <path d="M30 92 C16 84 10 68 16 54 C30 60 38 76 30 92Z" fill="currentColor" fillOpacity=".12" />
      <path d="M48 66 C38 54 38 40 46 30 C58 38 60 54 48 66Z" fill="currentColor" fillOpacity=".12" />
      <path d="M100 30 C98 18 104 8 114 4 C118 14 114 26 100 30Z" fill="currentColor" fillOpacity=".12" />
      <path d="M30 92 C26 82 24 72 20 62 M48 66 C48 56 48 46 47 36" opacity=".5" />
      <circle cx="134" cy="6" r="2.2" fill="currentColor" stroke="none" />
      <circle cx="6" cy="134" r="2.2" fill="currentColor" stroke="none" />
      <path d="M118 44 C122 52 120 60 112 64" opacity=".55" />
      <path d="M44 118 C52 122 60 120 64 112" opacity=".55" />
    </svg>
  );
}

export function Corners({ className = "", inset = 10, size = 84, top }: { className?: string; inset?: number; size?: number; top?: number }) {
  const base = { position: "absolute", width: size, height: size, color: "var(--foil-mid)" } as const;
  return (
    <div className={`pointer-events-none absolute inset-0 ${className}`} aria-hidden>
      <Corner style={{ ...base, left: inset, top: top ?? inset }} />
      <Corner style={{ ...base, right: inset, top: top ?? inset, transform: "scaleX(-1)" }} />
      <Corner style={{ ...base, left: inset, bottom: inset, transform: "scaleY(-1)" }} />
      <Corner style={{ ...base, right: inset, bottom: inset, transform: "scale(-1,-1)" }} />
    </div>
  );
}

/* Fan-shaped crest: seven petals + scalloped base arc. */
export function Crest({ className = "", style }: { className?: string; style?: CSSProperties }) {
  const petals = [-66, -44, -22, 0, 22, 44, 66].map((a, i) => {
    const len = i === 3 ? 50 : i % 2 === 0 ? 44 : 38;
    return { a, len, w: i === 3 ? 9 : 7 };
  });
  return (
    <svg viewBox="0 0 120 76" className={className} style={style} fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" aria-hidden>
      {petals.map((p, i) => (
        <g key={i} transform={`translate(60 68) rotate(${p.a})`}>
          <path d={`M0 -6 C${-p.w} ${-p.len * 0.4} ${-p.w * 0.7} ${-p.len * 0.85} 0 ${-p.len} C${p.w * 0.7} ${-p.len * 0.85} ${p.w} ${-p.len * 0.4} 0 -6Z`} fill="currentColor" fillOpacity=".14" />
          <path d={`M0 -10 L0 ${-p.len + 6}`} opacity=".55" />
        </g>
      ))}
      <path d="M14 70 C30 60 90 60 106 70" />
      <path d="M22 74 C40 66 80 66 98 74" opacity=".6" />
      <circle cx="60" cy="68" r="3" fill="currentColor" />
    </svg>
  );
}

export function Heart({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 24 22" className={className} style={style} aria-hidden>
      <path d="M12 20.5 C4 14.5 1.5 10.6 2.2 7 C2.9 3.6 7.2 2.4 9.7 4.7 C10.8 5.7 11.5 6.8 12 7.8 C12.5 6.8 13.2 5.7 14.3 4.7 C16.8 2.4 21.1 3.6 21.8 7 C22.5 10.6 20 14.5 12 20.5Z" fill="currentColor" />
    </svg>
  );
}

export function Butterfly({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 40 30" className={className} style={style} aria-hidden>
      <g className="wing-l" fill="currentColor" fillOpacity=".9">
        <path d="M19 15 C14 4 4 1 2 7 C0 13 8 17 19 15Z" />
        <path d="M19 16 C12 17 6 24 9 27 C12 30 18 24 19 16Z" fillOpacity=".7" />
      </g>
      <g className="wing-r" fill="currentColor" fillOpacity=".9">
        <path d="M21 15 C26 4 36 1 38 7 C40 13 32 17 21 15Z" />
        <path d="M21 16 C28 17 34 24 31 27 C28 30 22 24 21 16Z" fillOpacity=".7" />
      </g>
      <path d="M20 8 L20 24 M20 8 C18 4 16 3 15 2 M20 8 C22 4 24 3 25 2" stroke="currentColor" strokeWidth="1" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/* Flourished divider: two scrolls and a centre lozenge. */
export function Divider({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 300 28" className={className} style={{ color: "var(--foil-mid)", ...style }} fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" aria-hidden>
      <path d="M150 14 L156 8 L162 14 L156 20Z M150 14 L144 8 L138 14 L144 20Z" fill="currentColor" fillOpacity=".25" />
      <path d="M132 14 C118 14 112 6 98 8 C86 10 84 20 92 21 C99 22 101 14 94 13 M98 8 C84 4 70 12 40 14 C28 14.6 18 13.4 4 14" />
      <path d="M168 14 C182 14 188 6 202 8 C214 10 216 20 208 21 C201 22 199 14 206 13 M202 8 C216 4 230 12 260 14 C272 14.6 282 13.4 296 14" />
      <path d="M70 12 C66 6 60 5 56 7 C60 11 66 13 70 12Z M230 12 C234 6 240 5 244 7 C240 11 234 13 230 12Z" fill="currentColor" fillOpacity=".2" />
    </svg>
  );
}

/* Gold poured wax seal: uneven blob, specular lighting, pressed crest. */
export function WaxSeal({ size }: { size?: number }) {
  return (
    <svg viewBox="0 0 120 120" width={size ?? "100%"} height={size ?? "100%"} aria-hidden style={{ overflow: "visible" }}>
      <defs>
        <radialGradient id="sealG" cx="36%" cy="30%" r="80%">
          <stop offset="0" stopColor="var(--foil-end)" />
          <stop offset=".45" stopColor="var(--foil-mid)" />
          <stop offset="1" stopColor="var(--foil-start)" />
        </radialGradient>
        <filter id="sealSpec" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="2.6" result="b" />
          <feSpecularLighting in="b" surfaceScale="6" specularConstant=".95" specularExponent="24" lightingColor="#fff7dc" result="s">
            <fePointLight x="34" y="22" z="95" />
          </feSpecularLighting>
          <feComposite in="s" in2="SourceAlpha" operator="in" result="s2" />
          <feComposite in="SourceGraphic" in2="s2" operator="arithmetic" k1="0" k2="1" k3=".85" k4="0" />
        </filter>
      </defs>
      <g filter="url(#sealSpec)">
        <path d="M60 6 C74 4 86 10 94 18 C106 22 116 34 113 50 C118 62 112 78 104 86 C102 100 88 112 72 112 C62 118 48 116 38 109 C24 108 12 96 12 82 C4 70 6 52 14 42 C14 26 28 14 42 14 C48 8 54 6 60 6Z" fill="url(#sealG)" />
        <path d="M60 18 C72 16 82 22 88 30 C98 34 104 44 102 54 C106 64 100 76 94 80 C90 92 80 100 68 100 C58 104 46 100 40 94 C30 92 22 84 22 74 C16 64 18 52 24 46 C24 34 34 26 44 26 C48 20 54 18 60 18Z" fill="none" stroke="rgba(80,55,15,.35)" strokeWidth="1.2" />
      </g>
      <g transform="translate(60 62)" fill="none" stroke="rgba(70,48,12,.7)" strokeWidth="1.8" strokeLinecap="round">
        {[-48, -24, 0, 24, 48].map((a) => (
          <path key={a} transform={`rotate(${a})`} d="M0 14 C-6 4 -5 -14 0 -26 C5 -14 6 4 0 14Z" fill="rgba(70,48,12,.14)" />
        ))}
        <path d="M-30 22 C-14 12 14 12 30 22" />
        <circle cx="0" cy="18" r="2.4" fill="rgba(70,48,12,.7)" />
      </g>
      <g transform="translate(60 63)" fill="none" stroke="rgba(255,248,225,.55)" strokeWidth="1" strokeLinecap="round">
        <path d="M-30 23 C-14 13 14 13 30 23" />
      </g>
    </svg>
  );
}
