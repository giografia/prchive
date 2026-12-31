import { cursorEffects, gsap, useGSAP } from "./motion";

const REACH = 70;

// Plates make room for the cursor, as if you ran a hand along the bar
export default function useBarCursor(scope) {
  useGSAP(
    (context, contextSafe) => {
      const root = scope.current;
      if (!root || !cursorEffects()) return;
      let bar = null;

      const settle = contextSafe((el) => {
        gsap.to(el.querySelectorAll(".barbell__plate"), {
          x: 0,
          scaleY: 1,
          duration: 0.6,
          ease: "expo.out",
          overwrite: true,
        });
      });
      const move = contextSafe((e) => {
        const next = e.target.closest(".day")?.querySelector(".barbell");
        if (bar && bar !== next) settle(bar);
        bar = next ?? null;
        if (!bar) return;
        const left = bar.getBoundingClientRect().left;
        const plates = [...bar.querySelectorAll(".barbell__plate")].map(
          (el) => {
            const distance =
              left + el.offsetLeft + el.offsetWidth / 2 - e.clientX;
            const near = Math.max(0, 1 - Math.abs(distance) / REACH);
            return { el, distance, near };
          },
        );
        // The collar is on the left, so plates only slide outwards, and
        // each one pushes everything behind it by the same amount
        const push = Math.max(
          0,
          ...plates.filter((p) => p.distance > 0).map((p) => p.near),
        );
        for (const { el, distance, near } of plates) {
          gsap.to(el, {
            x: distance > 0 ? push * 18 : 0,
            scaleY: 1 + near * 0.12,
            opacity: 1,
            duration: 0.35,
            ease: "power3.out",
            overwrite: true,
          });
        }
      });
      const leave = () => {
        if (bar) settle(bar);
        bar = null;
      };

      root.addEventListener("pointermove", move);
      root.addEventListener("pointerleave", leave);
      return () => {
        root.removeEventListener("pointermove", move);
        root.removeEventListener("pointerleave", leave);
      };
    },
    { scope },
  );
}
