import { createClient } from "@supabase/supabase-js";
import type { Metadata } from "next";
import { DEFAULT_SLUG, DEFAULT_WEDDING, normalizeWedding } from "./defaults";
import type { Wedding } from "./types";
import { dateWords } from "./khmer";

/** Public (anon) fetch used by server components. Falls back to seed data when Supabase isn't configured yet. */
export async function getWedding(slug?: string): Promise<Wedding | null> {
  const s = slug || DEFAULT_SLUG;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return s === DEFAULT_SLUG ? DEFAULT_WEDDING : null;
  try {
    const sb = createClient(url, key, { auth: { persistSession: false } });
    const { data, error } = await sb.from("weddings").select("*").eq("slug", s).maybeSingle();
    if (error) throw error;
    if (data) return normalizeWedding(data as Partial<Wedding>);
  } catch (e) {
    console.error("getWedding failed", e);
  }
  return s === DEFAULT_SLUG ? DEFAULT_WEDDING : null;
}

export function buildMetadata(w: Wedding, slugPath: string): Metadata {
  const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const dw = dateWords(w.wedding_date_iso, "km");
  const title = `${w.groom_name_km} & ${w.bride_name_km} · ${w.groom_name_en} & ${w.bride_name_en}`;
  const description = `${w.date_display_km || `${dw.weekday} ${dw.day} ${dw.month} ${dw.year}`} · ${w.venue_name_km} ${w.venue_address_km}`;
  const images = w.cover_photo_url ? [{ url: w.cover_photo_url, width: 1200, height: 630, alt: title }] : undefined;
  return {
    metadataBase: new URL(site),
    title,
    description,
    alternates: { canonical: slugPath },
    openGraph: { title, description, url: slugPath, type: "website", siteName: title, images },
    twitter: { card: images ? "summary_large_image" : "summary", title, description, images: images?.map((i) => i.url) },
  };
}
