import { useState } from "react";
import { useSearchParams } from "react-router";
import LogForm from "../components/LogForm";
import SessionResult from "../components/SessionResult";
import RubberSegment from "../components/reactbits/RubberSegment";
import { useAppData } from "../context/useAppData";
import { DAYS, DAY_LABELS, getTodayKey } from "../data/split";
import "./Log.css";

export default function Log() {
  const { sessions, split } = useAppData();
  const [params, setParams] = useSearchParams();
  const today = getTodayKey();
  const asked = params.get("day");
  const day = DAYS.includes(asked) ? asked : today;
  const [result, setResult] = useState(null);
  const [direction, setDirection] = useState(0);

  function chooseDay(next) {
    setDirection(Math.sign(DAYS.indexOf(next) - DAYS.indexOf(day)));
    setParams({ day: next }, { replace: true, preventScrollReset: true });
    setResult(null);
  }

  return (
    <section className="log">
      <header className="page-head">
        <h1 className="page-title">Log session</h1>
      </header>

      {result && <SessionResult result={result} />}

      <RubberSegment
        className="log__days"
        aria-label="Choose day"
        items={DAYS.map((d) => ({
          value: d,
          label: (
            <>
              <span aria-hidden="true">{DAY_LABELS[d].slice(0, 3)}</span>
              <span className="visually-hidden">
                {DAY_LABELS[d]}
                {d === today ? ", today" : ""}
              </span>
              {d === today && <span className="log__today" />}
            </>
          ),
        }))}
        value={day}
        onChange={chooseDay}
        size="lg"
        radius={14}
        trackColor="var(--panel)"
        thumbColor="var(--solid)"
        textColor="var(--text)"
        activeTextColor="var(--on-solid)"
      />

      <LogForm
        key={`${day}-${sessions.length}`}
        day={day}
        direction={direction}
        dayName={split[day].name}
        onFinished={(next) => {
          setDirection(0);
          setResult(next);
          window.scrollTo({ top: 0 });
        }}
      />
    </section>
  );
}
