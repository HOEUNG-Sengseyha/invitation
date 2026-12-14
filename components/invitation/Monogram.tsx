import { Butterfly, Crest, Heart } from "./Ornaments";

/** Name logo: groom top-left, bride bottom-right, flourish + heart + butterfly under a crest. Sized with font-size. */
export default function Monogram({ groom, bride, size = 16, className = "", light = false }: { groom: string; bride: string; size?: number | string; light?: boolean; className?: string }) {
  return (
    <div className={`mono ${className}`} style={{ fontSize: size }} aria-label={`${groom} & ${bride}`}>
      <Crest className="mono-crest" style={light ? { color: "var(--foil-start)" } : undefined} />
      <Butterfly className="mono-butterfly butterfly-bob" style={{ color: light ? "var(--foil-start)" : "var(--foil-mid)" }} />
      <svg className="mono-line" viewBox="0 0 130 82" fill="none" aria-hidden>
        <path d="M6 53 C26 53 42 44 56 49 M74 49 C90 54 104 60 124 57" stroke={light ? "var(--foil-start)" : "var(--foil-mid)"} strokeWidth=".7" strokeLinecap="round" />
      </svg>
      <Heart className="mono-heart" style={{ position: "absolute", left: "50%", top: "4.9em", width: ".9em", transform: "translateX(-50%)", color: light ? "var(--foil-start)" : "var(--foil-mid)" }} />
      <span className={`foil mono-g ${light ? "foil-l" : ""}`}>{groom}</span>
      <span className={`foil mono-b ${light ? "foil-l" : ""}`}>{bride}</span>
    </div>
  );
}
