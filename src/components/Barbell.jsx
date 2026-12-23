import { plateSpec } from "../data/plates";
import "./Barbell.css";

// Side view of an Olympic bar in millimetres, origin at its centre.
// Everything is true to size except plate thickness, which is exaggerated so
// the thin plates can still be told apart.
const SLEEVE_START = 685;
const SLEEVE_END = 1100;
const THICKNESS = 1.7;
const COLLAR = 34;
const RADIUS = 225;

const VIEWS = {
  full: { x: -1120, width: 2240 },
  end: { x: 470, width: 650 },
  // more of the shaft, cropped from the left when there is less room
  wide: { x: 120, width: 1000 },
};

function layout(plates, unit) {
  const specs = plates.map((w) => plateSpec(w, unit)).filter(Boolean);
  const natural = specs.reduce((sum, p) => sum + p.t * THICKNESS + 2, 0);
  const room = SLEEVE_END - SLEEVE_START - COLLAR - 12;
  const squeeze = Math.min(1, room / Math.max(1, natural));
  let x = SLEEVE_START;
  const placed = specs.map((spec) => {
    const width = spec.t * THICKNESS * squeeze;
    const plate = { ...spec, x, width };
    x += width + 2 * squeeze;
    return plate;
  });
  return { placed, end: x };
}

function Sleeve({ placed, end, mirrored, labels }) {
  return (
    <g transform={mirrored ? "scale(-1 1)" : undefined}>
      <rect
        className="barbell__sleeve"
        x={SLEEVE_START - 30}
        y="-25"
        width={SLEEVE_END - SLEEVE_START + 30}
        height="50"
        rx="4"
      />
      <rect
        className="barbell__stop"
        x={SLEEVE_START - 30}
        y="-42"
        width="30"
        height="84"
        rx="4"
      />
      {placed.map((p, i) => (
        <g key={`${i}-${p.w}`} className="barbell__plate" style={{ "--i": i }}>
          <rect
            className={`plate--${p.color}`}
            x={p.x}
            y={-p.d / 2}
            width={p.width}
            height={p.d}
            rx="7"
          />
          {/* the lip around the edge of a steel plate */}
          <rect
            className="barbell__lip"
            x={p.x + p.width * 0.3}
            y={-p.d / 2 + 5}
            width={p.width * 0.4}
            height={p.d - 10}
            rx="4"
          />
          {labels && p.width > 24 && (
            <text
              className={`barbell__number plate-text--${p.color}`}
              transform={`translate(${p.x + p.width / 2} ${-p.d / 2 + 44}) scale(${mirrored ? -1 : 1} 1)`}
              fontSize={String(p.w).length > 2 ? 17 : 25}
            >
              {p.w}
            </text>
          )}
        </g>
      ))}
      {placed.length > 0 && (
        <rect
          className="barbell__collar"
          x={end + 2}
          y="-40"
          width={COLLAR}
          height="80"
          rx="5"
          style={{ "--i": placed.length }}
        />
      )}
    </g>
  );
}

export default function Barbell({
  plates,
  unit,
  view = "full",
  label,
  labels = false,
  loading = false,
  ghost = false,
  className = "",
  ...rest
}) {
  const { placed, end } = layout(plates, unit);
  // the bar stands on its biggest plate, or lies on the floor when empty
  const radius = Math.max(42, ...placed.map((p) => p.d / 2));
  const { x, width } = VIEWS[view];
  const classes = ["barbell", `barbell--${view}`, className];
  if (loading) classes.push("barbell--loading");
  if (ghost) classes.push("barbell--ghost");

  return (
    <svg
      className={classes.filter(Boolean).join(" ")}
      viewBox={`${x} ${-RADIUS - 3} ${width} ${RADIUS * 2 + 3}`}
      preserveAspectRatio="xMaxYMax slice"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      {...rest}
    >
      <g
        className="barbell__bar"
        style={{ transform: `translateY(${RADIUS - radius}px)` }}
      >
        <rect
          className="barbell__shaft"
          x={-SLEEVE_START + 10}
          y="-15"
          width={(SLEEVE_START - 10) * 2}
          height="30"
        />
        {view === "full" && (
          <Sleeve placed={placed} end={end} mirrored labels={labels} />
        )}
        <Sleeve placed={placed} end={end} labels={labels} />
      </g>
    </svg>
  );
}
