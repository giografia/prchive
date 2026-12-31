import { useLayoutEffect, useRef } from "react";
import { gsap, reducedMotion } from "./motion";

// Slides list items from their old position to their new one
// whenever the list changes (move, add, remove).
export default function useFlipList(listRef, duration = 0.45) {
  const previous = useRef(new Map());

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) {
      previous.current = new Map();
      return;
    }

    const next = new Map();
    for (const el of list.children) {
      const key = el.dataset.flipKey;
      const top = el.offsetTop;
      next.set(key, top);

      const before = previous.current.get(key);
      if (before !== undefined && before !== top && !reducedMotion()) {
        // start from where the item is on screen right now, so quick
        // repeated clicks do not make it jump
        const y = Number(gsap.getProperty(el, "y")) || 0;
        gsap.fromTo(
          el,
          { y: before - top + y },
          {
            y: 0,
            duration,
            ease: "expo.out",
            overwrite: true,
            clearProps: "transform",
          },
        );
      }
    }
    previous.current = next;
  });
}
