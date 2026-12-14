"use client";
import { useEffect, useRef } from "react";
import { useInvite } from "./ctx";
import Photo from "./Photo";
import Monogram from "./Monogram";
import { Corners, Crest, Divider } from "./Ornaments";
import { dateWords } from "@/lib/khmer";

/* Desktop-only WebGL candle/water shimmer — skipped on touch/mobile to hold 60fps. */
function useShimmer(canvas: React.RefObject<HTMLCanvasElement>, url: string | null) {
  useEffect(() => {
    const c = canvas.current;
    if (!c || !url) return;
    const desktop = window.matchMedia("(min-width: 1024px) and (hover: hover) and (pointer: fine)").matches;
    if (!desktop || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const gl = c.getContext("webgl", { premultipliedAlpha: false, antialias: false });
    if (!gl) return;
    let raf = 0, dead = false;
    const vs = "attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0,1);}";
    const fs = `precision mediump float;varying vec2 v;uniform sampler2D t;uniform float time;uniform vec2 res;uniform vec2 img;
      void main(){
        float ra=res.x/res.y, ia=img.x/img.y; vec2 uv=v;
        if(ra>ia){uv.y=(uv.y-.5)*ia/ra+.5;}else{uv.x=(uv.x-.5)*ra/ia+.5;}
        float w=sin(uv.y*38.+time*.9)*.0016+sin(uv.x*26.-time*.7)*.0013+sin((uv.x+uv.y)*60.+time*1.6)*.0007;
        vec3 col=texture2D(t,uv+vec2(w,w*.7)).rgb;
        float glint=pow(max(0.,sin(uv.x*80.+time*2.)*sin(uv.y*64.-time*1.3)),14.)*.09;
        gl_FragColor=vec4(col+glint*vec3(1.,.85,.55),1.);
      }`;
    const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(prog); gl.useProgram(prog);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const img = new Image(); img.crossOrigin = "anonymous";
    img.onload = () => {
      if (dead) return;
      try {
        const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); // throws if CORS-tainted
        const npot = (n: number) => (n & (n - 1)) !== 0;
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        void npot;
      } catch { return; }
      const dpr = Math.min(devicePixelRatio, 1.5);
      const resize = () => { c.width = c.clientWidth * dpr; c.height = c.clientHeight * dpr; gl.viewport(0, 0, c.width, c.height); };
      resize(); window.addEventListener("resize", resize);
      const uT = gl.getUniformLocation(prog, "time"), uR = gl.getUniformLocation(prog, "res"), uI = gl.getUniformLocation(prog, "img");
      const t0 = performance.now();
      const frame = () => {
        if (dead) return;
        gl.uniform1f(uT, (performance.now() - t0) / 1000); gl.uniform2f(uR, c.width, c.height); gl.uniform2f(uI, img.naturalWidth, img.naturalHeight);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        c.style.opacity = "1";
        raf = requestAnimationFrame(frame);
      };
      frame();
      (c as any).__cleanup = () => window.removeEventListener("resize", resize);
    };
    img.src = url;
    return () => { dead = true; cancelAnimationFrame(raf); (c as any).__cleanup?.(); };
  }, [canvas, url]);
}

export default function Cover() {
  const { w, lang, t } = useInvite();
  const canvas = useRef<HTMLCanvasElement>(null);
  useShimmer(canvas, w.cover_photo_url);
  const dw = dateWords(w.wedding_date_iso, lang);
  const cells = [[t.day, dw.weekday], [t.date, dw.day], [t.month, dw.month], [t.year, dw.year]];
  const grp = (s: string) => s.toLowerCase().replace(/^./, (c) => c.toUpperCase());

  return (
    <section id="top" className="relative flex w-full items-center justify-center overflow-hidden text-center" style={{ minHeight: "100svh", height: "100svh", color: "var(--foil-end)" }}>
      <Photo url={w.cover_photo_url} className="absolute inset-0" />
      <canvas ref={canvas} className="absolute inset-0 h-full w-full" style={{ opacity: 0, transition: "opacity 1.2s" }} />
      <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(10,7,3,.62), rgba(10,7,3,.38) 40%, rgba(10,7,3,.78))" }} />
      <Corners className="cv-corners" inset={12} size={64} top={60} />

      <div className="relative z-[2] flex h-full w-full max-w-[640px] flex-col items-center justify-between px-6" style={{ paddingTop: "max(64px, 9svh)", paddingBottom: "max(22px, 3svh)" }}>
        <div className="flex flex-col items-center">
          <Crest className="cv-crest" style={{ width: 54, color: "var(--foil-mid)" }} />
          <h1 className="foil f-moul km m-0" style={{ fontSize: "clamp(17px, 5vw, 28px)", marginTop: 4 }}>{w.invitation_title_km || t.welcome}</h1>
          <div className="f-serif" style={{ letterSpacing: ".34em", textTransform: "uppercase", fontSize: 10.5, opacity: 0.85 }}>{t.welcomeEn}</div>
        </div>

        <div className="flex flex-col items-center" style={{ gap: "clamp(6px, 1.4svh, 14px)" }}>
          <Monogram groom={w.groom_short_en} bride={w.bride_short_en} size={14} />
          <div className="f-script" style={{ fontSize: "clamp(34px, 10vw, 54px)", lineHeight: 1.1 }}>
            <span className="foil" style={{ paddingTop: ".15em", paddingBottom: ".2em" }}>{grp(w.groom_short_en)} &amp; {grp(w.bride_short_en)}</span>
          </div>
          <div className="cv-fullen f-serif" style={{ fontSize: 13, letterSpacing: ".22em", textTransform: "uppercase", opacity: 0.9 }}>{w.groom_name_en} &amp; {w.bride_name_en}</div>

          <div className="grid w-full max-w-[340px] grid-cols-4 items-center" style={{ borderTop: "1px solid rgba(216,196,154,.5)", borderBottom: "1px solid rgba(216,196,154,.5)", margin: "6px 0" }}>
            {cells.map(([lab, val], i) => (
              <div key={i} className="flex flex-col items-center justify-center px-1 py-1" style={{ borderLeft: i ? "1px solid rgba(216,196,154,.35)" : 0 }}>
                <span className="km f-body" style={{ fontSize: 10.5, opacity: 0.75 }}>{lab}</span>
                <span className={`km ${i === 1 || i === 3 ? "f-serif" : "f-moul"}`} style={{ fontSize: i === 1 ? 30 : i === 3 ? 22 : 12.5, lineHeight: 1.5, color: "var(--foil-end)" }}>{val}</span>
              </div>
            ))}
          </div>
          <div className="km f-body" style={{ fontSize: 13 }}>{w.lunar_date_km}</div>
          <div className="km f-body" style={{ fontSize: 13, opacity: 0.92 }}>{w.venue_name_km} · {w.venue_address_km}</div>
        </div>

        <div className="scroll-cue cv-cue flex flex-col items-center gap-1" style={{ fontSize: 11, letterSpacing: ".3em", textTransform: "uppercase", fontFamily: "var(--f-serif)" }}>
          <span className="km" style={{ letterSpacing: 0 }}>{t.scroll}</span>
          <svg width="14" height="22" viewBox="0 0 14 22" fill="none" stroke="currentColor" strokeWidth="1.2"><rect x="1" y="1" width="12" height="20" rx="6" /><path d="M7 5v4" strokeLinecap="round" /></svg>
        </div>
      </div>
    </section>
  );
}
