import type { CSSProperties, ReactNode } from "react";
import type { Pos } from "@/lib/types";
import { posCss } from "@/lib/pos";

/** Photo background with an elegant fallback when no image has been uploaded yet. */
export default function Photo({ url, pos, className = "", style, children }: { url?: string | null; pos?: Pos; className?: string; style?: CSSProperties; children?: ReactNode }) {
  const bg = url
    ? { backgroundImage: `url("${url}")`, backgroundSize: "cover", backgroundPosition: posCss(pos) }
    : { backgroundImage: "radial-gradient(120% 90% at 30% 15%, color-mix(in srgb, var(--foil-start) 50%, var(--deep)), var(--deep) 62%, #0d0a06)" };
  return (
    <div className={className} style={{ ...bg, ...style }}>
      {children}
    </div>
  );
}
