import { Link } from "react-router";
import Barbell from "../components/Barbell";
import Welcome from "../components/Welcome";
import { useAppData } from "../context/useAppData";
import { formatLong, startOfWeek, toISO } from "../data/dates";
import { platesPerSide } from "../data/plates";
import { formatSet, kgToDisplay, todayISO } from "../data/sessions";
import { DAYS, DAY_LABELS, getTodayKey } from "../data/split";
import { getHistory, getStats, isBetter } from "../data/stats";
import { usePageTitle } from "../utils/title";
import "./Week.css";

// Long names get a narrower cut of the typeface instead of a smaller size.
function stretchFor(name) {
  if (name.length <= 6) return "125%";
  if (name.length <= 10) return "108%";
  if (name.length <= 15) return "88%";
  return "70%";
}

// The bar at the top: today's first barbell lift the way it was last loaded,
// or the heaviest record on a day without one.
function pickHeroLift(groups, sessions, todayIds) {
  const bars = groups
    .filter((g) => g.kind === "bar")
    .map((g) => ({ group: g, stats: getStats(getHistory(sessions, g.ids)) }))
    .filter((l) => l.stats);
  for (const id of todayIds) {
    const lift = bars.find((l) => l.group.ids.includes(id));
    if (lift) return { ...lift, set: lift.stats.current, isToday: true };
  }
  const heaviest = bars.reduce(
    (a, b) => (!a || isBetter(b.stats.pr, a.stats.pr) ? b : a),
    null,
  );
  return heaviest && { ...heaviest, set: heaviest.stats.pr, isToday: false };
}

function Hero() {
  const { split, sessions, groups, unit, barWeight } = useAppData();
  const today = getTodayKey();
  const { name, exerciseIds } = split[today];
  const doneToday = sessions.findLast((s) => s.date === todayISO());
  const rest = exerciseIds.length === 0;
  const lift = pickHeroLift(groups, sessions, exerciseIds);
  const { plates } = lift
    ? platesPerSide(kgToDisplay(lift.set.kg, unit), unit, barWeight)
    : { plates: [] };

  let line;
  if (doneToday) line = "Today's session is in the archive.";
  else if (rest) line = `Nothing planned for ${DAY_LABELS[today]}.`;
  else
    line = `${DAY_LABELS[today]}, ${exerciseIds.length} ${exerciseIds.length === 1 ? "exercise" : "exercises"}.`;

  return (
    <header className="hero">
      <div className="hero__head">
        <h1 className="hero__title" style={{ fontStretch: stretchFor(name) }}>
          {name}
        </h1>
        <p>{line}</p>
      </div>
      <Barbell
        key={lift?.group.key ?? "empty"}
        plates={plates}
        unit={unit}
        labels
        loading
        label={
          lift
            ? `A bar loaded to ${kgToDisplay(lift.set.kg, unit)} ${unit}`
            : "An empty bar"
        }
      />
      <div className="floor hero__floor">
        <div>
          {lift ? (
            <>
              <p className="hero__lift">
                <Link to={`/progress/${lift.group.linkId}`}>
                  {lift.group.name}
                </Link>{" "}
                <span className="num">{formatSet(lift.set, unit, "bar")}</span>
              </p>
              <p className="floor__muted">
                {lift.isToday ? "Last time, " : "Your heaviest lift, "}
                {formatLong(lift.set.date)}
              </p>
            </>
          ) : (
            <>
              <p className="hero__lift">
                Empty bar, {barWeight} {unit}
              </p>
              <p className="floor__muted">
                Log a barbell lift and it shows up loaded here.
              </p>
            </>
          )}
        </div>
        <div className="hero__actions">
          {doneToday && (
            <Link to={`/archive/${doneToday.id}`} className="btn btn--floor">
              See today's session
            </Link>
          )}
          {!doneToday && !rest && (
            <Link to="/log" className="btn btn--floor">
              Start session
            </Link>
          )}
          {!doneToday && rest && (
            <Link to="/log" className="btn btn--floor-quiet">
              Train anyway
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

export default function Week() {
  const { split, exercises, sessions, unit, groups } = useAppData();
  usePageTitle("");
  const today = getTodayKey();
  const nameById = new Map(exercises.map((ex) => [ex.id, ex.name]));
  const planned = DAYS.filter((day) => split[day].exerciseIds.length > 0);

  if (planned.length === 0 && sessions.length === 0) return <Welcome />;

  const weekStart = toISO(startOfWeek(new Date()));
  const thisWeek = new Map(
    sessions.filter((s) => s.date >= weekStart).map((s) => [s.weekday, s]),
  );
  const done = planned.filter((day) => thisWeek.has(day)).length;

  function lastSet(id) {
    const group = groups.find((g) => g.ids.includes(id));
    const stats = group && getStats(getHistory(sessions, group.ids));
    return stats ? formatSet(stats.current, unit, group.kind) : null;
  }

  return (
    <>
      <Hero />
      <section className="week" aria-labelledby="week-title">
        <div className="week__head">
          <div>
            <h2 id="week-title">This week</h2>
            <p className="muted">
              {planned.length === 0
                ? "No training days in your split yet."
                : done === planned.length
                  ? `All ${planned.length} sessions done.`
                  : `${done} of ${planned.length} sessions done.`}
            </p>
          </div>
          <Link to="/split/edit" className="btn">
            Edit split
          </Link>
        </div>

        <ol
          className="week__days"
          style={{
            "--columns": DAYS.map((day) =>
              split[day].exerciseIds.length > 0
                ? "minmax(0, 1fr)"
                : "minmax(0, 0.5fr)",
            ).join(" "),
          }}
        >
          {DAYS.map((day) => {
            const { name, exerciseIds } = split[day];
            const session = thisWeek.get(day);
            const isRest = exerciseIds.length === 0;
            return (
              <li
                key={day}
                className={
                  "day" +
                  (day === today ? " day--today" : "") +
                  (isRest ? " day--rest" : "")
                }
              >
                <p className="day__label">
                  {day === today ? "Today" : DAY_LABELS[day].slice(0, 3)}
                </p>
                <h3 className="day__name">{name}</h3>
                {!isRest && (
                  <ul className="day__list">
                    {exerciseIds.map((id) => (
                      <li key={id}>
                        {nameById.get(id) ?? "Unknown exercise"}
                        <span className="muted num">{lastSet(id)}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {session ? (
                  <Link className="day__link" to={`/archive/${session.id}`}>
                    Done, see session
                  </Link>
                ) : (
                  !isRest && (
                    <Link className="day__link" to={`/log?day=${day}`}>
                      Log session
                    </Link>
                  )
                )}
              </li>
            );
          })}
        </ol>
      </section>
    </>
  );
}
