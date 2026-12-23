import { Link, useNavigate } from "react-router";
import { useAppData } from "../context/useAppData";
import { buildExample } from "../data/example";
import { DAYS, DAY_LABELS } from "../data/split";
import { TEMPLATES, applyTemplate } from "../data/templates";
import Barbell from "./Barbell";
import "../pages/Week.css";
import "./Welcome.css";

export default function Welcome() {
  const { exercises, unit, replaceData } = useAppData();
  const navigate = useNavigate();

  function choose(template) {
    replaceData(applyTemplate(template, exercises, () => crypto.randomUUID()));
    navigate("/split/edit");
  }

  return (
    <>
      <header className="hero">
        <div className="hero__head">
          <h1 className="hero__title welcome__title">
            Know if you’re getting stronger
          </h1>
          <p>
            Plan your week, log your sets, and PRchive keeps every record as the
            plates you had on the bar.
          </p>
        </div>
        <Barbell
          plates={unit === "lb" ? [45, 35, 25, 10] : [25, 20, 15, 10]}
          unit={unit}
          labels
          loading
        />
        <div className="floor hero__floor">
          <div>
            <p className="hero__lift">Want to see it full first?</p>
            <p className="floor__muted">
              Fourteen weeks of made-up training. Clear it whenever you like.
            </p>
          </div>
          <button
            type="button"
            className="btn btn--floor"
            onClick={() => {
              replaceData(buildExample(), true);
              window.scrollTo(0, 0);
            }}
          >
            Load example data
          </button>
        </div>
      </header>

      <section className="welcome" aria-labelledby="welcome-title">
        <h2 id="welcome-title">Pick a week to start from</h2>
        <p className="muted">You can change every day and exercise after.</p>
        <ul className="welcome__list">
          {TEMPLATES.map((t) => {
            const days = DAYS.filter((d) => t.days[d]);
            return (
              <li key={t.id}>
                <div>
                  <h3>{t.name}</h3>
                  <p className="muted">
                    {days.map((d) => DAY_LABELS[d]).join(", ")}
                  </p>
                </div>
                <button type="button" className="btn" onClick={() => choose(t)}>
                  Use {t.name.toLowerCase()}
                </button>
              </li>
            );
          })}
          <li>
            <div>
              <h3>Your own split</h3>
              <p className="muted">Start with seven empty days</p>
            </div>
            <Link to="/split/edit" className="btn">
              Build your own
            </Link>
          </li>
        </ul>
        <p className="muted">
          Moving from another device?{" "}
          <Link to="/settings">Restore a backup</Link>
        </p>
      </section>
    </>
  );
}
