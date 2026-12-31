import { useRef, useState } from "react";
import { Outlet, useParams } from "react-router";
import DayCard from "../components/DayCard";
import DayEditor from "../components/DayEditor";
import { useAppData } from "../context/useAppData.js";
import { describeExercises } from "../data/plates";
import { DAYS, getTodayKey } from "../data/split";
import { gsap, reducedMotion, useGSAP } from "../utils/motion";
import useBarCursor from "../utils/useBarCursor";
import useReveal from "../utils/useReveal";
import { transition } from "../utils/viewTransition";
import "./Split.css";

// The bars are loaded once per visit, not every time you come back to the tab
let loadedOnce = false;

export default function Split() {
  const data = useAppData();
  const { day: openDay } = useParams();
  const [editing, setEditing] = useState(false);
  const weekRef = useRef(null);
  const today = getTodayKey();
  const empty = DAYS.every((day) => data.split[day].exerciseIds.length === 0);

  useGSAP(
    () => {
      if (loadedOnce || reducedMotion()) return;
      for (const bar of gsap.utils.toArray(".barbell")) {
        const plates = bar.querySelectorAll(".barbell__plate");
        if (plates.length === 0) continue;
        gsap.from(plates, {
          x: (i, el) => bar.offsetWidth - el.offsetLeft,
          opacity: 0,
          duration: 0.7,
          ease: "expo.out",
          stagger: 0.07,
          clearProps: "transform,opacity",
          onComplete: () => {
            loadedOnce = true;
          },
        });
      }
    },
    { scope: weekRef },
  );
  useBarCursor(weekRef);
  useReveal(weekRef, ".day-editor", [editing]);

  return (
    <section
      ref={weekRef}
      className={`split${openDay && !editing ? " split--open" : ""}`}
    >
      <header className="page-head">
        <h1 className="page-title" key={editing}>
          {editing ? "Edit split" : "This week"}
        </h1>
        <button
          type="button"
          className={editing ? "btn" : "btn btn--quiet"}
          onClick={() => transition("day", () => setEditing((e) => !e))}
        >
          {editing ? "Done" : "Edit split"}
        </button>
      </header>

      {editing ? (
        <div className="split__editor">
          {DAYS.map((day) => (
            <DayEditor key={day} day={day} />
          ))}
        </div>
      ) : (
        <>
          {empty && (
            <p className="empty-note split__empty">
              Your bars are empty. Choose Edit split, name your training days
              and add exercises. Each exercise becomes a plate.
            </p>
          )}
          <div className="split__layout">
            <ul className="week">
              {DAYS.map((day) => (
                <DayCard
                  key={day}
                  day={day}
                  name={data.split[day].name}
                  items={describeExercises(data.split[day].exerciseIds, data)}
                  isToday={day === today}
                  isOpen={day === openDay}
                />
              ))}
            </ul>
            {openDay && (
              <aside className="split__panel">
                <Outlet />
              </aside>
            )}
          </div>
        </>
      )}
    </section>
  );
}
