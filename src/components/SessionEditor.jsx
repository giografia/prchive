import { useState } from "react";
import { useAppData } from "../context/useAppData";
import { displayToKg, kgToDisplay, todayISO } from "../data/sessions";
import Icon from "./Icon";
import "./SessionEditor.css";

const SIDES = ["left", "right"];
const sidesOf = (set) =>
  set.left || set.right ? SIDES.filter((s) => set[s]) : [null];

export default function SessionEditor({ session, onClose }) {
  const { exercises, unit, updateSession } = useAppData();
  const [date, setDate] = useState(session.date);
  const { entries } = session;
  // text of the boxes that were touched, by "entry-set-side-field"
  const [typed, setTyped] = useState({});
  const [error, setError] = useState("");
  const nameById = new Map(exercises.map((ex) => [ex.id, ex.name]));

  const boxKey = (e, set, side, field) => `${e}-${set.key}-${side}-${field}`;

  // stable keys, so removing a set doesn't shift what was typed in the others
  const [rows, setRows] = useState(() =>
    entries.map((entry) => entry.sets.map((set, i) => ({ set, key: i }))),
  );

  function save(e) {
    e.preventDefault();
    let bad = false;
    const read = (entryIndex, row, side) => {
      const original = side ? row.set[side] : row.set;
      const weight = typed[boxKey(entryIndex, row, side, "weight")];
      const reps = typed[boxKey(entryIndex, row, side, "reps")];
      const next = { ...original };
      // untouched weights keep their exact stored kg
      if (weight !== undefined) {
        const n = weight === "" ? 0 : parseFloat(weight);
        if (Number.isNaN(n)) bad = true;
        next.kg = Math.round(displayToKg(n, unit) * 100) / 100;
      }
      if (reps !== undefined) next.reps = parseInt(reps, 10);
      if (!(next.reps > 0)) bad = true;
      return next;
    };
    const next = entries
      .map((entry, i) => ({
        ...entry,
        sets: rows[i].map((row) => {
          if (!row.set.left && !row.set.right) return read(i, row, null);
          const sides = Object.fromEntries(
            sidesOf(row.set).map((side) => [side, read(i, row, side)]),
          );
          return { ...row.set, ...sides };
        }),
      }))
      .filter((entry) => entry.sets.length > 0);

    if (bad)
      return setError(
        "Every set needs at least 1 rep. Remove the sets you didn't do.",
      );
    if (next.length === 0)
      return setError(
        "A session needs at least one set. Use Delete session to remove it.",
      );
    if (!date) return setError("Pick the date you trained.");
    updateSession({ ...session, date, entries: next });
    onClose();
  }

  function box(entryIndex, row, side, field, label, pattern) {
    const key = boxKey(entryIndex, row, side, field);
    const set = side ? row.set[side] : row.set;
    const stored =
      field === "weight" ? String(kgToDisplay(set.kg, unit)) : String(set.reps);
    return (
      <input
        type="text"
        inputMode={field === "weight" ? "decimal" : "numeric"}
        autoComplete="off"
        className="field"
        aria-label={label}
        value={typed[key] ?? stored}
        onChange={(e) => {
          const v = e.target.value.replace(",", ".");
          if (pattern.test(v)) setTyped((prev) => ({ ...prev, [key]: v }));
        }}
      />
    );
  }

  return (
    <form className="session-editor" onSubmit={save}>
      <label className="session-editor__date">
        <span className="field-label">Date</span>
        <input
          type="date"
          className="field"
          value={date}
          max={todayISO()}
          onChange={(e) => setDate(e.target.value)}
        />
      </label>

      {entries.map((entry, i) => {
        const name = nameById.get(entry.exerciseId) ?? "Unknown exercise";
        return (
          <fieldset key={i}>
            <legend>{name}</legend>
            {rows[i].map((row, n) => (
              <div key={row.key} className="session-editor__set">
                {sidesOf(row.set).map((side) => (
                  <div key={side} className="session-editor__row">
                    <span className="session-editor__label">
                      {row.set.warmup ? "Warmup" : `Set ${n + 1}`}
                      {side && `, ${side}`}
                    </span>
                    {box(
                      i,
                      row,
                      side,
                      "weight",
                      `${name}, set ${n + 1} weight in ${unit}`,
                      /^\d*\.?\d*$/,
                    )}
                    <span>{unit} ×</span>
                    {box(
                      i,
                      row,
                      side,
                      "reps",
                      `${name}, set ${n + 1} reps`,
                      /^\d{0,4}$/,
                    )}
                  </div>
                ))}
                <button
                  type="button"
                  className="icon-btn"
                  aria-label={`Remove ${name}, set ${n + 1}`}
                  onClick={() =>
                    setRows((prev) =>
                      prev.map((list, j) =>
                        j === i ? list.filter((r) => r !== row) : list,
                      ),
                    )
                  }
                >
                  <Icon name="close" size={18} />
                </button>
              </div>
            ))}
            {rows[i].length === 0 && (
              <p className="muted">
                All sets removed. Saving drops this exercise.
              </p>
            )}
          </fieldset>
        );
      })}

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <div className="session-editor__actions">
        <button type="submit" className="btn btn--primary">
          Save changes
        </button>
        <button type="button" className="btn" onClick={onClose}>
          Cancel
        </button>
      </div>
    </form>
  );
}
