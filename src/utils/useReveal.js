import { gsap, reducedMotion, useGSAP } from "./motion";

// Brings in items that start below the fold when they scroll into view.
// Whatever is already on screen stays still, so nothing makes you wait.
// A plate inside the item rolls into place along with it.
export default function useReveal(scope, selector, dependencies = []) {
  useGSAP(
    (context, contextSafe) => {
      if (reducedMotion()) return;
      const below = gsap.utils
        .toArray(scope.current?.querySelectorAll(selector) ?? [])
        .filter((el) => el.getBoundingClientRect().top > window.innerHeight);
      if (below.length === 0) return;
      gsap.set(below, { opacity: 0, y: 56 });

      const show = contextSafe((items) => {
        gsap.to(items, {
          opacity: 1,
          y: 0,
          duration: 0.7,
          ease: "expo.out",
          stagger: 0.07,
          clearProps: "transform,opacity",
        });
        const plates = items
          .map((el) => el.querySelector(".plate"))
          .filter(Boolean);
        if (plates.length > 0) {
          gsap.from(plates, {
            x: 90,
            rotation: 200,
            duration: 1,
            ease: "power3.out",
            stagger: 0.07,
            clearProps: "transform",
          });
        }
      });

      const observer = new IntersectionObserver((entries) => {
        const items = entries
          .filter((entry) => entry.isIntersecting)
          .map((entry) => entry.target);
        if (items.length === 0) return;
        items.forEach((el) => observer.unobserve(el));
        show(items);
      });
      below.forEach((el) => observer.observe(el));
      return () => observer.disconnect();
    },
    { dependencies, revertOnUpdate: true },
  );
}
