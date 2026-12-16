import type { Pos } from "./types";

export const CENTER: Pos = { x: 50, y: 50 };
export const posAt = (a: Pos[] | undefined, i: number): Pos => a?.[i] ?? CENTER;
export const posCss = (p?: Pos) => `${(p ?? CENTER).x}% ${(p ?? CENTER).y}%`;
/** Gallery tiles cycle through these frames, in the admin editor and on the invitation alike. */
export const GALLERY_RATIOS = ["3/4", "1/1", "4/5", "3/2", "4/5", "1/1"];
export const galleryRatio = (i: number) => GALLERY_RATIOS[i % GALLERY_RATIOS.length];
