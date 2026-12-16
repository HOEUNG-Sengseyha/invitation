"use client";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);
export { gsap, ScrollTrigger };

/** Scroll reveals. Khmer-safe: clip-path uses negative insets and is cleared afterwards; line masks carry .4em padding in CSS. */
export function setupReveals(root: HTMLElement) {
  return gsap.context(() => {
    const trig = (el: Element, start = "top 88%") => ({ trigger: el, start, once: true });

    gsap.utils.toArray<HTMLElement>("[data-r]").forEach((el) => {
      gsap.from(el, { y: 30, opacity: 0, duration: 1.1, ease: "power3.out", scrollTrigger: trig(el), clearProps: "transform,opacity" });
    });

    gsap.utils.toArray<HTMLElement>("[data-clip]").forEach((el) => {
      gsap.fromTo(
        el,
        { clipPath: "inset(-40% 110% -40% -10%)" },
        { clipPath: "inset(-40% -10% -40% -10%)", duration: 1.5, ease: "power3.inOut", scrollTrigger: trig(el), onComplete: () => gsap.set(el, { clearProps: "clipPath" }) }
      );
    });

    gsap.utils.toArray<HTMLElement>("[data-lines]").forEach((el) => {
      const lines = el.querySelectorAll(".line-in");
      gsap.from(lines, { yPercent: 115, duration: 1.1, ease: "power4.out", stagger: 0.12, scrollTrigger: trig(el, "top 90%"), clearProps: "transform" });
    });

    // lace card: rises out of the page with a slight 3D tilt, settles, then one soft sheen passes over it
    gsap.utils.toArray<HTMLElement>("[data-lace]").forEach((el) => {
      gsap.fromTo(el, { y: 70, rotateX: -16, scale: 0.93, opacity: 0, transformPerspective: 900, transformOrigin: "50% 100%" },
        { y: 0, rotateX: 0, scale: 1, opacity: 1, duration: 1.7, ease: "expo.out", scrollTrigger: trig(el, "top 86%"),
          onComplete: () => { gsap.set(el, { clearProps: "transform,opacity" }); el.classList.add("lace-sheen"); } });
    });

    gsap.utils.toArray<HTMLElement>("[data-pop]").forEach((el) => {
      gsap.from(el, { scale: 0.9, opacity: 0, duration: 1.2, ease: "power3.out", scrollTrigger: trig(el), clearProps: "transform,opacity" });
    });
  }, root);
}

/** Programme: thread draws down with scroll; each icon draws + glows when reached. */
export function setupProgramme(root: HTMLElement) {
  return gsap.context(() => {
    const wrap = root.querySelector("[data-prog]");
    if (!wrap) return;
    const thread = wrap.querySelector(".prog-thread");
    gsap.set(thread, { scaleY: 0 });
    gsap.to(thread, { scaleY: 1, ease: "none", scrollTrigger: { trigger: wrap.querySelector(".prog-thread")!.parentElement, start: "top 60%", end: "bottom 70%", scrub: 0.6 } });
    gsap.utils.toArray<HTMLElement>(".prog-item", wrap).forEach((item) => {
      const paths = item.querySelectorAll(".prog-path");
      gsap.set(paths, { strokeDasharray: 1, strokeDashoffset: 1 });
      const glow = item.querySelector(".prog-glow");
      gsap.timeline({ scrollTrigger: { trigger: item, start: "top 68%", once: true } })
        .to(paths, { strokeDashoffset: 0, duration: 1.3, ease: "power2.inOut", stagger: 0.12 })
        .to(glow, { opacity: 1, duration: 0.8 }, 0.5)
        .to(item.querySelector(".prog-icon"), { boxShadow: "0 0 22px color-mix(in srgb, var(--foil-mid) 80%, transparent)", duration: 0.8 }, 0.5);
    });
  }, root);
}
