import { useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router";
import Barbell from "../components/Barbell";
import Icon from "../components/Icon";
import LoadChart from "../components/LoadChart";
import Segments from "../components/Segments";
import UnitToggle from "../components/UnitToggle";
import { useAppData } from "../context/useAppData";
import { addDays, formatLong, formatShort, toISO } from "../data/dates";
import { platesPerSide } from "../data/plates";
import { formatSet, formatWeight, kgToDisplay } from "../data/sessions";
import {
  getBestEstimate,
  getHistory,
  getRepBests,
  getStats,
} from "../data/stats";
import { usePageTitle } from "../utils/title";
import "./Week.css";
import "./Exercise.css";

const RANGES = [
  { value: 92, label: "3 months" },
  { value: 366, label: "1 year" },
  { value: 0, label: "All" },
];

function mergeSides(history, left, right) {
  const bySession = (list) => new Map(list.map((h) => [h.sessionId, h]));
  const l = bySession(left);
  const r = bySession(right);
  return history.map((h) => ({
    sessionId: h.sessionId,
    date: h.date,
    left: l.get(h.sessionId),
    right: r.get(h.sessionId),
  }));
}

function summary(stats, unit, kind) {
  const { first, pr, sessionCount } = stats;
  if (sessionCount < 2)
    return "One session so far. Log it again to see where it's going.";
  const start = formatLong(first.date);
  const gain =
    Math.round((kgToDisplay(pr.kg, unit) - kgToDisplay(first.kg, unit)) * 100) /
    100;
  if (gain > 0)
    return `Up ${gain} ${unit}${kind === "bodyweight" ? " added" : ""} since ${start}, over ${sessionCount} sessions.`;
  const reps = pr.reps - first.reps;
  if (reps > 0)
    return `Up ${reps} ${reps === 1 ? "rep" : "reps"} since ${start}, over ${sessionCount} sessions.`;
  return `Still at your first mark from ${start}, after ${sessionCount} sessions.`;
}

export default function Exercise() {
  const { exerciseId } = useParams();
  const { groups, sessions, records, unit, barWeight } = useAppData();
  const navigate = useNavigate();
  const [range, setRange] = useState(92);

  const logged = groups.filter((g) => getHistory(sessions, g.ids).length > 0);
  const group = logged.find((g) => g.ids.includes(exerciseId));
  usePageTitle(group?.name);
  if (!group) return <Navigate to="/progress" replace />;

  const { kind, ids } = group;
  const history = getHistory(sessions, ids);
  const stats = getStats(history);
  const left = getHistory(sessions, ids, "left");
  const right = getHistory(sessions, ids, "right");
  const all =
    left.length + right.length > 0
      ? mergeSides(history, left, right).filter((p) => p.left || p.right)
      : history;

  const today = new Date();
  const since = (days) => toISO(addDays(today, -days));
  const long = all[0].date < since(92);
  const inRange =
    long && range > 0 ? all.filter((p) => p.date >= since(range)) : all;
  // a lift not trained lately still shows something
  const points = inRange.length > 0 ? inRange : all;

  const recordIds = new Set(
    [...records]
      .filter(([, list]) => list.some((r) => ids.includes(r.exerciseId)))
      .map(([id]) => id),
  );
  const estimate =
    kind === "bodyweight" ? null : getBestEstimate(sessions, ids);
  const repBests = getRepBests(sessions, ids);
  const recent = history.slice(-8).reverse();

  return (
    <article>
      <Link to="/progress" viewTransition className="back-link">
        <Icon name="back" /> All records
      </Link>
      <header className="page-head exercise__head">
        <div>
          <h1>{group.name}</h1>
          <p>{summary(stats, unit, kind)}</p>
        </div>
        <div className="exercise__tools">
          <label>
            <span className="visually-hidden">Show another exercise</span>
            <select
              className="field"
              value={group.linkId}
              onChange={(e) => navigate(`/progress/${e.target.value}`)}
            >
              {logged.map((g) => (
                <option key={g.key} value={g.linkId}>
                  {g.name}
                </option>
              ))}
            </select>
          </label>
          <UnitToggle />
        </div>
      </header>

      <div className="exercise__record">
        {kind === "bar" && (
          <Barbell
            key={group.key}
            plates={
              platesPerSide(kgToDisplay(stats.pr.kg, unit), unit, barWeight)
                .plates
            }
            unit={unit}
            labels
          />
        )}
        <div className="floor exercise__floor">
          <p className="hero__lift">
            Record{" "}
            <span className="num">{formatSet(stats.pr, unit, kind)}</span>
          </p>
          <p className="floor__muted">
            {formatLong(stats.pr.date)}
            {estimate &&
              estimate.set.reps > 1 &&
              `. That puts your one-rep max near ${formatWeight(estimate.kg, unit)}.`}
          </p>
        </div>
      </div>

      {stats.sessionCount > 1 && (
        <section className="exercise__chart" aria-labelledby="chart-title">
          <div className="exercise__chart-head">
            <h2 id="chart-title">Best set each session</h2>
            {long && (
              <Segments
                label="Time range"
                options={RANGES}
                value={range}
                onChange={setRange}
              />
            )}
          </div>
          <LoadChart
            key={`${group.key}-${range}`}
            points={points}
            kind={kind}
            unit={unit}
            barWeight={barWeight}
            recordIds={recordIds}
            name={group.name}
          />
        </section>
      )}

      <div className="exercise__tables">
        {kind !== "bodyweight" && (
          <section>
            <h2>Best at each rep count</h2>
            <table>
              <thead>
                <tr>
                  <th scope="col">Reps</th>
                  <th scope="col">Weight</th>
                  <th scope="col">Date</th>
                </tr>
              </thead>
              <tbody>
                {repBests.map((b) => (
                  <tr key={b.reps}>
                    <th scope="row">{b.reps}</th>
                    <td>{formatWeight(b.kg, unit)}</td>
                    <td>{formatShort(b.date)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
        <section>
          <h2>Latest sessions</h2>
          <table>
            <thead>
              <tr>
                <th scope="col">Date</th>
                <th scope="col">Best set</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((h) => (
                <tr key={h.sessionId}>
                  <th scope="row">
                    <Link to={`/archive/${h.sessionId}`}>
                      {formatShort(h.date)}
                    </Link>
                  </th>
                  <td>{formatSet(h, unit, kind)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </article>
  );
}
