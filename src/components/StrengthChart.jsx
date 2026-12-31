import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useRef } from "react";
import { useInView } from "motion/react";
import { reducedMotion } from "../utils/motion";
import "./StrengthChart.css";

const SIDE_NAMES = { left: "Left", right: "Right" };
const SIDE_COLORS = { left: "var(--text)", right: "var(--focus)" };

function ChartTooltip({ active, payload, unit, bodyweight }) {
  if (!active || !payload?.length) return null;
  const { dataKey, payload: point } = payload[0];
  if (bodyweight) {
    return (
      <div className="strength-chart__tip">
        <p>{point.fullDate}</p>
        <p>
          <strong>{point.reps} reps</strong>
          {point.extra > 0 && ` (+${point.extra} ${unit})`}
        </p>
      </div>
    );
  }
  const weight = point[dataKey];
  const reps = dataKey === "weight" ? point.reps : point[`${dataKey}Reps`];
  return (
    <div className="strength-chart__tip">
      <p>{point.fullDate}</p>
      <p>
        {SIDE_NAMES[dataKey] && <span>{SIDE_NAMES[dataKey]}: </span>}
        <strong>
          {weight} {unit}
        </strong>{" "}
        × {reps}
      </p>
    </div>
  );
}

// The session that holds the record is drawn as its plate
function RecordDot({ cx, cy, payload, tone }) {
  if (cx == null || cy == null) return null;
  return payload.isRecord ? (
    <circle
      data-tone={tone}
      cx={cx}
      cy={cy}
      r="10"
      fill="var(--plate)"
      stroke="var(--text)"
      strokeWidth="3"
    />
  ) : (
    <circle cx={cx} cy={cy} r="4" fill="var(--text)" />
  );
}

const line = {
  type: "linear",
  strokeWidth: 3,
  animationDuration: 700,
  animationEasing: "ease-out",
};

export default function StrengthChart({
  data,
  unit,
  sided = false,
  bodyweight = false,
  tone,
}) {
  const animate = !reducedMotion();
  // the line draws itself once the chart is actually on screen
  const ref = useRef(null);
  const seen = useInView(ref, { once: true, amount: 0.4 });
  return (
    <div className="strength-chart" ref={ref}>
      <h2 className="strength-chart__title">
        Best set per session{" "}
        <span>({bodyweight ? "reps" : `weight in ${unit}`})</span>
      </h2>
      {sided && (
        <div className="strength-chart__legend">
          {Object.entries(SIDE_NAMES).map(([side, name]) => (
            <span key={side}>
              <svg width="28" height="8" aria-hidden="true">
                <path
                  d="M0 4H28"
                  stroke={SIDE_COLORS[side]}
                  strokeWidth="3"
                  strokeDasharray={side === "right" ? "6 4" : undefined}
                />
              </svg>
              {name}
            </span>
          ))}
        </div>
      )}
      <div className="strength-chart__plot">
        {(seen || !animate) && (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart
              data={data}
              margin={{ top: 14, right: 28, bottom: 4, left: 0 }}
            >
              <CartesianGrid stroke="var(--line)" vertical={false} />
              <XAxis
                dataKey="label"
                stroke="var(--muted)"
                axisLine={false}
                tickLine={false}
                tickMargin={10}
                minTickGap={24}
              />
              <YAxis
                stroke="var(--muted)"
                axisLine={false}
                tickLine={false}
                width={52}
                domain={["auto", "auto"]}
                allowDecimals={!bodyweight}
              />
              <Tooltip
                content={<ChartTooltip unit={unit} bodyweight={bodyweight} />}
                cursor={{ stroke: "var(--field-line)" }}
                shared={!sided}
              />
              {sided ? (
                Object.keys(SIDE_NAMES).map((side) => (
                  <Line
                    {...line}
                    key={side}
                    dataKey={side}
                    name={SIDE_NAMES[side]}
                    connectNulls
                    stroke={SIDE_COLORS[side]}
                    strokeDasharray={side === "right" ? "6 4" : undefined}
                    dot={{
                      r: 4,
                      fill: SIDE_COLORS[side],
                      strokeDasharray: "0",
                    }}
                    activeDot={{ r: 7 }}
                    isAnimationActive={animate}
                  />
                ))
              ) : (
                <Line
                  {...line}
                  dataKey="weight"
                  stroke="var(--text)"
                  dot={<RecordDot tone={tone} />}
                  activeDot={{ r: 7, fill: "var(--text)" }}
                  isAnimationActive={animate}
                />
              )}
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
