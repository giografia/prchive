import { kgToDisplay } from "../data/sessions";
import { platesPerSide } from "../data/plates";
import { useAppData } from "../context/useAppData";
import Barbell from "./Barbell";
import "./Lift.css";

// One slab is always the same weight, so stacks compare between exercises.
const SLAB = { kg: 20, lb: 45 };

function Slabs({ count, ...rest }) {
  const height = Math.min(6, 45 / Math.max(1, count));
  const full = Math.floor(count);
  const slabs = Array.from({ length: full }, () => 1);
  if (count - full > 0.05) slabs.push(count - full);
  return (
    <svg className="lift" viewBox="0 0 65 45" aria-hidden="true" {...rest}>
      {slabs.map((part, i) => (
        <rect
          key={i}
          className="steel"
          x="12"
          y={45 - (i + part) * height}
          width="40"
          height={Math.max(0.6, part * height - 0.9)}
        />
      ))}
    </svg>
  );
}

// Reps counted the way you would in chalk: four strokes and one across.
function Tally({ count, ...rest }) {
  const shown = Math.min(count, 30);
  return (
    <svg
      className="lift lift--tally"
      viewBox="0 0 65 45"
      {...rest}
      aria-hidden="true"
    >
      {Array.from({ length: shown }, (_, i) => {
        const group = Math.floor(i / 5);
        const x = 4 + (group % 3) * 21;
        const y = shown > 15 ? 3 + Math.floor(group / 3) * 21 : 13;
        const n = i % 5;
        return (
          <path
            key={i}
            d={
              n === 4
                ? `M${x - 2} ${y + 15}L${x + 16} ${y + 3}`
                : `M${x + n * 4.5} ${y}v18`
            }
          />
        );
      })}
    </svg>
  );
}

// Small picture of a set: the end of the bar for barbell lifts, a tally of
// reps for bodyweight, a stack of slabs for everything else.
export default function Lift({ set, kind, ...rest }) {
  const { unit, barWeight } = useAppData();
  const weight = kgToDisplay(set.kg, unit);

  if (kind === "bar") {
    return (
      <Barbell
        view="end"
        className="lift"
        plates={platesPerSide(weight, unit, barWeight).plates}
        unit={unit}
        {...rest}
      />
    );
  }
  return kind === "bodyweight" ? (
    <Tally count={set.reps} {...rest} />
  ) : (
    <Slabs count={weight / SLAB[unit]} {...rest} />
  );
}
