import imageCompression from "browser-image-compression";
import type { SupabaseClient } from "@supabase/supabase-js";

export const BUCKET = "wedding-media";
export type Folder = "cover" | "gallery" | "qr" | "audio";

/** Compress to WebP (max 2000px) — QR codes stay lossless PNG so they remain scannable. */
export async function prepareImage(file: File, folder: Folder) {
  const qr = folder === "qr";
  const out = await imageCompression(file, {
    maxWidthOrHeight: qr ? 1400 : 2000,
    maxSizeMB: qr ? 4 : 1.6,
    fileType: qr ? "image/png" : "image/webp",
    initialQuality: qr ? 1 : 0.84,
    useWebWorker: true,
  });
  return { blob: out as Blob, ext: qr ? "png" : "webp", type: qr ? "image/png" : "image/webp" };
}

export async function uploadMedia(sb: SupabaseClient, weddingId: string, folder: Folder, file: File) {
  let blob: Blob = file, ext = (file.name.split(".").pop() || "bin").toLowerCase(), type = file.type;
  if (folder !== "audio") ({ blob, ext, type } = await prepareImage(file, folder));
  const path = `${weddingId}/${folder}/${crypto.randomUUID()}.${ext}`;
  const { error } = await sb.storage.from(BUCKET).upload(path, blob, { contentType: type, cacheControl: "31536000", upsert: false });
  if (error) throw error;
  return sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

/** Best-effort removal of a previously uploaded file (ignored for external URLs). */
export async function removeMedia(sb: SupabaseClient, url?: string | null) {
  const marker = `/${BUCKET}/`;
  if (!url || !url.includes(marker)) return;
  await sb.storage.from(BUCKET).remove([decodeURIComponent(url.split(marker)[1].split("?")[0])]);
}
