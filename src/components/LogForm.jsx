import { useEffect, useRef, useState } from "react";
import { useAppData } from "../context/useAppData";
import { useRestTimer } from "../hooks/useRestTimer";
import RestBar from "./RestBar";
import RestSettings from "./RestSettings";
import Icon from "./Icon";
import PageLink from "./PageLink";
import Plate from "./Plate";
import Magnet from "./reactbits/Magnet";
import ClickSpark from "./reactbits/ClickSpark";
import { useGrid } from "../hooks/useGrid";
import { clearDraft, loadDraft, saveDraft } from "../data/logDraft";
import {
  displayToKg,
  getPreviousSets,
  kgToDisplay,
  todayISO,
} from "../data/sessions";
import { describeExercises, plateLabel, toneFor } from "../data/plates";
import { isBetter, topSet } from "../data/stats";
import { gsap, reducedMotion, useGSAP } from "../utils/motion";
import useReveal from "../utils/useReveal";
import "./LogForm.css";

const DEFAULT_ROWS = 2;
const SIDES = ["left", "right"];

const emptySide = () => ({
  weight: "",
  reps: "",
  weightUnit: null,
  done: false,
});

const emptySet = (unilateral) =>
  unilateral
    ? { left: emptySide(), right: emptySide(), warmup: false }
    : { ...emptySide(), warmup: false };

// A BW exercise only needs reps; the weight box is optional extra weight.
const isFilled = (side, bw = false) =>
  parseInt(side.reps, 10) > 0 && (bw || parseFloat(side.weight) > 0);

const isSided = (s) => Boolean(s && (s.left || s.right));

function shownWeight(set, unit) {
  if (set.weight === "" || set.weightUnit === unit) return set.weight;
  const n = parseFloat(set.weight);
  if (Number.isNaN(n)) return "";
  return String(kgToDisplay(displayToKg(n, set.weightUnit), unit));
}

// Text for the "Previous" column. Works for old flat sets and new sided sets.
function prevText(prev, side, unit, bw = false) {
  if (!prev) return "—";
  let p;
  if (side) {
    // old flat set shown on the left row only
    p = isSided(prev) ? prev[side] : side === "left" ? prev : null;
  } else {
    p = isSided(prev) ? (prev.left ?? prev.right) : prev;
  }
  if (!p) return "—";
  if (bw) {
    return p.kg > 0
      ? `BW+${kgToDisplay(p.kg, unit)} × ${p.reps}`
      : `BW × ${p.reps}`;
  }
  return `${kgToDisplay(p.kg, unit)} × ${p.reps}`;
}

function toSaved(side, bw = false) {
  const w = parseFloat(side.weight) || 0;
  const reps = parseInt(side.reps, 10);
  if (!(reps > 0) || (!bw && !(w > 0))) return null;
  return {
    kg: w > 0 ? Math.round(displayToKg(w, side.weightUnit) * 100) / 100 : 0,
    reps,
  };
}

function buildEntries(exerciseIds, sets, unilateralById, bodyweightById) {
  return exerciseIds
    .map((exerciseId) => ({
      exerciseId,
      sets: sets[exerciseId]
        .map((set) => {
          const warm = set.warmup ? { warmup: true } : {};
          if (unilateralById[exerciseId]) {
            const left = toSaved(set.left);
            const right = toSaved(set.right);
            if (!left && !right) return null;
            return { ...(left && { left }), ...(right && { right }), ...warm };
          }
          const saved = toSaved(set, !!bodyweightById[exerciseId]);
          return saved && { ...saved, ...warm };
        })
        .filter(Boolean),
    }))
    .filter((entry) => entry.sets.length > 0);
}

// Best working set ticked off so far in this session
function bestDone(rows, unilateral, bodyweight) {
  return topSet(
    rows
      .filter((row) => !row.warmup)
      .flatMap((row) => (unilateral ? [row.left, row.right] : [row]))
      .filter((s) => s.done)
      .map((s) => toSaved(s, bodyweight))
      .filter(Boolean),
  );
}

const flat = (set) =>
  isSided(set) ? [set.left, set.right].filter(Boolean) : [set];

