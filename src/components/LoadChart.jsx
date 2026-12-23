import { useEffect, useRef, useState } from "react";
import { formatFull, formatMonthShort, formatShort } from "../data/dates";
import { plateSpec, platesPerSide } from "../data/plates";
import { formatSet, kgToDisplay } from "../data/sessions";
import { slabStep } from "../utils/slabs";
import RecordMark from "./RecordMark";
import "./LoadChart.css";

function niceStep(max) {
  const raw = max / 4;
  const size = 10 ** Math.floor(Math.log10(raw || 1));
  return [1, 2, 2.5, 5, 10].map((n) => n * size).find((n) => n >= raw);
}

// What one column is made of, bottom to top: [{ value, className }].
function barParts(weight, unit, barWeight) {
  if (weight < barWeight) return [{ value: weight, className: "steel" }];
  const { plates, leftover } = platesPerSide(weight, unit, barWeight);
  return [
    { value: barWeight, className: "steel" },
    ...plates.map((w) => ({
      value: w * 2,
      className: `plate--${plateSpec(w, unit).color}`,
    })),
    ...(leftover > 0 ? [{ value: leftover, className: "steel" }] : []),
  ];
}

function slabParts(value, step) {
  const parts = [];
  for (let left = value; left > 0.001; left -= step)
    parts.push({ value: Math.min(step, left), className: "steel" });
  return parts;
}

function Column({ parts, max, hollow }) {
  return (
    <span className={"load-chart__stack" + (hollow ? " is-hollow" : "")}>
      {parts.map((p, i) => (
        <span
          key={i}
          className={p.className}
          style={{ height: `${(p.value / max) * 100}%` }}
        />
      ))}
    </span>
  );
}

// One column per session, built from what was lifted: the bar and its plates,
// a stack of slabs, or a slab per rep. Drawn from zero, so column heights
// compare honestly.
export default function LoadChart({
  points,
  kind,
  unit,
  barWeight,
  recordIds,
  name,
}) {
  const [picked, setPicked] = useState(null);
  const scroller = useRef(null);
  const sided = points.some((p) => p.left || p.right);
  const bodyweight = kind === "bodyweight";
  const valueOf = (set) =>
    !set ? 0 : bodyweight ? set.reps : kgToDisplay(set.kg, unit);
  const highest = Math.max(
    ...points.map((p) =>
      sided ? Math.max(valueOf(p.left), valueOf(p.right)) : valueOf(p),
    ),
  );
  const step = niceStep(highest);
  const max = Math.ceil((highest * 1.06) / step) * step;
  const ticks = Array.from(
    { length: Math.round(max / step) },
    (_, i) => (i + 1) * step,
  );
  const slab = bodyweight ? 1 : slabStep(highest);
  const index =
    picked !== null && picked < points.length ? picked : points.length - 1;
  const point = points[index];

  // newest sessions first in view
  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, [points.length]);

  function onKeyDown(e) {
    const moves = {
      ArrowLeft: Math.max(0, index - 1),
      ArrowRight: Math.min(points.length - 1, index + 1),
      Home: 0,
      End: points.length - 1,
    };
    const next = moves[e.key];
    if (next === undefined) return;
    e.preventDefault();
    setPicked(next);
    const columns = scroller.current.querySelectorAll(".load-chart__col");
    columns[next].scrollIntoView({ inline: "nearest", block: "nearest" });
  }

  const parts = (set) =>
    kind === "bar"
      ? barParts(valueOf(set), unit, barWeight)
      : slabParts(valueOf(set), slab);

  let detail = "";
  if (kind === "bar") {
    const { plates } = platesPerSide(valueOf(point), unit, barWeight);
    if (plates.length > 0) detail = `${plates.join(" + ")} each side`;
  }

  return (
    <figure className="load-chart">
      <figcaption className="load-chart__readout">
        <span className="load-chart__value num">
          {sided
            ? ["left", "right"]
                .filter((s) => point[s])
                .map(
                  (s) =>
                    `${s === "left" ? "Left" : "Right"} ${formatSet(point[s], unit, kind)}`,
                )
                .join(", ")
            : formatSet(point, unit, kind)}
        </span>
        <span className="muted">
          {formatShort(point.date)}
          {detail && `, ${detail}`}
        </span>
        {recordIds.has(point.sessionId) && <RecordMark />}
      </figcaption>

      <div className="load-chart__frame">
        <div className="load-chart__axis" aria-hidden="true">
          {ticks.map((t) => (
            <span key={t} style={{ bottom: `${(t / max) * 100}%` }}>
              {t}
              {t === ticks[ticks.length - 1] &&
                (bodyweight ? " reps" : ` ${unit}`)}
            </span>
          ))}
        </div>
        <div
          className="load-chart__scroll"
          ref={scroller}
          tabIndex={0}
          role="slider"
          aria-label={`${name}, best set per session`}
          aria-valuemin={1}
          aria-valuemax={points.length}
          aria-valuenow={index + 1}
          aria-valuetext={`${formatFull(point.date)}, ${
            sided
              ? ["left", "right"]
                  .filter((s) => point[s])
                  .map((s) => `${s} ${formatSet(point[s], unit, kind)}`)
                  .join(", ")
              : formatSet(point, unit, kind)
          }`}
          onKeyDown={onKeyDown}
          onPointerLeave={(e) => e.pointerType === "mouse" && setPicked(null)}
        >
          <div className="load-chart__plot">
            {points.map((p, i) => {
              const month = formatMonthShort(p.date);
              const isNewMonth =
                i === 0 || month !== formatMonthShort(points[i - 1].date);
              return (
                <div
                  key={p.sessionId}
                  className={
                    "load-chart__col" + (i === index ? " is-picked" : "")
                  }
                  onPointerEnter={() => setPicked(i)}
                  onClick={() => setPicked(i)}
                >
                  <div className="load-chart__area">
                    {recordIds.has(p.sessionId) && (
                      <i
                        className="load-chart__light"
                        style={{
                          bottom: `calc(${
                            ((sided
                              ? Math.max(valueOf(p.left), valueOf(p.right))
                              : valueOf(p)) /
                              max) *
                            100
                          }% + 5px)`,
                        }}
                      />
                    )}
                    {sided ? (
                      <>
                        <Column parts={parts(p.left)} max={max} />
                        <Column parts={parts(p.right)} max={max} hollow />
                      </>
                    ) : (
                      <Column parts={parts(p)} max={max} />
                    )}
                  </div>
                  <span className="load-chart__month">
                    {isNewMonth ? month : ""}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="load-chart__legend muted">
        {sided && (
          <>
            <span>
              <i className="load-chart__key steel" /> Left
            </span>
            <span>
              <i className="load-chart__key is-hollow" /> Right
            </span>
          </>
        )}
        <span>
          {kind === "bar"
            ? "Each column is the bar and the plates on it, both sides together."
            : bodyweight
              ? "One slab is one rep."
              : `One slab is ${slab} ${unit}.`}
        </span>
        {recordIds.size > 0 && (
          <span>
            <i className="load-chart__key-light" /> New record that day
          </span>
        )}
      </div>
    </figure>
  );
}
