import type { CSSProperties } from "react";
import Kit from "./Kit";

/* Ornaments come from the Khmer Invitation Starter Kit by Someth Phay (somethphay.me). */

/** Corner element (drawn for the top-left; mirror with CSS for the other corners). */
export function Corner({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return <Kit name="corner" className={className} style={style} />;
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

/** Fan-shaped crest. */
export function Crest({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return <Kit name="crest" className={className} style={style} />;
}

export function Heart({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 24 22" className={className} style={style} aria-hidden>
      <path d="M12 20.5 C4 14.5 1.5 10.6 2.2 7 C2.9 3.6 7.2 2.4 9.7 4.7 C10.8 5.7 11.5 6.8 12 7.8 C12.5 6.8 13.2 5.7 14.3 4.7 C16.8 2.4 21.1 3.6 21.8 7 C22.5 10.6 20 14.5 12 20.5Z" fill="currentColor" />
    </svg>
  );
}

export function Butterfly({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return <Kit name="butterfly" className={className} style={style} />;
}

export function Divider({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return <Kit name="divider" className={className} style={style} />;
}

export function Lotus({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return <Kit name="lotus" className={className} style={style} />;
}

/** Lit gold wax seal with the crest pressed in. */
export function WaxSeal({ size }: { size?: number }) {
  return <Kit name="wax-seal" style={{ width: size ?? "100%", height: size ?? "100%" }} />;
}
