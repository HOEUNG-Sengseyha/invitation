import { DEFAULT_WEDDING } from "./defaults";
import { dateWords, toKh } from "./khmer";
import type { Wedding } from "./types";

export const toLocalInput = (iso: string) => {
  const p: Record<string, string> = {};
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Phnom_Penh", hour12: false, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(new Date(iso)).forEach((x) => (p[x.type] = x.value));
  return `${p.year}-${p.month}-${p.day}T${p.hour === "24" ? "00" : p.hour}:${p.minute}`;
};
export const fromLocalInput = (v: string) => (v ? new Date(`${v}:00+07:00`).toISOString() : "");

/** A clean starting point for a NEW couple: no one else's parents, venue or dates. */
export function blankWedding(o: { slug: string; groomKm: string; groomEn: string; groomShort: string; brideKm: string; brideEn: string; brideShort: string; dateIso: string }): Omit<Wedding, "id" | "user_id" | "gallery_pos"> {
  const { id: _i, user_id: _u, gallery_pos: _g, ...base } = DEFAULT_WEDDING; // gallery_pos omitted: column has a DB default
  const d = dateWords(o.dateIso, "km");
  return {
    ...base,
    slug: o.slug,
    groom_name_km: o.groomKm, groom_name_en: o.groomEn, groom_short_en: o.groomShort.toUpperCase(),
    bride_name_km: o.brideKm, bride_name_en: o.brideEn, bride_short_en: o.brideShort.toUpperCase(),
    groom_father_km: "", groom_mother_km: "", bride_father_km: "", bride_mother_km: "",
    wedding_date_iso: o.dateIso,
    date_display_km: `ថ្ងៃ${d.weekday} ទី${d.day} ខែ${d.month} ឆ្នាំ${d.year}`,
    lunar_date_km: "", ceremony_time_km: `វេលាម៉ោង ${toKh("4:00")} ល្ងាច`,
    venue_name_km: "", venue_address_km: "", google_maps_lat: null, google_maps_lng: null, google_maps_url: null,
    invitation_body_km: base.invitation_body_km.split("\n")[0],
  };
}
