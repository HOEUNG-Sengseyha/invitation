import type { Lang } from "./types";

const KH = "០១២៣៤៥៦៧៨៩";
export const toKh = (v: string | number) => String(v).replace(/\d/g, (d) => KH[+d]);
export const num = (v: string | number, lang: Lang) => (lang === "km" ? toKh(v) : String(v));
export const pad2 = (n: number) => String(n).padStart(2, "0");

export const KH_MONTHS = ["មករា", "កុម្ភៈ", "មីនា", "មេសា", "ឧសភា", "មិថុនា", "កក្កដា", "សីហា", "កញ្ញា", "តុលា", "វិច្ឆិកា", "ធ្នូ"];
export const KH_WEEKDAYS = ["អាទិត្យ", "ច័ន្ទ", "អង្គារ", "ពុធ", "ព្រហស្បតិ៍", "សុក្រ", "សៅរ៍"];
const EN_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const EN_WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** Calendar parts in Cambodia time, regardless of the viewer's timezone. */
export function dateParts(iso: string) {
  const d = new Date(iso);
  const f = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Phnom_Penh", year: "numeric", month: "numeric", day: "numeric", weekday: "short" });
  const p: Record<string, string> = {};
  f.formatToParts(d).forEach((x) => (p[x.type] = x.value));
  const wd = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday);
  return { year: +p.year, month: +p.month - 1, day: +p.day, weekday: wd < 0 ? 0 : wd };
}
export function dateWords(iso: string, lang: Lang) {
  const p = dateParts(iso);
  return lang === "km"
    ? { weekday: KH_WEEKDAYS[p.weekday], day: toKh(p.day), month: KH_MONTHS[p.month], year: toKh(p.year) }
    : { weekday: EN_WEEKDAYS[p.weekday], day: String(p.day), month: EN_MONTHS[p.month], year: String(p.year) };
}

export const T = {
  km: {
    welcome: "សិរីសួស្តីអាពាហ៍ពិពាហ៍", welcomeEn: "The Wedding Invitation",
    dear: "គោរពអញ្ជើញ៖", tap: "ចុចដើម្បីបើក", tapSeal: "សូមចុចលើត្រា ដើម្បីបើកធៀបការ", invited: "សូមគោរពអញ្ជើញ", where: "ទីកន្លែង",
    day: "ថ្ងៃ", date: "ទី", month: "ខែ", year: "ឆ្នាំ",
    scroll: "អូសចុះក្រោម",
    groomSide: "មាតាបិតាកូនកំលោះ", brideSide: "មាតាបិតាកូនក្រមុំ",
    and: "និង", mr: "លោក", mrs: "និងលោកស្រី",
    groom: "កូនកំលោះ", bride: "កូនក្រមុំ",
    countdown: "រាប់ថយក្រោយ", d: "ថ្ងៃ", h: "ម៉ោង", m: "នាទី", s: "វិនាទី",
    blessing: "សូមឲ្យក្តីស្រឡាញ់នេះ ស្ថិតស្ថេរជារៀងរហូត",
    programme: "កម្មវិធី", story: "ដំណើរស្នេហា",
    candle: "ពរជ័យពន្លឺទៀន", candleHint: "ប៉ះទឹក ដើម្បីបញ្ចេញគោមផ្កាឈូក",
    gallery: "កម្រងរូបថតមុនអាពាហ៍ពិពាហ៍", venue: "ទីតាំង",
    openMap: "បើកក្នុង Google Maps", saveCal: "រក្សាទុកក្នុងប្រតិទិន",
    gift: "ចំណងដៃ", giftNote: "ការចូលរួមរបស់លោកអ្នក គឺជាកិត្តិយសដ៏ធំបំផុតសម្រាប់យើងខ្ញុំ", saveQr: "រក្សាទុករូប QR",
    thanks: "សូមអរគុណ", share: "ចែករំលែក", copy: "ចម្លងតំណ", copied: "បានចម្លង!",
    music: "តន្ត្រី", lang: "EN",
    wishTitle: "ពាក្យជូនពរ", wishPlaceholder: "សរសេរពាក្យជូនពរសម្រាប់គូស្វាមីភរិយា…", wishSend: "ផ្ញើពាក្យជូនពរ", wishThanks: "សូមអរគុណសម្រាប់ពាក្យជូនពរ 💛", wishLimit: "លោកអ្នកបានផ្ញើពាក្យជូនពរគ្រប់ចំនួនហើយ", wishNone: "ក្លាយជាអ្នកដំបូងដែលជូនពរ",
    rsvpTitle: "ឆ្លើយតបការអញ្ជើញ", rsvpAsk: "តើលោកអ្នកអាចចូលរួមបានទេ?", coming: "ខ្ញុំនឹងចូលរួម", declined: "សូមអភ័យទោស មិនអាចចូលរួមបាន",
    people: "ចំនួនអ្នកចូលរួម", send: "បញ្ជូន", sending: "កំពុងបញ្ជូន…", rsvpYes: "សូមអរគុណ! យើងរង់ចាំជួបលោកអ្នក 🙏", rsvpNo: "សូមអរគុណដែលបានជូនដំណឹង។ យើងសូមអរគុណចំពោះក្តីគោរព 🙏", rsvpChange: "ផ្លាស់ប្តូរចម្លើយ", rsvpErr: "មានបញ្ហា សូមព្យាយាមម្តងទៀត",
  },
  en: {
    welcome: "សិរីសួស្តីអាពាហ៍ពិពាហ៍", welcomeEn: "The Wedding Invitation",
    dear: "Dear", tap: "Tap to open", tapSeal: "Tap the seal to open", invited: "You are cordially invited", where: "Venue",
    day: "Day", date: "Date", month: "Month", year: "Year",
    scroll: "Scroll",
    groomSide: "Parents of the Groom", brideSide: "Parents of the Bride",
    and: "and", mr: "Mr.", mrs: "and Mrs.",
    groom: "The Groom", bride: "The Bride",
    countdown: "Countdown", d: "Days", h: "Hours", m: "Minutes", s: "Seconds",
    blessing: "May this love last forever",
    programme: "Programme", story: "Our Story",
    candle: "Candlelight Blessing", candleHint: "Touch the water to release a lotus lantern",
    gallery: "Pre-Wedding Gallery", venue: "Venue",
    openMap: "Open in Google Maps", saveCal: "Save to Calendar",
    gift: "Wedding Gift", giftNote: "Your presence is the greatest gift of all", saveQr: "Save QR Image",
    thanks: "Thank You", share: "Share", copy: "Copy link", copied: "Copied!",
    music: "Music", lang: "ខ្មែរ",
    wishTitle: "Wishes", wishPlaceholder: "Write a wish for the couple…", wishSend: "Send wish", wishThanks: "Thank you for your wish 💛", wishLimit: "You have reached the wish limit", wishNone: "Be the first to leave a wish",
    rsvpTitle: "RSVP", rsvpAsk: "Will you be able to join us?", coming: "I'll be there", declined: "Sorry, I can't make it",
    people: "Number of guests", send: "Send", sending: "Sending…", rsvpYes: "Thank you! We can't wait to see you 🙏", rsvpNo: "Thank you for letting us know. You will be missed 🙏", rsvpChange: "Change my answer", rsvpErr: "Something went wrong, please try again",
  },
} as const;
export type Dict = (typeof T)["km"];

/** "ហឿង សេងសីហា" → "សេងសីហា" (given name; family name comes first in Khmer). */
export const khGiven = (full: string) => {
  const parts = (full || "").trim().split(/\s+/);
  return (parts.length > 1 ? parts.slice(1) : parts).join(" ");
};
