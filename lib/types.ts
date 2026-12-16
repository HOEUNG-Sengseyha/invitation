export type Lang = "km" | "en";
export type IconType = "procession" | "ring" | "haircut" | "blessing" | "feast";

export interface Palette {
  paper: string; deep: string;
  foil_start: string; foil_mid: string; foil_end: string;
  cream: string; accent: string;
  tpl?: "velvet"; // template flag: velvet = lace card + dress code
  pos?: Record<string, Pos>; // focal points of single photos: cover, arch, candle (no DB migration: lives in palette_json)
  envelope?: string; // envelope paper colour (optional → falls back to the theme default)
}
/** Focal point of a photo inside its frame, in percent (object-position). */
export interface Pos { x: number; y: number; z?: number /* zoom 1–3, default 1 */ }
export interface LoveStoryItem { image_url: string | null; caption_km: string; caption_en: string; pos?: Pos }
export interface ScheduleItem {
  time_km: string; time_en: string; title_km: string; title_en: string; icon_type: IconType;
}

export interface Wedding {
  id: string | null;
  slug: string;
  user_id: string | null;
  groom_name_km: string; groom_name_en: string; groom_short_en: string;
  bride_name_km: string; bride_name_en: string; bride_short_en: string;
  groom_father_km: string; groom_mother_km: string;
  bride_father_km: string; bride_mother_km: string;
  wedding_date_iso: string; date_display_km: string; lunar_date_km: string; ceremony_time_km: string;
  venue_name_km: string; venue_address_km: string;
  google_maps_lat: number | null; google_maps_lng: number | null; google_maps_url: string | null;
  invitation_title_km: string; invitation_body_km: string;
  love_story_json: LoveStoryItem[];
  schedule_json: ScheduleItem[];
  palette_json: Palette;
  cover_photo_url: string | null; envelope_bg_url: string | null; arch_photo_url: string | null;
  couple_photo_url: string | null; candlelight_photo_url: string | null;
  gallery_urls: string[];
  gallery_pos: Pos[]; // parallel to gallery_urls (needs migration 007)
  khqr_aba_url: string | null; khqr_acleda_url: string | null; music_url: string | null;
  updated_at?: string;
}
