import { Suspense, lazy, useRef } from "react";
import { Link, Navigate, useParams } from "react-router";
import Plate, { BigPlate } from "../components/Plate";
import PageLink from "../components/PageLink";
import CountUp from "../components/reactbits/CountUp";
import { useAppData } from "../context/useAppData";
import { kgToDisplay } from "../data/sessions";
import {
  PLATE_TONES,
  formatSet,
  nextTone,
  normalizeName,
  plateLabel,
  toneFor,
} from "../data/plates";
import { getHistory, getLastLoggedExerciseId, getStats } from "../data/stats";
import { cursorEffects, gsap, reducedMotion, useGSAP } from "../utils/motion";
import useReveal from "../utils/useReveal";
import "./Progress.css";

// The chart library is heavy, so it loads after the rest of the page
const StrengthChart = lazy(() => import("../components/StrengthChart"));

function parseISO(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

const shortDate = (iso) =>
  parseISO(iso).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
  });

const longDate = (iso) =>
  parseISO(iso).toLocaleDateString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });

function mergeSides(left, right) {
  const bySession = new Map();
  for (const h of left) bySession.set(h.sessionId, { date: h.date, left: h });
  for (const h of right) {
    bySession.set(h.sessionId, {
      ...bySession.get(h.sessionId),
      date: h.date,
      right: h,
    });
  }
  return [...bySession.values()].sort((a, b) =>
    a.date < b.date ? -1 : a.date > b.date ? 1 : 0,
  );
}

// The plate rolls in from the right and stops with its number upright.
// Scrolling rolls it away again, and it tilts towards the cursor.
function Record({ children, tone }) {
  const ref = useRef(null);
  useGSAP(
    (context, contextSafe) => {
      if (reducedMotion()) return;
      const record = ref.current;
      const holder = record.querySelector(".record__plate");
      const tilt = record.querySelector(".record__tilt");
      const plate = record.querySelector(".plate--big");
      const radius = holder.offsetWidth / 2;
      const turn = (distance) => (distance / radius) * (180 / Math.PI);

      const distance = record.offsetWidth - holder.offsetLeft;
      gsap.from(plate, {
        x: distance,
        rotation: turn(distance),
        duration: 1.1,
        ease: "power4.out",
        clearProps: "transform",
      });

      const away = { trigger: record, start: "top top", scrub: 0.4 };
      gsap.to(holder, {
        x: radius * 1.4,
        rotation: turn(radius * 1.4),
        ease: "none",
        scrollTrigger: { ...away, end: "bottom top" },
      });
      gsap.to(".record__text", {
        y: 50,
        ease: "none",
        scrollTrigger: { ...away, end: "bottom top" },
      });

      if (!cursorEffects()) return;
      const to = (prop) =>
        gsap.quickTo(tilt, prop, { duration: 0.6, ease: "power3.out" });
      gsap.set(tilt, { transformPerspective: 700 });
      const rotationX = to("rotationX");
      const rotationY = to("rotationY");
      const onMove = contextSafe((e) => {
        const box = tilt.getBoundingClientRect();
        const x = (e.clientX - box.left - box.width / 2) / record.offsetWidth;
        const y = (e.clientY - box.top - box.height / 2) / record.offsetHeight;
        rotationY(x * 34);
        rotationX(y * -34);
        tilt.style.setProperty("--shine-x", `${50 + x * 90}%`);
        tilt.style.setProperty("--shine-y", `${50 + y * 90}%`);
      });
      const onLeave = contextSafe(() => {
        rotationX(0);
        rotationY(0);
      });
      record.addEventListener("pointermove", onMove);
      record.addEventListener("pointerleave", onLeave);
      return () => {
        record.removeEventListener("pointermove", onMove);
        record.removeEventListener("pointerleave", onLeave);
      };
    },
    { scope: ref },
  );
  return (
    <div className="record" data-tone={tone} ref={ref}>
      {children}
    </div>
  );
}

