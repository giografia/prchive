import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAppData } from "../context/useAppData";
import { kindOf } from "../data/exercises";
import { clearDraft, loadDraft, saveDraft } from "../data/logDraft";
import { REST_MAX, REST_MIN, REST_STEP, formatClock } from "../data/restTimer";
import {
  displayToKg,
  formatSet,
  getPreviousSets,
  kgToDisplay,
  todayISO,
} from "../data/sessions";
import { displaySets } from "../data/sets";
import { getHistory, getStats, isBetter, topSet } from "../data/stats";
import BarLoader from "./BarLoader";
import Icon from "./Icon";
import RecordMark from "./RecordMark";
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

// Last time's set for one input row, or null. Handles exercises that were
// switched between normal and unilateral since.
function pickSide(prev, side) {
  if (!prev) return null;
  // old flat set shown on the left row only
  if (side) return isSided(prev) ? prev[side] : side === "left" ? prev : null;
  return isSided(prev) ? (prev.left ?? prev.right) : prev;
}

// Fills the empty boxes with the suggested set, so ticking an untouched row
// logs what the placeholders say.
function withSuggestion(target, suggestion, unit) {
  if (!suggestion) return target;
  const patch = {};
  if (target.weight === "" && suggestion.kg > 0) {
    patch.weight = String(kgToDisplay(suggestion.kg, unit));
    patch.weightUnit = unit;
  }
  if (target.reps === "") patch.reps = String(suggestion.reps);
  return { ...target, ...patch };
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

// Matches a row with the same kind of set from last time
// (warmup with warmup, working set with working set).
function prevFor(previous, rows, i) {
  const warm = !!rows[i].warmup;
  const k = rows.slice(0, i).filter((r) => !!r.warmup === warm).length;
  return previous.filter((p) => !!p.warmup === warm)[k];
}

export default function LogForm({ day }) {
  const {
    split,
    exercises,
    sessions,
    groups,
    unit,
    barWeight,
    rest,
    addSession,
  } = useAppData();
  const navigate = useNavigate();
  const exerciseIds = split[day].exerciseIds;
  const byId = new Map(exercises.map((ex) => [ex.id, ex]));
  const unilateralById = Object.fromEntries(
    exercises.map((ex) => [ex.id, !!ex.unilateral]),
  );
  const bodyweightById = Object.fromEntries(
    exercises.map((ex) => [ex.id, !!ex.bodyweight]),
  );
  const [date, setDate] = useState(todayISO);
  // the row last touched per exercise, which the bar next to it shows
  const [touched, setTouched] = useState({});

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

  function suggestionFor(id, i, side = null) {
    const previous = getPreviousSets(sessions, id);
    const last = pickSide(prevFor(previous, sets[id], i), side);
    if (last) return last;
    // more sets than last time: suggest the set above again
    const above = sets[id][i - 1];
    if (!above || !!above.warmup !== !!sets[id][i].warmup) return null;
    return toSaved(side ? above[side] : above, bodyweightById[id]);
  }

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
    setSets((prev) => ({
      ...prev,
      [id]: [...prev[id], emptySet(unilateralById[id])],
    }));
  }
  function addWarmup(id) {
    setSets((prev) => {
      const rows = prev[id];
      let at = 0;
      while (at < rows.length && rows[at].warmup) at++;
      const row = { ...emptySet(unilateralById[id]), warmup: true };
      return { ...prev, [id]: [...rows.slice(0, at), row, ...rows.slice(at)] };
    });
  }
  function removeSet(id, index) {
    setSets((prev) => ({
      ...prev,
      [id]: prev[id].filter((_, i) => i !== index),
    }));
  }
  function toggleDone(id, index, side = null) {
    const set = sets[id][index];
    const target = side ? set[side] : set;
    const next = target.done
      ? { ...target, done: false }
      : {
          ...withSuggestion(target, suggestionFor(id, index, side), unit),
          done: true,
        };
    setSets((prev) => ({
      ...prev,
      [id]: prev[id].map((s, i) => {
        if (i !== index) return s;
        return side ? { ...s, [side]: next } : { ...s, ...next };
      }),
    }));
    // move the bar on to the next set
    setTouched((prev) => ({ ...prev, [id]: undefined }));
    if (!target.done && !set.warmup) rest.start();
  }
  const entries = buildEntries(
    exerciseIds,
    sets,
    unilateralById,
    bodyweightById,
  );

  const counts = exerciseIds
    .flatMap((id) => sets[id])
    .reduce(
      ({ done, all }, s) => {
        const isDone = isSided(s) ? s.left.done && s.right.done : s.done;
        return { done: done + (isDone ? 1 : 0), all: all + 1 };
      },
      { done: 0, all: 0 },
    );

  function finish() {
    if (entries.length === 0) return;
    rest.skip();
    const saved = addSession({
      date: date || todayISO(),
      weekday: day,
      name: split[day].name,
      entries,
    });
    clearDraft(day);
    navigate(`/archive/${saved.id}`, { state: { justSaved: true } });
  }

  function renderInputs(id, i, set, side) {
    const target = side ? set[side] : set;
    const label = side ? `Set ${i + 1} ${side}` : `Set ${i + 1}`;
    const hint = suggestionFor(id, i, side);
    const touch = () => setTouched((prev) => ({ ...prev, [id]: i }));
    return (
      <>
        <input
          type="text"
          inputMode="decimal"
          autoComplete="off"
          className="field"
          placeholder={
            hint?.kg > 0
              ? String(kgToDisplay(hint.kg, unit))
              : bodyweightById[id]
                ? "0"
                : ""
          }
          onFocus={touch}
          value={shownWeight(target, unit)}
          onChange={(e) => {
            const v = e.target.value.replace(",", ".");
            if (/^\d*\.?\d*$/.test(v)) updateSet(id, i, "weight", v, side);
          }}
          aria-label={`${label} weight`}
        />
        <input
          type="text"
          inputMode="numeric"
          autoComplete="off"
          className="field"
          placeholder={hint ? String(hint.reps) : ""}
          onFocus={touch}
          value={target.reps}
          onChange={(e) => {
            const v = e.target.value;
            if (/^\d{0,4}$/.test(v)) updateSet(id, i, "reps", v, side);
          }}
          aria-label={`${label} reps`}
        />
      </>
    );
  }

  function renderCheck(id, i, set, side = null) {
    const target = side ? set[side] : set;
    const label = side ? `Set ${i + 1} ${side}` : `Set ${i + 1}`;
    return (
      <button
        type="button"
        className={
          "log-form__check" + (target.done ? " log-form__check--done" : "")
        }
        onClick={() => toggleDone(id, i, side)}
        disabled={
          !target.done &&
          !isFilled(
            withSuggestion(target, suggestionFor(id, i, side), unit),
            bodyweightById[id],
          )
        }
        aria-pressed={target.done}
        aria-label={`${label} done, start rest timer`}
      >
        <Icon name="check" size={22} />
      </button>
    );
  }

  function renderNum(id, i, set) {
    if (set.warmup) {
      return (
        <span className="log-form__num log-form__num--warmup" title="Warmup">
          W
        </span>
      );
    }
    const number = sets[id].slice(0, i).filter((s) => !s.warmup).length + 1;
    return <span className="log-form__num">{number}</span>;
  }

  function renderRemove(id, i) {
    return sets[id].length > 1 || sets[id][i].warmup ? (
      <button
        type="button"
        className="icon-btn"
        onClick={() => removeSet(id, i)}
        aria-label={`Remove set ${i + 1}`}
      >
        <Icon name="close" size={18} />
      </button>
    ) : (
      <span />
    );
  }

  // The record mark goes on the best finished set, if it beats every session
  // so far. No earlier session means there's nothing to beat yet.
  function recordRow(id) {
    const group = groups.find((g) => g.ids.includes(id));
    const best = getStats(getHistory(sessions, group?.ids ?? [id]))?.pr;
    if (!best) return { best: null, row: -1 };
    const tops = sets[id].map((s) => {
      if (s.warmup) return null;
      const sides = isSided(s) ? [s.left, s.right] : [s];
      return topSet(
        sides
          .filter((x) => x.done)
          .map((x) => toSaved(x, bodyweightById[id]))
          .filter(Boolean),
      );
    });
    const top = topSet(tops.filter(Boolean));
    return {
      best,
      row: top && isBetter(top, best) ? tops.indexOf(top) : -1,
    };
  }

  function renderLoader(id) {
    const rows = sets[id];
    const firstOpen = rows.findIndex((s) => !s.done);
    const wanted = touched[id] ?? firstOpen;
    const i = rows[wanted] ? wanted : rows.length - 1;
    const typed = parseFloat(shownWeight(rows[i], unit));
    const hint = suggestionFor(id, i);
    const isLast = !(typed > 0) && hint?.kg > 0;
    const working = rows.slice(0, i + 1).filter((r) => !r.warmup).length;
    return (
      <BarLoader
        name={byId.get(id)?.name}
        setLabel={rows[i].warmup ? "Warmup" : `Set ${working}`}
        total={isLast ? kgToDisplay(hint.kg, unit) : typed || 0}
        isLast={isLast}
        unit={unit}
        barWeight={barWeight}
        onChange={(weight) => {
          updateSet(id, i, "weight", String(weight));
          setTouched((prev) => ({ ...prev, [id]: i }));
        }}
      />
    );
  }

  if (exerciseIds.length === 0) {
    return (
      <div className="log-form__empty">
        <h2>Nothing planned for this day</h2>
        <p>
          Pick another day above, or{" "}
          <Link to="/split/edit">edit your split</Link> to add exercises here.
        </p>
      </div>
    );
  }

  return (
    <div className="log-form">
      <div className="log-form__rest">
        <span>Rest between sets</span>
        <button
          type="button"
          className="icon-btn"
          onClick={() => rest.changeSeconds(-REST_STEP)}
          disabled={rest.seconds <= REST_MIN}
          aria-label="Shorter rest"
        >
          <Icon name="minus" />
        </button>
        <strong className="num" aria-live="polite">
          {formatClock(rest.seconds)}
        </strong>
        <button
          type="button"
          className="icon-btn"
          onClick={() => rest.changeSeconds(REST_STEP)}
          disabled={rest.seconds >= REST_MAX}
          aria-label="Longer rest"
        >
          <Icon name="plus" />
        </button>
        <p className="muted">
          Tick a set to start the timer. Ticking an empty row logs the faded
          numbers.
        </p>
      </div>

      {exerciseIds.map((id) => {
        const exercise = byId.get(id);
        const kind = kindOf(exercise);
        const uni = unilateralById[id];
        const bw = bodyweightById[id];
        const name = exercise?.name ?? "Unknown exercise";
        const { best, row: record } = recordRow(id);
        const last = displaySets(getPreviousSets(sessions, id)).length > 0;
        return (
          <section
            key={id}
            className={
              "log-exercise" + (kind === "bar" ? " log-exercise--bar" : "")
            }
            aria-label={name}
          >
            <div className="log-exercise__sets">
              <h2>{name}</h2>
              <p className="muted">
                {best
                  ? `Record to beat: ${formatSet(best, unit, kind)}`
                  : last
                    ? ""
                    : "First time logging this"}
              </p>

              <div
                className={
                  "log-form__row log-form__row--head" +
                  (uni ? " log-form__row--sided" : "")
                }
                aria-hidden="true"
              >
                <span>Set</span>
                {uni && <span>Side</span>}
                <span>
                  {bw ? "Added" : "Weight"}, {unit}
                </span>
                <span>Reps</span>
                <span>Done</span>
              </div>

              {sets[id].map((set, i) => (
                <div
                  key={i}
                  className={
                    "log-form__set" +
                    (set.warmup ? " log-form__set--warmup" : "")
                  }
                >
                  {uni ? (
                    SIDES.map((side) => (
                      <div
                        key={side}
                        className="log-form__row log-form__row--sided"
                      >
                        {side === "left" ? renderNum(id, i, set) : <span />}
                        <span className="log-form__side">
                          {side === "left" ? "Left" : "Right"}
                        </span>
                        {renderInputs(id, i, set, side)}
                        {renderCheck(id, i, set, side)}
                        {side === "left" ? (
                          renderRemove(id, i)
                        ) : (
                          <button
                            type="button"
                            className="icon-btn"
                            onClick={() => copyLeftToRight(id, i)}
                            disabled={!isFilled(set.left)}
                            title="Copy left to right"
                            aria-label={`Set ${i + 1}, copy left to right`}
                          >
                            <Icon name="down" size={18} />
                          </button>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="log-form__row">
                      {renderNum(id, i, set)}
                      {renderInputs(id, i, set, null)}
                      {renderCheck(id, i, set)}
                      {renderRemove(id, i)}
                    </div>
                  )}
                  {record === i && (
                    <p className="log-form__record" role="status">
                      <RecordMark>New record</RecordMark>
                    </p>
                  )}
                </div>
              ))}

              <div className="log-form__actions">
                <button
                  type="button"
                  className="btn btn--small"
                  onClick={() => addSet(id)}
                >
                  Add set
                </button>
                <button
                  type="button"
                  className="btn btn--small"
                  onClick={() => addWarmup(id)}
                >
                  Add warmup
                </button>
              </div>
            </div>
            {kind === "bar" && renderLoader(id)}
          </section>
        );
      })}

      <div className="log-form__finish">
        <div>
          <h2>
            {counts.done} of {counts.all} sets ticked
          </h2>
          <p className="muted">
            {entries.length === 0
              ? "Tick or fill in at least one set to finish."
              : "Every filled-in row is saved, ticked or not. Empty rows are left out."}
          </p>
        </div>
        <div className="log-form__finish-actions">
          <label>
            <span className="field-label">Date</span>
            <input
              type="date"
              className="field"
              value={date}
              max={todayISO()}
              onChange={(e) => setDate(e.target.value)}
            />
          </label>
          <button
            type="button"
            className="btn btn--primary"
            onClick={finish}
            disabled={entries.length === 0}
          >
            Finish session
          </button>
        </div>
      </div>
    </div>
  );
}
