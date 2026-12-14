"use client";
import { createContext, useContext } from "react";
import type { Lang, Wedding } from "@/lib/types";
import { T, type Dict } from "@/lib/khmer";

export interface InviteCtx {
  w: Wedding; lang: Lang; t: Dict; guest: string; setLang: (l: Lang) => void;
}
export const Ctx = createContext<InviteCtx | null>(null);
export function useInvite() {
  const c = useContext(Ctx);
  if (!c) throw new Error("InviteCtx missing");
  return c;
}
export const dictFor = (l: Lang) => T[l] as Dict;
