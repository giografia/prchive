import { Link } from "react-router";
import Lift from "../components/Lift";
import UnitToggle from "../components/UnitToggle";
import { useAppData } from "../context/useAppData";
import { formatShort } from "../data/dates";
import { kgToDisplay } from "../data/sessions";
import { getHistory, getStats } from "../data/stats";
import { usePageTitle } from "../utils/title";
import "./Records.css";

// The heavier the lift, the wider its number is set. Archivo runs from 62% to
// 125%, and your heaviest lift gets all of it.
const stretch = (kg, max) => `${Math.round(62 + 63 * (kg / (max || 1)))}%`;

function RecordRow({ lift, max }) {
  const { unit } = useAppData();
  const { group, stats } = lift;
  const { pr, first, sessionCount } = stats;
  const reps = group.kind === "bodyweight" && !(pr.kg > 0);
  const gain = reps
    ? pr.reps - first.reps
    : Math.round(
        (kgToDisplay(pr.kg, unit) - kgToDisplay(first.kg, unit)) * 10,
      ) / 10;

  return (
    <li>
      <Link
        to={`/progress/${group.linkId}`}
        viewTransition
        className="record-row"
      >
        <Lift set={pr} kind={group.kind} />
        <span className="record-row__name">{group.name}</span>
        <span
          className="record-row__weight num"
          style={{ fontStretch: stretch(reps ? 0 : pr.kg, max) }}
        >
          {reps
            ? pr.reps
            : `${group.kind === "bodyweight" ? "+" : ""}${kgToDisplay(pr.kg, unit)}`}
          <small>{reps ? " reps" : ` ${unit} × ${pr.reps}`}</small>
        </span>
        <span className="record-row__meta muted">
          {formatShort(pr.date)}
          {sessionCount > 1 && gain > 0 && (
            <>
              , up {gain} {reps ? "reps" : unit}
            </>
          )}
        </span>
      </Link>
    </li>
  );
}

export default function Records() {
  const { groups, sessions } = useAppData();
  usePageTitle("Records");

  const lifts = groups
    .map((group) => ({
      group,
      stats: getStats(getHistory(sessions, group.ids)),
    }))
    .filter((l) => l.stats)
    .sort((a, b) => b.stats.pr.kg - a.stats.pr.kg);
  const max = lifts[0]?.stats.pr.kg;
  const current = lifts.filter((l) => l.group.active);
  const retired = lifts.filter((l) => !l.group.active);

  return (
    <section>
      <header className="page-head">
        <div>
          <h1>Records</h1>
          {lifts.length > 0 && (
            <p>Your best set of every lift, heaviest first.</p>
          )}
        </div>
        {lifts.length > 0 && <UnitToggle />}
      </header>

      {lifts.length === 0 && (
        <div className="records-empty">
          <h2>No lifts logged yet</h2>
          <p>Your best set of every exercise lands here after one session.</p>
          <Link to="/log" className="btn btn--primary">
            Log a session
          </Link>
        </div>
      )}
      {current.length > 0 && (
        <ol className="records">
          {current.map((l) => (
            <RecordRow key={l.group.key} lift={l} max={max} />
          ))}
        </ol>
      )}
      {retired.length > 0 && (
        <>
          <h2 className="records__retired">Not in your split now</h2>
          <ol className="records">
            {retired.map((l) => (
              <RecordRow key={l.group.key} lift={l} max={max} />
            ))}
          </ol>
        </>
      )}
    </section>
  );
}
