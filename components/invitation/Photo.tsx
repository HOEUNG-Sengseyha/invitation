import type { CSSProperties, ReactNode } from "react";
import type { Pos } from "@/lib/types";
import { posCss } from "@/lib/pos";

/** Photo background with an elegant fallback when no image has been uploaded yet. */
export default function Photo({ url, pos, className = "", style, children }: { url?: string | null; pos?: Pos; className?: string; style?: CSSProperties; children?: ReactNode }) {
  const bg = url
    ? { backgroundImage: `url("${url}")`, backgroundSize: "cover", backgroundPosition: posCss(pos) }
    : { backgroundImage: "radial-gradient(120% 90% at 30% 15%, color-mix(in srgb, var(--foil-start) 50%, var(--deep)), var(--deep) 62%, #0d0a06)" };
  const z = Math.max(1, pos?.z ?? 1);
  if (url && z > 1) {
    const p = pos ?? { x: 50, y: 50 };
    const rel = /absolute|vh-photo/.test(className) ? undefined : "relative";
    return (
      <div className={className} style={{ ...style, position: rel ?? style?.position, overflow: "hidden" }}>
        <div style={{ position: "absolute", width: `${z * 100}%`, height: `${z * 100}%`, left: `${-(z - 1) * p.x}%`, top: `${-(z - 1) * p.y}%`, backgroundImage: bg.backgroundImage, backgroundSize: "cover", backgroundPosition: posCss(p) }} />
        {children}
      </div>
    );
  }
  return (
    <div className={className} style={{ ...bg, ...style }}>
      {children}
    </div>
  );
}
