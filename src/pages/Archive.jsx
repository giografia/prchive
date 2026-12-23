import { Link, useLocation, useNavigate } from "react-router";
import RecordMark from "../components/RecordMark";
import TrainingCalendar from "../components/TrainingCalendar";
import { useAppData } from "../context/useAppData";
import { formatMonth, parseISO } from "../data/dates";
import { formatTotal } from "../data/sessions";
import { sessionName } from "../data/split";
import { getSessionTotals } from "../data/stats";
import { usePageTitle } from "../utils/title";
import "./Archive.css";

export default function Archive() {
  const { sessions, split, unit, records, addSession } = useAppData();
  const { state } = useLocation();
  const navigate = useNavigate();
  usePageTitle("Archive");

  const sorted = [...sessions].sort((a, b) => (a.date < b.date ? 1 : -1));
  const months = Map.groupBy
    ? [...Map.groupBy(sorted, (s) => s.date.slice(0, 7))]
    : Object.entries(
        sorted.reduce((all, s) => {
          (all[s.date.slice(0, 7)] ??= []).push(s);
          return all;
        }, {}),
      ).sort(([a], [b]) => (a < b ? 1 : -1));
  const recordCount = [...records.values()].reduce((n, r) => n + r.length, 0);

  function undo() {
    addSession(state.deleted);
    navigate("/archive", { replace: true, state: null });
  }

  return (
    <section>
      {state?.deleted && (
        <div className="archive__undo" role="status">
          <span>Session deleted.</span>
          <button type="button" className="link-btn" onClick={undo}>
            Undo
          </button>
        </div>
      )}
      <header className="page-head">
        <div>
          <h1>Archive</h1>
          {sessions.length > 0 && (
            <p>
              {sessions.length} {sessions.length === 1 ? "session" : "sessions"}
              {recordCount > 0 &&
                ` and ${recordCount} ${recordCount === 1 ? "record" : "records"} broken`}
              .
            </p>
          )}
        </div>
      </header>

      {sessions.length === 0 ? (
        <div className="records-empty">
          <h2>No sessions yet</h2>
          <p>Every session you finish is kept here, set by set.</p>
          <Link to="/log" className="btn btn--primary">
            Log a session
          </Link>
        </div>
      ) : (
        <>
          <TrainingCalendar sessions={sessions} />
          {months.map(([month, list]) => (
            <section key={month} className="archive__month">
              <h2>{formatMonth(`${month}-01`)}</h2>
              <ul>
                {list.map((s) => {
                  const totals = getSessionTotals(s);
                  const broken = records.get(s.id)?.length ?? 0;
                  const date = parseISO(s.date);
                  return (
                    <li key={s.id}>
                      <Link to={`/archive/${s.id}`} className="session-row">
                        <span className="session-row__date num">
                          {date.getDate()}{" "}
                          <span className="muted">
                            {date.toLocaleDateString(undefined, {
                              weekday: "short",
                            })}
                          </span>
                        </span>
                        <span className="session-row__name">
                          {sessionName(s, split)}
                        </span>
                        <span className="session-row__totals muted num">
                          {totals.sets} {totals.sets === 1 ? "set" : "sets"}
                          {totals.kg > 0 && `, ${formatTotal(totals.kg, unit)}`}
                        </span>
                        <span className="session-row__records">
                          {broken > 0 && (
                            <RecordMark>
                              {broken} {broken === 1 ? "record" : "records"}
                            </RecordMark>
                          )}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </>
      )}
    </section>
  );
}
