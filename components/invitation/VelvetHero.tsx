"use client";
import { useState } from "react";
import { useInvite } from "./ctx";
import Photo from "./Photo";
import { khGiven, dateWords } from "@/lib/khmer";

/** Optional decorative picture: shows only when the file exists in /public/img (put your own licensed files there). */
function Slot({ file, className }: { file: string; className: string }) {
  const [ok, setOk] = useState(true);
  if (!ok) return null;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/img/${file}`} alt="" className={className} draggable={false} onError={() => setOk(false)} />;
}

/** Velvet Folio hero: couple photo in an oval gold frame, bouquet + vine, names, date row. */
export default function VelvetHero() {
  const { w, lang, t } = useInvite();
  const dw = dateWords(w.wedding_date_iso, lang);
  const gK = khGiven(w.groom_name_km), bK = khGiven(w.bride_name_km);
  return (
    <section id="top" className="vh">
      <div className="vh-frame">
        <Photo url={w.cover_photo_url} pos={undefined} className="vh-photo" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="vh-ring" src="/kit/monogram-blank.webp" alt="" draggable={false} />
      </div>
      <Slot file="amaranthus.webp" className="vh-vine" />
      <Slot file="bouquet.webp" className="vh-bq" />
      <Slot file="orchid.webp" className="vh-orc" />

      <div className="vh-text">
        <div data-r className="foil f-moulpali km vh-ttl">{w.invitation_title_km || t.welcome}</div>
        <div data-r className="vh-we f-serif">The Wedding Of</div>
        <div data-r className="vh-kn km f-moulpali">{gK} <span>&amp;</span> {bK}</div>
        <div data-r className="vh-en f-script">{w.groom_short_en[0] + w.groom_short_en.slice(1).toLowerCase()} <span>&amp;</span> {w.bride_short_en[0] + w.bride_short_en.slice(1).toLowerCase()}</div>
        <div data-r className="vh-when">
          <div className="km f-body">{dw.weekday}</div>
          <b className="f-serif">{dw.day}</b>
          <div className="km f-body">{dw.month} {dw.year}</div>
        </div>
        <p data-r className="vh-time km f-body"><b>{w.ceremony_time_km}</b><br />{w.lunar_date_km}</p>
      </div>
    </section>
  );
}
