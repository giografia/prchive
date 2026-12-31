import { useRef } from "react";
import PageLink from "./PageLink";
import { useAppData } from "../context/useAppData";
import { formatSet, plateLabel } from "../data/plates";
import { gsap, reducedMotion, useGSAP } from "../utils/motion";
import Plate from "./Plate";
import SplitText from "./reactbits/SplitText";
import "./SessionResult.css";

function getTitle(records) {
  if (records.length === 0) return "Session saved";
  if (records.length === 1) return "New record";
  return `${records.length} new records`;
}

// Three white lights: how judges pass a lift in competition.
export default function SessionResult({ result }) {
  const { unit } = useAppData();
  const ref = useRef(null);
  const { records, setCount } = result;

  useGSAP(
    () => {
      if (reducedMotion()) return;
      const lights = gsap.utils.toArray(".result__light");
      gsap
        .timeline()
        .from(lights, {
          backgroundColor: "#3a464f",
          boxShadow: "0 0 0px 0px rgba(255,255,255,0)",
          duration: 0.12,
          stagger: 0.22,
          delay: 0.25,
          clearProps: "backgroundColor,boxShadow",
        })
        .from(
          ".result__record",
          {
            x: 48,
            opacity: 0,
            duration: 0.6,
            ease: "expo.out",
            stagger: 0.08,
            clearProps: "transform,opacity",
          },
          "-=0.1",
        );
    },
    { scope: ref },
  );

  return (
    <div className="result" ref={ref} role="status">
      <div className="result__lights" aria-hidden="true">
        <span className="result__light" />
        <span className="result__light" />
        <span className="result__light" />
      </div>
      <div className="result__text">
        <SplitText
          tag="h2"
          className="result__title"
          text={getTitle(records)}
          trigger="load"
          textAlign="left"
          duration={0.6}
          delay={18}
        />
        <p>
          {setCount} {setCount === 1 ? "set" : "sets"} logged
          {records.length > 0 ? ", and you beat your best on:" : "."}
        </p>
      </div>
      {records.length > 0 && (
        <ul className="result__records">
          {records.map(({ id, name, best, bodyweight, tone }) => (
            <li key={id} className="result__record">
              <PageLink to={`/progress/${id}`}>
                <Plate
                  tone={tone}
                  label={plateLabel(best, bodyweight, unit)}
                  size={56}
                />
                <span>
                  <strong>{name}</strong>
                  {formatSet(best, bodyweight, unit)}
                </span>
              </PageLink>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