export default function Progress() {
  const { exerciseId } = useParams();
  const pageRef = useRef(null);
  useReveal(pageRef, ".strength-chart, .progress__key li", [exerciseId]);
  const { exercises, sessions, unit, split } = useAppData();

  //ids of every exercise that is in at least one day of the split
  const inSplit = new Set(
    Object.values(split).flatMap((day) => day.exerciseIds),
  );

  //one group per name (ignoring case and extra spaces)
  const groups = [];
  const byKey = new Map();
  for (const ex of exercises) {
    const key = normalizeName(ex.name);
    if (!key) continue;
    let group = byKey.get(key);
    if (!group) {
      group = {
        name: ex.name,
        ids: [],
        linkId: null,
        unilateral: false,
        bodyweight: false,
        active: false,
      };
      byKey.set(key, group);
      groups.push(group);
    }
    group.ids.push(ex.id);
    if (inSplit.has(ex.id)) {
      if (!group.active) group.name = ex.name;
      group.active = true;
      group.linkId ??= ex.id;
      group.unilateral = group.unilateral || !!ex.unilateral;
      group.bodyweight = group.bodyweight || !!ex.bodyweight;
    }
  }

  //only exercises in the split that have logged sets
  const visible = groups.filter(
    (g) => g.active && getHistory(sessions, g.ids).length > 0,
  );

  if (exerciseId && !visible.some((g) => g.ids.includes(exerciseId))) {
    return <Navigate to="/progress" replace />;
  }
  const preferredId = exerciseId ?? getLastLoggedExerciseId(sessions);
  const selected =
    visible.find((g) => g.ids.includes(preferredId)) ?? visible[0];

  const history = selected ? getHistory(sessions, selected.ids) : [];
  const stats = getStats(history);

  const sidedPoints = selected?.unilateral
    ? mergeSides(
        getHistory(sessions, selected.ids, "left"),
        getHistory(sessions, selected.ids, "right"),
      )
    : [];
  const sided = sidedPoints.length > 0;
  const bw = !!selected?.bodyweight;

  const data = sided
    ? sidedPoints.map((p) => ({
        label: shortDate(p.date),
        fullDate: longDate(p.date),
        left: p.left ? kgToDisplay(p.left.kg, unit) : null,
        leftReps: p.left?.reps,
        right: p.right ? kgToDisplay(p.right.kg, unit) : null,
        rightReps: p.right?.reps,
      }))
    : history.map((h) => ({
        label: shortDate(h.date),
        fullDate: longDate(h.date),
        isRecord: h.sessionId === stats.pr.sessionId,
        weight: bw ? h.reps : kgToDisplay(h.kg, unit),
        reps: h.reps,
        extra: kgToDisplay(h.kg, unit),
      }));

  const fmt = (set) => formatSet(set, bw, unit);
  const tone = toneFor(stats?.pr, bw);
  const next = stats && !bw ? nextTone(stats.pr) : null;
  const toNext = next && kgToDisplay(next.fromKg - stats.pr.kg, unit);
  const change = !stats
    ? 0
    : bw
      ? stats.current.reps - stats.first.reps
      : kgToDisplay(stats.changeKg, unit);

  if (!selected) {
    return (
      <section>
        <header className="page-head">
          <h1 className="page-title">Progress</h1>
        </header>
        <p className="empty-note">
          Nothing to chart yet. <PageLink to="/log">Log a session</PageLink> and
          your progress shows up here.
        </p>
      </section>
    );
  }

  return (
    <section className="progress" ref={pageRef}>
      <header className="page-head">
        <h1 className="page-title">Progress</h1>
      </header>
      <div className="progress__layout">
        <nav className="progress__picker" aria-label="Choose exercise">
          {visible.map((g) => {
            const { pr } = getStats(getHistory(sessions, g.ids));
            return (
              <Link
                key={g.linkId}
                preventScrollReset
                to={`/progress/${g.linkId}`}
                className={
                  "progress__option" + (g === selected ? " active" : "")
                }
                aria-current={g === selected ? "page" : undefined}
              >
                <Plate
                  tone={toneFor(pr, g.bodyweight)}
                  label={plateLabel(pr, g.bodyweight, unit)}
                  size={42}
                />
                {g.name}
              </Link>
            );
          })}
        </nav>

        <div>
          <Record key={selected.linkId} tone={tone}>
            <div className="record__text">
              <h2 className="record__name">{selected.name}</h2>
              <p className="record__best">
                Your record is <strong>{fmt(stats.pr)}</strong>, set on{" "}
                {shortDate(stats.pr.date)}.
              </p>
            </div>
            <div className="record__plate">
              <div className="record__tilt">
                <BigPlate
                  tone={tone}
                  label={plateLabel(stats.pr, bw, unit)}
                  caption={bw && !(stats.pr.kg > 0) ? "reps" : unit}
                />
              </div>
            </div>
            <dl className="record__facts">
              <div>
                <dt>Last session</dt>
                <dd>
                  {fmt(stats.current)}
                  <small>{shortDate(stats.current.date)}</small>
                </dd>
              </div>
              {stats.sessionCount > 1 && (
                <div>
                  <dt>Since you started</dt>
                  <dd>
                    <CountUp
                      to={change}
                      prefix={change > 0 ? "+" : ""}
                      suffix={` ${bw ? "reps" : unit}`}
                      duration={0.8}
                      easing="expo"
                    />
                    <small>in {stats.sessionCount} sessions</small>
                  </dd>
                </div>
              )}
              {next && (
                <div>
                  <dt>Next plate</dt>
                  <dd>
                    {toNext} {unit} to go
                    <small>
                      {next.tone} at {kgToDisplay(next.fromKg, unit)} {unit}
                    </small>
                  </dd>
                </div>
              )}
            </dl>
          </Record>

          <Suspense fallback={<div className="progress__chart-loading" />}>
            <StrengthChart
              data={data}
              unit={unit}
              sided={sided}
              bodyweight={bw}
              tone={tone}
            />
          </Suspense>

          {stats.sessionCount < 2 && (
            <p className="progress__hint">
              Log one more session with this exercise to see a trend.
            </p>
          )}

          <ul className="progress__key" aria-label="What plate colours mean">
            {PLATE_TONES.map(({ tone, fromKg }, i) => (
              <li key={tone}>
                <span
                  className="progress__swatch"
                  data-tone={tone}
                  aria-hidden="true"
                />
                {i === 0
                  ? `Under ${kgToDisplay(PLATE_TONES[1].fromKg, unit)} ${unit}`
                  : `${kgToDisplay(fromKg, unit)} ${unit} and up`}
              </li>
            ))}
            <li>
              <span
                className="progress__swatch"
                data-tone="iron"
                aria-hidden="true"
              />
              Bodyweight
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
