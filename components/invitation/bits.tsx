import type { ReactNode } from "react";

/** Line-by-line reveal: each string sits in its own mask (padded .4em so Khmer marks aren't cut). */
export function Lines({ lines, foil, light, className = "", style }: { lines: string[]; foil?: boolean; light?: boolean; className?: string; style?: React.CSSProperties }) {
  return (
    <div data-lines className={`km ${className}`} style={style}>
      {lines.map((l, i) => (
        <span className="line-mask" key={i}>
          <span className="line-in">{foil ? <span className={`foil ${light ? "foil-l" : ""}`}>{l}</span> : l}</span>
        </span>
      ))}
    </div>
  );
}

export function SectionTitle({ children, light, sub }: { children: ReactNode; light?: boolean; sub?: string }) {
  return (
    <div className="mb-6 text-center">
      {sub && <div className="eyebrow mb-1">{sub}</div>}
      <h2 data-clip className="h-ceremonial km m-0">
        <span className={`foil ${light ? "foil-l" : ""}`}>{children}</span>
      </h2>
    </div>
  );
}
