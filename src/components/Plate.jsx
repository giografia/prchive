import { useRef } from "react";
import { gsap, reducedMotion, useGSAP } from "../utils/motion";
import "./Plate.css";

// Front view of a plate with a number stamped on it.
// Turns once when the number changes, never on the first render.
export default function Plate({ tone, label, size = 48 }) {
  const ref = useRef(null);
  const shown = useRef(label);

  useGSAP(
    () => {
      if (shown.current === label) return;
      shown.current = label;
      if (reducedMotion()) return;
      gsap.fromTo(
        ref.current,
        { rotation: -180 },
        { rotation: 0, duration: 0.8, ease: "expo.out", overwrite: true },
      );
    },
    { dependencies: [label] },
  );

  const fontSize = label.length > 4 ? 25 : label.length > 3 ? 29 : 34;
  return (
    <svg
      ref={ref}
      className="plate"
      data-tone={tone}
      width={size}
      height={size}
      viewBox="0 0 100 100"
      aria-hidden="true"
    >
      <circle className="plate__body" cx="50" cy="50" r="48" />
      <circle className="plate__ring" cx="50" cy="50" r="41" />
      {label ? (
        <text x="50" y="50" dy="0.36em" fontSize={fontSize}>
          {label}
        </text>
      ) : (
        <circle className="plate__hole" cx="50" cy="50" r="9" />
      )}
    </svg>
  );
}

export function BigPlate({ tone, label, caption }) {
  return (
    <svg
      className="plate plate--big"
      data-tone={tone}
      viewBox="0 0 200 200"
      aria-hidden="true"
    >
      <circle className="plate__body" cx="100" cy="100" r="99" />
      <circle className="plate__ring" cx="100" cy="100" r="93" />
      <circle className="plate__recess" cx="100" cy="100" r="86" />
      <circle className="plate__hub" cx="100" cy="100" r="21" />
      <circle className="plate__hole" cx="100" cy="100" r="11" />
      <text x="100" y="67" fontSize={label.length > 4 ? 35 : 42}>
        {label}
      </text>
      <text x="100" y="149" fontSize="19">
        {caption}
      </text>
    </svg>
  );
}
