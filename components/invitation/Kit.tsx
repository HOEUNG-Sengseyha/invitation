"use client";
import { useId, useMemo, type CSSProperties } from "react";
import { KIT, type KitName } from "@/lib/kitSvg";

/** Decorative element from the Khmer Invitation Starter Kit (Someth Phay · somethphay.me). Gold follows the theme palette. */
export default function Kit({ name, className = "", style }: { name: KitName; className?: string; style?: CSSProperties }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const html = useMemo(() => KIT[name].svg.replaceAll("__U__", uid), [name, uid]);
  return <span aria-hidden className={`kit ${className}`} style={{ display: "block", aspectRatio: String(KIT[name].ratio), ...style }} dangerouslySetInnerHTML={{ __html: html }} />;
}
