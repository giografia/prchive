import { useRef } from "react";
import { cursorEffects, gsap, reducedMotion, useGSAP } from "../utils/motion";
import "./Backdrop.css";

// Two big plate outlines behind the page. They roll as you scroll, at
// different speeds, and drift a little with the cursor.
export default function Backdrop() {
  const ref = useRef(null);

  useGSAP(
    (context, contextSafe) => {
      if (reducedMotion()) return;
      const layers = gsap.utils.toArray(".backdrop__layer").map((el, i) => {
        const to = (prop) =>
          gsap.quickTo(el, prop, { duration: 0.9, ease: "power3.out" });
        return {
          depth: i + 1,
          x: to("x"),
          y: to("y"),
          rotation: to("rotation"),
        };
      });
      const cursor = { x: 0, y: 0 };

      const place = contextSafe(() => {
        for (const layer of layers) {
          layer.x(cursor.x * 26 * layer.depth);
          layer.y(
            cursor.y * 18 * layer.depth - window.scrollY * 0.16 * layer.depth,
          );
          layer.rotation(window.scrollY * -0.09 * layer.depth);
        }
      });
      const onMove = (e) => {
        cursor.x = e.clientX / window.innerWidth - 0.5;
        cursor.y = e.clientY / window.innerHeight - 0.5;
        place();
      };

      window.addEventListener("scroll", place, { passive: true });
      if (cursorEffects()) window.addEventListener("pointermove", onMove);
      return () => {
        window.removeEventListener("scroll", place);
        window.removeEventListener("pointermove", onMove);
      };
    },
    { scope: ref },
  );

  return (
    <div className="backdrop" ref={ref} aria-hidden="true">
      {["back", "front"].map((name) => (
        <svg
          key={name}
          className={`backdrop__layer backdrop__layer--${name}`}
          viewBox="0 0 200 200"
        >
          <circle cx="100" cy="100" r="98" />
          <circle cx="100" cy="100" r="88" />
          <circle cx="100" cy="100" r="20" />
          {/* four grip slots, so you can see it turn */}
          <path d="M67 34a74 74 0 0166 0M166 67a74 74 0 010 66M133 166a74 74 0 01-66 0M34 133a74 74 0 010-66" />
        </svg>
      ))}
    </div>
  );
}
