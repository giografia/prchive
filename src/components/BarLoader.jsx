import { useState } from "react";
import { PLATES, barTotal, plateSpec, platesPerSide } from "../data/plates";
import Barbell from "./Barbell";
import "./BarLoader.css";

// Shows the set you're on as a loaded bar, and lets you set its weight by
// putting plates on. `total` is in the current unit. `isLast` means the
// weight is last time's, shown faded until you change or tick it.
export default function BarLoader({
  name,
  setLabel,
  total,
  isLast,
  unit,
  barWeight,
  onChange,
}) {
  // Remembers which plates were tapped, so 20 + 20 doesn't turn into 25 + 15.
  const [tapped, setTapped] = useState(null);
  const { plates, leftover } =
    tapped &&
    tapped.unit === unit &&
    barTotal(tapped.plates, barWeight) === total
      ? { plates: tapped.plates, leftover: 0 }
      : platesPerSide(total, unit, barWeight);

  function load(next) {
    setTapped({ plates: next, unit });
    onChange(barTotal(next, barWeight));
  }
  const add = (w) => load([...plates, w].sort((a, b) => b - a));

  let text;
  if (total > 0 && total < barWeight)
    text = `Lighter than the ${barWeight} ${unit} bar`;
  else if (plates.length === 0) text = `Empty bar, ${barWeight} ${unit}`;
  else text = `${plates.join(" + ")} each side`;

  return (
    <div className="bar-loader">
      <p className="bar-loader__caption">
        <span className="bar-loader__set">
          {setLabel}
          {isLast ? ", last time" : ""}
        </span>
        <span className="num" aria-live="polite">
          {text}
          {leftover >= 0.5 && `, ${leftover} ${unit} can't be loaded`}
        </span>
      </p>
      <Barbell view="wide" plates={plates} unit={unit} labels ghost={isLast} />
      <div
        className="bar-loader__rack"
        role="group"
        aria-label={`Load plates for ${name}, both sides`}
      >
        {PLATES[unit].map(({ w }) => {
          const { color, d } = plateSpec(w, unit);
          return (
            <button
              key={w}
              type="button"
              className="disc"
              onClick={() => add(w)}
              disabled={plates.length >= 10}
              aria-label={`Add ${w} ${unit} to each side`}
            >
              <span
                className={`disc__face plate--${color} plate-text--${color}`}
                style={{ "--d": d / 450 }}
              >
                {w}
              </span>
            </button>
          );
        })}
      </div>
      <div className="bar-loader__actions">
        <button
          type="button"
          className="btn btn--small"
          onClick={() => load(plates.slice(0, -1))}
          disabled={plates.length === 0}
        >
          Take one off
        </button>
        <button
          type="button"
          className="btn btn--small"
          onClick={() => load([])}
          disabled={plates.length === 0}
        >
          Empty the bar
        </button>
      </div>
    </div>
  );
}
