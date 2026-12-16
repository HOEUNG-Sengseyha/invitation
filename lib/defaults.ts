import type { Wedding } from "./types";
import { THEMES } from "./themes";

export const DEFAULT_SLUG = process.env.NEXT_PUBLIC_DEFAULT_SLUG || "seyha-kanika";

export const DEFAULT_WEDDING: Wedding = {
  id: null,
  slug: DEFAULT_SLUG,
  user_id: null,
  groom_name_km: "ហឿង សេងសីហា", groom_name_en: "HOEUNG SENGSEYHA", groom_short_en: "SEYHA",
  bride_name_km: "យ៉ា កន្និកា", bride_name_en: "YA Kanika", bride_short_en: "KANIKA",
  groom_father_km: "ស គឹមសេង", groom_mother_km: "កែវ សុខា",
  bride_father_km: "សាង យ៉ា", bride_mother_km: "ផន្លី",
  wedding_date_iso: "2027-02-20T16:00:00+07:00",
  date_display_km: "ថ្ងៃសៅរ៍ ទី២០ ខែកុម្ភៈ ឆ្នាំ២០២៧",
  lunar_date_km: "ត្រូវនឹងថ្ងៃសៅរ៍ ១៤កើត ខែមាឃ ឆ្នាំមមី អដ្ឋស័ក ព.ស.២៥៧០",
  ceremony_time_km: "វេលាម៉ោង ៤:០០ ល្ងាច",
  venue_name_km: "គេហដ្ឋានខាងស្រី",
  venue_address_km: "ភូមិព្រែកហូរលិច១ សង្កាត់ព្រែកហូរ ក្រុងតាខ្មៅ ខេត្តកណ្តាល",
  google_maps_lat: 11.4783, google_maps_lng: 104.9406, google_maps_url: null,
  invitation_title_km: "សិរីសួស្តីអាពាហ៍ពិពាហ៍",
  invitation_body_km:
    "មានកិត្តិយសសូមគោរពអញ្ជើញ ឯកឧត្តម អ្នកឧកញ៉ា លោកជំទាវ លោក លោកស្រី អ្នកនាង កញ្ញា និង ប្រិយមិត្តអញ្ជើញចូលរួមជាអធិបតី និងជាភ្ៀវកិត្តិយស ដើម្បីប្រសិទ្ធពរជ័យសិរីសួស្តី ជ័យមង្គលក្នុង ពិធីរៀបអាពាហ៍ពិពាហ៍ កូនប្រុស-ស្រី របស់យើងខ្ញុំ។\n" +
    "ពិសាភោជនាហារប្រព្រឹត្តនៅ ថ្ងៃសៅរ៍ ១៤កើត ខែមាឃ ឆ្នាំមមី អដ្ឋស័ក ព.ស.២៥៧០ ត្រូវនឹងថ្ងៃ ទី២០ ខែកុម្ភៈ ឆ្នាំ២០២៧ វេលាម៉ោង ៤:០០ ល្ងាច ស្ថិតនៅគេហដ្ឋានខាងស្រី ភូមិព្រែកហូរលិច១ សង្កាត់ព្រែកហូរ ក្រុងតាខ្មៅ ខេត្តកណ្តាល ដោយមេត្រីភាព។ សូមអរគុណ!",
  love_story_json: [
    { image_url: null, caption_km: "ពីមិត្តភាព ដុះដាលជាស្នេហា", caption_en: "From friendship, love quietly grew." },
    { image_url: null, caption_km: "ដៃក្នុងដៃ ដើរទៅមុខជាមួយគ្នា", caption_en: "Hand in hand, every step forward." },
    { image_url: null, caption_km: "ថ្ងៃនេះ យើងសន្យាជារៀងរហូត", caption_en: "Today, we promise forever." },
  ],
  schedule_json: [
    { time_km: "៦:៣០ ព្រឹក", time_en: "06:30 AM", title_km: "ហែជំនូន", title_en: "Procession of Gifts", icon_type: "procession" },
    { time_km: "៧:៣០ ព្រឹក", time_en: "07:30 AM", title_km: "ពិធីបំពាក់ចិញ្ចៀន", title_en: "Ring Ceremony", icon_type: "ring" },
    { time_km: "៨:៣០ ព្រឹក", time_en: "08:30 AM", title_km: "ពិធីកាត់សក់បង្កក់សិរី", title_en: "Hair-Cutting Ceremony", icon_type: "haircut" },
    { time_km: "១០:៣០ ព្រឹក", time_en: "10:30 AM", title_km: "ពិធីសំពះផ្ទឹម និងចងដៃ", title_en: "Blessing & Wrist-Tying", icon_type: "blessing" },
    { time_km: "៤:០០ ល្ងាច", time_en: "04:00 PM", title_km: "ពិសាភោជនាហារពេលល្ងាច", title_en: "Evening Banquet", icon_type: "feast" },
  ],
  palette_json: THEMES[0].palette,
  cover_photo_url: null, envelope_bg_url: null, arch_photo_url: null,
  couple_photo_url: null, candlelight_photo_url: null,
  gallery_urls: [], gallery_pos: [], khqr_aba_url: null, khqr_acleda_url: null, music_url: null,
};

/** Fill gaps in a DB row with defaults so the UI never crashes on null/empty JSON. */
export function normalizeWedding(row: Partial<Wedding> | null | undefined): Wedding {
  const d = DEFAULT_WEDDING;
  const r: any = { ...(row ?? {}) };
  const out: any = { ...d };
  for (const k of Object.keys(d)) {
    const v = r[k];
    if (v !== null && v !== undefined && v !== "") out[k] = v;
  }
  out.palette_json = { ...d.palette_json, ...(r.palette_json ?? {}) };
  if (!Array.isArray(out.love_story_json)) out.love_story_json = d.love_story_json;
  if (!Array.isArray(out.schedule_json)) out.schedule_json = d.schedule_json;
  if (!Array.isArray(out.gallery_urls)) out.gallery_urls = [];
  if (!Array.isArray(out.gallery_pos)) out.gallery_pos = [];
  return out as Wedding;
}