// Matches a row with the same kind of set from last time
// (warmup with warmup, working set with working set).
function prevFor(previous, rows, i) {
  const warm = !!rows[i].warmup;
  const k = rows.slice(0, i).filter((r) => !!r.warmup === warm).length;
  return previous.filter((p) => !!p.warmup === warm)[k];
}

export default function LogForm({ day, dayName, direction, onFinished }) {
  const data = useAppData();
  const { split, exercises, sessions, unit, addSession } = data;
  const exerciseIds = split[day].exerciseIds;
  const infoById = Object.fromEntries(
    describeExercises(exerciseIds, data).map((info) => [info.id, info]),
  );
  const unilateralById = Object.fromEntries(
    exercises.map((ex) => [ex.id, !!ex.unilateral]),
  );
  const bodyweightById = Object.fromEntries(
    exercises.map((ex) => [ex.id, !!ex.bodyweight]),
  );
  const rest = useRestTimer();
  const gridRef = useRef(null);
  useGrid(gridRef, day);

  // choosing another day slides its session in from that side
  const rootRef = useRef(null);
  useGSAP(
    () => {
      if (!direction || !rootRef.current || reducedMotion()) return;
      gsap.from(rootRef.current, {
        x: direction * 120,
        opacity: 0,
        duration: 0.5,
        ease: "expo.out",
        clearProps: "transform,opacity",
      });
    },
    { dependencies: [] },
  );
  useReveal(gridRef, ".log-form__exercise");

  // the row that was added last, so only that one animates
  const [added, setAdded] = useState(null);
  const addedClass = (id, i) =>
    added === `${id}-${i}` ? " log-form__new" : "";

  const [sets, setSets] = useState(() => {
    const saved = loadDraft(day, todayISO());
    return Object.fromEntries(
      exerciseIds.map((id) => {
        const rows = saved?.[id];
        const fits =
          rows?.length > 0 &&
          rows.every((r) => Boolean(r.left) === !!unilateralById[id]);
        if (fits) return [id, rows];
        const count =
          getPreviousSets(sessions, id).filter((s) => !s.warmup).length ||
          DEFAULT_ROWS;
        return [
          id,
          Array.from({ length: count }, () => emptySet(unilateralById[id])),
        ];
      }),
    );
  });

  useEffect(() => {
    saveDraft(day, todayISO(), sets);
  }, [day, sets]);

  function updateSet(id, index, field, value, side = null) {
    const unitPatch = field === "weight" ? { weightUnit: unit } : {};
    setSets((prev) => ({
      ...prev,
      [id]: prev[id].map((s, i) => {
        if (i !== index) return s;
        if (side) {
          return { ...s, [side]: { ...s[side], [field]: value, ...unitPatch } };
        }
        return { ...s, [field]: value, ...unitPatch };
      }),
    }));
  }
  function copyLeftToRight(id, index) {
    setSets((prev) => ({
      ...prev,
      [id]: prev[id].map((s, i) =>
        i === index ? { ...s, right: { ...s.left, done: false } } : s,
      ),
    }));
  }
  function addSet(id) {
    setAdded(`${id}-${sets[id].length}`);
    setSets((prev) => ({
      ...prev,
      [id]: [...prev[id], emptySet(unilateralById[id])],
    }));
  }
  function addWarmup(id) {
    setAdded(`${id}-${sets[id].filter((s) => s.warmup).length}`);
    setSets((prev) => {
      const rows = prev[id];
      let at = 0;
      while (at < rows.length && rows[at].warmup) at++;
      const row = { ...emptySet(unilateralById[id]), warmup: true };
      return { ...prev, [id]: [...rows.slice(0, at), row, ...rows.slice(at)] };
    });
  }
  function removeSet(id, index) {
    setAdded(null);
    setSets((prev) => ({
      ...prev,
      [id]: prev[id].filter((_, i) => i !== index),
    }));
  }
  function toggleDone(id, index, side = null) {
    const set = sets[id][index];
    const target = side ? set[side] : set;
    const wasDone = target.done;
    updateSet(id, index, "done", !wasDone, side);
    if (!wasDone && !set.warmup) rest.start();
  }
  const entries = buildEntries(
    exerciseIds,
    sets,
    unilateralById,
    bodyweightById,
  );

  const setCount = entries.reduce((sum, entry) => sum + entry.sets.length, 0);

  function finish() {
    if (entries.length === 0) return;
    rest.skip();
    addSession({ date: todayISO(), weekday: day, entries });
    clearDraft(day);

    // an exercise logged for the first time sets a baseline, not a record
    const records = entries.flatMap((entry) => {
      const info = infoById[entry.exerciseId];
      const best = topSet(
        entry.sets.filter((set) => !set.warmup).flatMap(flat),
      );
      if (!best || !info.best || !isBetter(best, info.best)) return [];
      return [{ ...info, best, tone: toneFor(best, info.bodyweight) }];
    });
    onFinished({ records, setCount });
  }

  function renderInputs(id, i, set, side) {
    const target = side ? set[side] : set;
    const label = side ? `Set ${i + 1} ${side}` : `Set ${i + 1}`;
    return (
      <>
        <input
          type="text"
          inputMode="decimal"
          autoComplete="off"
          placeholder={bodyweightById[id] ? "BW" : undefined}
          value={shownWeight(target, unit)}
          onChange={(e) => {
            const v = e.target.value.replace(",", ".");
            if (/^\d*\.?\d*$/.test(v)) updateSet(id, i, "weight", v, side);
          }}
          aria-label={`${label} weight`}
        />
        <input
          type="number"
          inputMode="numeric"
          min="0"
          step="1"
          value={target.reps}
          onChange={(e) => updateSet(id, i, "reps", e.target.value, side)}
          aria-label={`${label} reps`}
        />
      </>
    );
  }

  function renderCheck(id, i, set, side = null) {
    const target = side ? set[side] : set;
    const label = side ? `Set ${i + 1} ${side}` : `Set ${i + 1}`;
    const button = (
      <button
        type="button"
        className={
          "log-form__check" + (target.done ? " log-form__check--done" : "")
        }
        onClick={() => toggleDone(id, i, side)}
        disabled={!target.done && !isFilled(target, bodyweightById[id])}
        aria-pressed={target.done}
        aria-label={`${label} done, start rest timer`}
      >
        <Icon name="check" />
      </button>
    );
    // a puff of chalk when a set gets ticked off
    return (
      <ClickSpark
        className="log-form__spark"
        disabled={target.done || !isFilled(target, bodyweightById[id])}
        sparkColor="#a5b1b8"
        shape="dot"
        sparkCount={12}
        sparkSize={5}
        sparkRadius={34}
        gravity={0.35}
        randomness={0.8}
        duration={550}
      >
        {button}
      </ClickSpark>
    );
  }

  function renderNum(id, i, set) {
    if (set.warmup) {
      return <span className="log-form__num log-form__num--warmup">W</span>;
    }
    const number = sets[id].slice(0, i).filter((s) => !s.warmup).length + 1;
    return <span className="log-form__num">{number}</span>;
  }

  function renderRemove(id, i) {
    return sets[id].length > 2 || sets[id][i].warmup ? (
      <button
        type="button"
        className="log-form__remove icon-btn"
        onClick={() => removeSet(id, i)}
        aria-label={`Remove set ${i + 1}`}
      >
        <Icon name="close" size={16} />
      </button>
    ) : (
      <span />
    );
  }

  if (exerciseIds.length === 0) {
    return (
      <p className="empty-note log-form__empty">
        Nothing planned for this day.{" "}
        <PageLink to="/split">Edit your split</PageLink> to add exercises.
      </p>
    );
  }
  return (
    <div
      ref={rootRef}
      className={
        "log-form" + (rest.endsAt !== null ? " log-form--resting" : "")
      }
    >
      <div className="log-form__top">
        <h2 className="log-form__day">{dayName}</h2>
        <RestSettings seconds={rest.seconds} onChange={rest.changeSeconds} />
      </div>

      <div className="log-form__cards" ref={gridRef}>
        {exerciseIds.map((id) => {
          const previous = getPreviousSets(sessions, id);
          const uni = unilateralById[id];
          const bw = !!bodyweightById[id];
          const { name, best } = infoById[id];
          const done = bestDone(sets[id], uni, bw);
          const beaten = !!done && !!best && isBetter(done, best);
          const shown = beaten || !best ? done : best;
          return (
            <section key={id} className="log-form__exercise">
              <div className="log-form__title">
                <Plate
                  tone={toneFor(shown, bw)}
                  label={plateLabel(shown, bw, unit)}
                  size={52}
                />
                <div>
                  <h3 className="log-form__name">{name}</h3>
                  <p
                    className={
                      "log-form__best" + (beaten ? " log-form__best--new" : "")
                    }
                    aria-live="polite"
                  >
                    {beaten
                      ? "New record"
                      : best
                        ? "Best so far"
                        : "First time logging this"}
                  </p>
                </div>
              </div>

              <div
                className={
                  "log-form__row log-form__row--head" +
                  (uni ? " log-form__row--sided" : "")
                }
              >
                <span>Set</span>
                {uni && <span>Side</span>}
                <span>Previous</span>
                <span>
                  {bw ? "Extra" : "Weight"} ({unit})
                </span>
                <span>Reps</span>
                <span className="visually-hidden">Done</span>
              </div>

              {sets[id].map((set, i) =>
                uni ? (
                  <div key={i} className={"log-form__set" + addedClass(id, i)}>
                    {SIDES.map((side) => (
                      <div
                        key={side}
                        className={
                          "log-form__row log-form__row--sided" +
                          (set[side].done ? " log-form__row--done" : "") +
                          (set.warmup ? " log-form__row--warmup" : "")
                        }
                      >
                        {side === "left" ? renderNum(id, i, set) : <span />}
                        <span className="log-form__side">
                          {side === "left" ? "L" : "R"}
                        </span>
                        <span
                          className={
                            "log-form__prev" +
                            (set.warmup ? " log-form__prev--warmup" : "")
                          }
                        >
                          {prevText(prevFor(previous, sets[id], i), side, unit)}
                        </span>
                        {renderInputs(id, i, set, side)}
                        {renderCheck(id, i, set, side)}
                        {side === "left" ? (
                          renderRemove(id, i)
                        ) : (
                          <button
                            type="button"
                            className="log-form__copy icon-btn"
                            onClick={() => copyLeftToRight(id, i)}
                            aria-label={`Set ${i + 1} copy left to right`}
                            title="Copy from left"
                          >
                            <Icon name="copy" size={16} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div
                    key={i}
                    className={
                      "log-form__row" +
                      addedClass(id, i) +
                      (set.done ? " log-form__row--done" : "") +
                      (set.warmup ? " log-form__row--warmup" : "")
                    }
                  >
                    {renderNum(id, i, set)}
                    <span
                      className={
                        "log-form__prev" +
                        (set.warmup ? " log-form__prev--warmup" : "")
                      }
                    >
                      {prevText(prevFor(previous, sets[id], i), null, unit, bw)}
                    </span>
                    {renderInputs(id, i, set, null)}
                    {renderCheck(id, i, set)}
                    {renderRemove(id, i)}
                  </div>
                ),
              )}

              <div className="log-form__actions">
                <button
                  type="button"
                  className="log-form__add btn btn--quiet"
                  onClick={() => addSet(id)}
                >
                  <Icon name="plus" size={16} />
                  Add set
                </button>
                <button
                  type="button"
                  className="log-form__add btn btn--quiet"
                  onClick={() => addWarmup(id)}
                >
                  <Icon name="plus" size={16} />
                  Add warmup
                </button>
              </div>
            </section>
          );
        })}
      </div>

      <div className="log-form__end">
        <Magnet
          wrapperClassName="magnet log-form__magnet"
          padding={60}
          magnetStrength={6}
          disabled={entries.length === 0}
        >
          <button
            type="button"
            className="log-form__finish btn"
            onClick={finish}
            disabled={entries.length === 0}
          >
            Finish session
          </button>
        </Magnet>
        <p>
          {setCount === 0
            ? "Fill in at least one set to finish."
            : `${setCount} ${setCount === 1 ? "set" : "sets"} will be saved.`}
        </p>
      </div>

      {rest.endsAt !== null && (
        <RestBar
          key={rest.startedAt}
          startedAt={rest.startedAt}
          endsAt={rest.endsAt}
          onShift={rest.shift}
          onSkip={rest.skip}
        />
      )}
    </div>
  );
}
