import { useEffect, useRef } from "react";
import { Link } from "react-router";
import { useAppData } from "../context/useAppData";
import {
  addDays,
  formatFull,
  formatMonthShort,
  startOfWeek,
  toISO,
} from "../data/dates";
import { formatTotal } from "../data/sessions";
import { sessionName } from "../data/split";
import { getSessionTotals } from "../data/stats";
import "./TrainingCalendar.css";

const WEEKS = 52;

// A year of training. Every session is a plate seen from the front: the more
// weight you moved that day, the bigger the plate.
export default function TrainingCalendar({ sessions }) {
  const { unit, split, records } = useAppData();
  const scroller = useRef(null);

  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, []);

  const byDate = new Map();
  for (const s of sessions) {
    const day = byDate.get(s.date);
    const kg = getSessionTotals(s).kg;
    if (day) day.kg += kg;
    else byDate.set(s.date, { session: s, kg, broken: false });
    if (records.has(s.id)) byDate.get(s.date).broken = true;
  }

  const today = toISO(new Date());
  const thisWeek = startOfWeek(new Date());
  const weeks = Array.from({ length: WEEKS }, (_, i) => {
    const monday = addDays(thisWeek, (i - WEEKS + 1) * 7);
    return Array.from({ length: 7 }, (_, d) => toISO(addDays(monday, d)));
  });
  const most = Math.max(
    1,
    ...weeks.flat().map((date) => byDate.get(date)?.kg ?? 0),
  );

  return (
    <figure className="calendar">
      <div className="calendar__scroll" ref={scroller}>
        <div className="calendar__grid">
          {weeks.map((week, i) => {
            const month = formatMonthShort(week[0]);
            const isNew = i > 0 && month !== formatMonthShort(weeks[i - 1][0]);
            return (
              <div key={week[0]} className="calendar__week">
                <span className="calendar__month">{isNew ? month : ""}</span>
                {week.map((date) => {
                  const day = byDate.get(date);
                  if (!day)
                    return (
                      <span
                        key={date}
                        className={
                          "calendar__day" +
                          (date > today ? " calendar__day--later" : "")
                        }
                      />
                    );
                  // area, not diameter, follows the weight
                  const size = Math.max(0.4, Math.sqrt(day.kg / most));
                  const text = `${formatFull(date)}, ${sessionName(day.session, split)}, ${formatTotal(day.kg, unit)}${day.broken ? ", new record" : ""}`;
                  return (
                    <Link
                      key={date}
                      to={`/archive/${day.session.id}`}
                      className={
                        "calendar__day calendar__day--trained" +
                        (day.broken ? " calendar__day--record" : "")
                      }
                      title={text}
                      aria-label={text}
                    >
                      <i style={{ scale: size }} />
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
      <figcaption className="muted">
        One plate per training day, sized by the weight you moved. The solid
        plates are days you broke a record.
      </figcaption>
    </figure>
  );
}
