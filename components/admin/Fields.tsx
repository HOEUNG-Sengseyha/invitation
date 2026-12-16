"use client";
import { useEffect, useRef, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { removeMedia, uploadMedia, type Folder } from "@/lib/media";
import type { Pos } from "@/lib/types";
import { CENTER, posCss } from "@/lib/pos";

export function Text({ label, value, onChange, area, type = "text", placeholder }: { label: string; value: string | number | null; onChange: (v: string) => void; area?: boolean; type?: string; placeholder?: string }) {
  return (
    <div>
      <label>{label}</label>
      {area ? <textarea value={value ?? ""} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} /> : <input type={type} value={value ?? ""} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />}
    </div>
  );
}

interface UpProps { sb: SupabaseClient; weddingId: string; folder: Folder; accept?: string; onUploaded: (url: string) => void; label?: string; multiple?: boolean }

/** Drag-and-drop / picker. Images are converted to WebP ≤2000px in the browser before upload. */
export function DropZone({ sb, weddingId, folder, accept = "image/*", onUploaded, label = "Drop or tap to upload", multiple }: UpProps) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(0);
  const [err, setErr] = useState("");
  const [over, setOver] = useState(false);
  const run = async (files: FileList | File[]) => {
    setErr("");
    const list = Array.from(files).filter((f) => f.type.startsWith("image/") || accept !== "image/*");
    if (!list.length) return;
    setBusy((b) => b + list.length);
    // upload in parallel (3 at a time), but hand results back in the order the files were picked
    const out: (string | null)[] = new Array(list.length).fill(null);
    let next = 0, failed = 0;
    await Promise.all(Array.from({ length: Math.min(3, list.length) }, async () => {
      while (next < list.length) {
        const k = next++;
        try { out[k] = await uploadMedia(sb, weddingId, folder, list[k]); } catch (e: any) { failed++; setErr(e.message || "Upload failed"); }
        setBusy((b) => b - 1);
      }
    }));
    out.forEach((u) => u && onUploaded(u));
    if (failed > 1) setErr(`${failed} files failed to upload`);
    if (input.current) input.current.value = ""; // allow picking the same files again
  };
  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); run(e.dataTransfer.files); }}
      onClick={() => input.current?.click()}
      style={{ border: `2px dashed ${over ? "#a38b5b" : "#d8cdb2"}`, borderRadius: 10, padding: "14px 10px", textAlign: "center", fontSize: 13, color: "#6b5f48", cursor: "pointer", background: over ? "#faf5e6" : "#fffdf7" }}
    >
      <input ref={input} type="file" hidden accept={accept} multiple={multiple} onChange={(e) => e.target.files && run(e.target.files)} />
      {busy ? `Uploading… (${busy} left)` : label}
      {err && <div style={{ color: "#a33", marginTop: 4 }}>{err}</div>}
    </div>
  );
}

