import { useState } from "react";
import {
  Link,
  Navigate,
  useLocation,
  useNavigate,
  useParams,
} from "react-router";
import Icon from "../components/Icon";
import Lift from "../components/Lift";
import RecordMark from "../components/RecordMark";
import SessionEditor from "../components/SessionEditor";
import { useAppData } from "../context/useAppData";
import { formatFull } from "../data/dates";
import { kindOf } from "../data/exercises";
import { formatSet, formatTotal } from "../data/sessions";
import { displaySets } from "../data/sets";
import { sessionName } from "../data/split";
import { getSessionTotals, topSet } from "../data/stats";
import { usePageTitle } from "../utils/title";
import "./Session.css";

function describeSet(set, unit, kind) {
  return displaySets([set])
    .map((s) => {
      const text = formatSet(s, unit, kind);
      return s.side ? `${s.side === "left" ? "Left" : "Right"} ${text}` : text;
    })
    .join(", ");
}

export default function Session() {
  const { sessionId } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  const { sessions, split, exercises, records, unit, groups, removeSession } =
    useAppData();
  const [editing, setEditing] = useState(false);
  const [deleted, setDeleted] = useState(false);

  const session = sessions.find((s) => s.id === sessionId);
  const name = session ? sessionName(session, split) : "";
  usePageTitle(name);
  // already on the way to the archive, a redirect would lose the undo
  if (deleted) return null;
  if (!session) return <Navigate to="/archive" replace />;

  const totals = getSessionTotals(session);
  const broken = records.get(session.id) ?? [];
  const byId = new Map(exercises.map((ex) => [ex.id, ex]));

  function remove() {
    setDeleted(true);
    navigate("/archive", { replace: true, state: { deleted: session } });
    removeSession(session.id);
  }

  return (
    <article>
      <Link to="/archive" className="back-link">
        <Icon name="back" /> Archive
      </Link>
      <header className="page-head">
        <div>
          <h1>{state?.justSaved && !editing ? `${name} is done` : name}</h1>
          <p>
            {formatFull(session.date)}. {totals.sets}{" "}
            {totals.sets === 1 ? "set" : "sets"}
            {totals.kg > 0 && `, ${formatTotal(totals.kg, unit)} lifted`}.
          </p>
        </div>
        {!editing && (
          <div className="session__actions">
            <button
              type="button"
              className="btn"
              onClick={() => setEditing(true)}
            >
              Edit session
            </button>
            <button type="button" className="btn" onClick={remove}>
              Delete session
            </button>
          </div>
        )}
      </header>

      {editing ? (
        <SessionEditor session={session} onClose={() => setEditing(false)} />
      ) : (
        <>
          {broken.length > 0 && (
            <section className="session__records floor-plain">
              <h2>
                {broken.length === 1
                  ? "One new record"
                  : `${broken.length} new records`}
              </h2>
              <ul>
                {broken.map((r) => {
                  const kind = kindOf(byId.get(r.exerciseId));
                  return (
                    <li key={r.key}>
                      <Lift set={r.set} kind={kind} />
                      <div>
                        <p className="session__record-name">
                          {byId.get(r.exerciseId)?.name ?? "Unknown exercise"}
                        </p>
                        <p className="session__record-set num">
                          {formatSet(r.set, unit, kind)}
                        </p>
                        <p className="floor__muted">
                          Before: {formatSet(r.previous, unit, kind)}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          <div className="session__entries">
            {session.entries.map((entry, n) => {
              const exercise = byId.get(entry.exerciseId);
              const kind = kindOf(exercise);
              const working = entry.sets.filter((s) => !s.warmup);
              const top = topSet(displaySets(working));
              const group = groups.find((g) =>
                g.ids.includes(entry.exerciseId),
              );
              const isRecord = broken.some(
                (r) => r.exerciseId === entry.exerciseId,
              );
              return (
                <section key={`${entry.exerciseId}-${n}`} className="entry">
                  {top ? <Lift set={top} kind={kind} /> : <span />}
                  <div>
                    <h3>
                      {group ? (
                        <Link to={`/progress/${group.linkId}`}>
                          {exercise.name}
                        </Link>
                      ) : (
                        "Unknown exercise"
                      )}
                    </h3>
                    <ol className="num">
                      {entry.sets.map((set, i) => (
                        <li key={i} className={set.warmup ? "muted" : ""}>
                          {describeSet(set, unit, kind)}
                          {set.warmup && ", warmup"}
                        </li>
                      ))}
                    </ol>
                    {isRecord && <RecordMark />}
                  </div>
                </section>
              );
            })}
          </div>
        </>
      )}
    </article>
  );
}
