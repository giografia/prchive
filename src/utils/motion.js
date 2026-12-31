import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export const reducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Cursor effects only make sense with a mouse or trackpad
export const cursorEffects = () =>
  !reducedMotion() &&
  window.matchMedia("(hover: hover) and (pointer: fine)").matches;

export { gsap, useGSAP };
