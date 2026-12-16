import type { Palette } from "./types";

export const THEMES: { id: string; name: string; palette: Palette }[] = [
  { id: "ivory", name: "Ivory & Champagne", palette: { paper: "#efe6d2", deep: "#3b3326", foil_start: "#a38b5b", foil_mid: "#d8c49a", foil_end: "#f7efdc", cream: "#fffaf0", accent: "#7c8b6a", envelope: "#6f7f4a" } },
  { id: "olive", name: "Olive & Gold", palette: { paper: "#e6e2cc", deep: "#262b1b", foil_start: "#9a7b2f", foil_mid: "#d4b25a", foil_end: "#f6e6a8", cream: "#f8f5e4", accent: "#6b7a3c", envelope: "#58702a" } },
  { id: "rose", name: "Cream & Rose Gold", palette: { paper: "#f3e4dc", deep: "#40282a", foil_start: "#b0766a", foil_mid: "#e0aa9a", foil_end: "#fbe6dc", cream: "#fff6f1", accent: "#b9808a", envelope: "#9c5d5d" } },
  { id: "navy", name: "Royal Navy & Silver", palette: { paper: "#dfe3ea", deep: "#101a33", foil_start: "#7f8aa0", foil_mid: "#c3cad8", foil_end: "#f4f6fa", cream: "#f6f8fc", accent: "#4a5f94", envelope: "#2d4170" } },
  // Template: brown velvet · olive · ivory · champagne. Also switches on the lace card (with its entrance animation) and the dress-code section.
  { id: "velvet", name: "Velvet Folio (template)", palette: { paper: "#f1e7d3", deep: "#2a1a12", foil_start: "#a47f48", foil_mid: "#d8be8b", foil_end: "#f6ead0", cream: "#fcf6e9", accent: "#6b7340", envelope: "#4b2f22", tpl: "velvet" } },
];
export const PALETTE_KEYS: ("paper" | "deep" | "foil_start" | "foil_mid" | "foil_end" | "cream" | "accent" | "envelope")[] = ["paper", "deep", "foil_start", "foil_mid", "foil_end", "cream", "accent", "envelope"];
