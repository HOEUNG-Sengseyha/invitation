"use client";
import InvitationApp from "@/components/invitation/InvitationApp";
import { DEFAULT_WEDDING } from "@/lib/defaults";

/** Rendered inside the Studio's iframe; the draft arrives via postMessage. Protected by middleware (/admin/*). */
export default function Preview() {
  return <InvitationApp wedding={DEFAULT_WEDDING} preview />;
}
