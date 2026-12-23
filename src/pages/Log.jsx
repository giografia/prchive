import { useSearchParams } from "react-router";
import LogForm from "../components/LogForm";
import UnitToggle from "../components/UnitToggle";
import { useAppData } from "../context/useAppData";
import { DAYS, DAY_LABELS, getTodayKey } from "../data/split";
import { usePageTitle } from "../utils/title";
import "./Log.css";

export default function Log() {
  const { split, isExample } = useAppData();
  const [params, setParams] = useSearchParams();
  const today = getTodayKey();
  const asked = params.get("day");
  const day = DAYS.includes(asked) ? asked : today;
  usePageTitle(`Log ${split[day].name}`);

  return (
    <section>
      <header className="page-head">
        <h1>{split[day].name}</h1>
        <UnitToggle />
      </header>

      <div className="log-days" role="group" aria-label="Day of your split">
        {DAYS.map((d) => (
          <button
            key={d}
            type="button"
            className="log-day"
            aria-pressed={d === day}
            onClick={() => setParams({ day: d }, { replace: true })}
          >
            <span className="log-day__label">
              {d === today ? "Today" : DAY_LABELS[d].slice(0, 3)}
            </span>
            <span className="log-day__name">{split[d].name}</span>
          </button>
        ))}
      </div>

      <LogForm key={`${day}-${isExample}`} day={day} />
    </section>
  );
}