export function ImageField({ label, url, onChange, sb, weddingId, folder = "cover", aspect = "16/10" }: { label: string; url: string | null; onChange: (u: string | null) => void; sb: SupabaseClient; weddingId: string; folder?: Folder; aspect?: string }) {
  return (
    <div>
      <label>{label}</label>
      {url && (
        <div style={{ position: "relative", marginBottom: 6 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={url} alt="" style={{ width: "100%", aspectRatio: aspect, objectFit: "cover", borderRadius: 8, border: "1px solid #e6dcc3", background: "#eee" }} />
          <button type="button" className="btn danger" style={{ position: "absolute", top: 6, right: 6, padding: ".3em .8em" }} onClick={() => { removeMedia(sb, url); onChange(null); }}>Remove</button>
        </div>
      )}
      <DropZone sb={sb} weddingId={weddingId} folder={folder} label={url ? "Replace image" : "Drop an image or tap to upload"} onUploaded={(u) => { if (url && url !== u) removeMedia(sb, url); onChange(u); }} />
    </div>
  );
}

/** Hex input: free typing, commits only valid #rrggbb. */
export function Hex({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [v, setV] = useState(value);
  useEffect(() => setV(value), [value]);
  return <input type="text" value={v} maxLength={7} onChange={(e) => { setV(e.target.value); if (/^#[0-9a-f]{6}$/i.test(e.target.value)) onChange(e.target.value); }} />;
}

/** A photo in its frame. Drag the photo to choose which part of it shows (stored as object-position %). */
export function PosFrame({ url, pos, aspect, onChange, children }: { url: string; pos?: Pos; aspect: string; onChange: (p: Pos) => void; children?: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const drag = useRef<{ x: number; y: number; p: Pos } | null>(null);
  const p = pos ?? CENTER;
  const z = Math.max(1, p.z ?? 1);
  const clamp = (v: number) => Math.max(0, Math.min(100, v));
  const move = (e: React.PointerEvent) => {
    const d = drag.current, b = box.current, im = img.current;
    if (!d || !b || !im || !im.naturalWidth) return;
    const fw = b.clientWidth, fh = b.clientHeight;
    const s = Math.max(fw / im.naturalWidth, fh / im.naturalHeight) * z; // object-fit: cover scale (× zoom)
    const ox = im.naturalWidth * s - fw, oy = im.naturalHeight * s - fh; // hidden overflow in px
    // dragging the photo right reveals more of its left side → position % goes down
    onChange({ ...d.p, x: ox > 1 ? clamp(d.p.x - ((e.clientX - d.x) / ox) * 100) : 50, y: oy > 1 ? clamp(d.p.y - ((e.clientY - d.y) / oy) * 100) : 50 });
  };
  return (
    <div ref={box} style={{ position: "relative", width: "100%", aspectRatio: aspect, borderRadius: 8, overflow: "hidden", background: "#eee", border: "1px solid #e6dcc3", cursor: "grab", touchAction: "none" }}
      onPointerDown={(e) => { (e.target as HTMLElement).setPointerCapture?.(e.pointerId); drag.current = { x: e.clientX, y: e.clientY, p }; (e.currentTarget as HTMLElement).style.cursor = "grabbing"; }}
      onPointerMove={move}
      onPointerUp={(e) => { drag.current = null; (e.currentTarget as HTMLElement).style.cursor = "grab"; }}
      onPointerCancel={() => { drag.current = null; }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={img} src={url} alt="" draggable={false} style={{ position: "absolute", width: `${z * 100}%`, height: `${z * 100}%`, left: `${-(z - 1) * p.x}%`, top: `${-(z - 1) * p.y}%`, objectFit: "cover", objectPosition: posCss(p), userSelect: "none", pointerEvents: "none", maxWidth: "none" }} />
      <span style={{ position: "absolute", left: 6, top: 6, fontSize: 11, background: "#000a", color: "#fff", padding: "1px 7px", borderRadius: 99, pointerEvents: "none" }}>✥ drag</span>
      {children}
    </div>
  );
}

/** Like ImageField, but the photo can be dragged to reposition it inside the frame. */
export function PosImageField({ label, url, pos, onChange, sb, weddingId, folder = "cover", aspect = "4/5" }: { label: string; url: string | null; pos?: Pos; onChange: (u: string | null, p: Pos) => void; sb: SupabaseClient; weddingId: string; folder?: Folder; aspect?: string }) {
  return (
    <div>
      <label>{label}</label>
      {url && (
        <div style={{ position: "relative", marginBottom: 6 }}>
          <PosFrame url={url} pos={pos} aspect={aspect} onChange={(p) => onChange(url, p)} />
          <label style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 6, fontSize: 12 }}>Zoom
            <input type="range" min={1} max={3} step={0.05} value={pos?.z ?? 1} onChange={(e) => onChange(url, { ...(pos ?? CENTER), z: Number(e.target.value) })} style={{ flex: 1 }} />
            <span style={{ width: 34 }}>{(pos?.z ?? 1).toFixed(2)}×</span>
          </label>
          <button type="button" className="btn danger" style={{ position: "absolute", top: 6, right: 6, padding: ".3em .8em" }} onClick={() => { removeMedia(sb, url); onChange(null, CENTER); }}>Remove</button>
        </div>
      )}
      <DropZone sb={sb} weddingId={weddingId} folder={folder} label={url ? "Replace image" : "Drop an image or tap to upload"} onUploaded={(u) => { if (url && url !== u) removeMedia(sb, url); onChange(u, CENTER); }} />
    </div>
  );
}
