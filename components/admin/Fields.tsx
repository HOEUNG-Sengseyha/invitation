"use client";
import { useEffect, useRef, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { removeMedia, uploadMedia, type Folder } from "@/lib/media";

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
    for (const f of Array.from(files)) {
      setBusy((b) => b + 1);
      try { onUploaded(await uploadMedia(sb, weddingId, folder, f)); } catch (e: any) { setErr(e.message || "Upload failed"); }
      setBusy((b) => b - 1);
    }
  };
  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); run(e.dataTransfer.files); }}
      onClick={() => input.current?.click()}
      style={{ border: `2px dashed ${over ? "#a38b5b" : "#d8cdb2"}`, borderRadius: 10, padding: "14px 10px", textAlign: "center", fontSize: 13, color: "#6b5f48", cursor: "pointer", background: over ? "#faf5e6" : "#fffdf7" }}
    >
      <input ref={input} type="file" hidden accept={accept} multiple={multiple} onChange={(e) => e.target.files && run(e.target.files)} />
      {busy ? `Uploading… (${busy})` : label}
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
