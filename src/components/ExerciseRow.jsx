import { useState } from "react";
import Icon from "./Icon";
import "./ExerciseRow.css";

export default function ExerciseRow({
  id,
  name,
  isFirst,
  isLast,
  unilateral,
  kind,
  onMove,
  onRename,
  onToggleUnilateral,
  onChangeKind,
  onRemove,
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");

  function startEditing() {
    setDraft(name);
    setError("");
    setEditing(true);
  }
  function cancel() {
    setEditing(false);
    setError("");
  }
  function handleSubmit(e) {
    e.preventDefault();
    if (draft.trim() === name) return cancel();
    const message = onRename(draft);
    if (message) setError(message);
    else cancel();
  }

  return (
    <li className="day-editor__item exercise-row" data-flip-key={id}>
      <div className="exercise-row__main">
        {editing ? (
          <form className="exercise-row__form" onSubmit={handleSubmit}>
            <input
              className="field"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => e.key === "Escape" && cancel()}
              aria-label={`Rename ${name}`}
              autoFocus
            />
            <button type="submit" className="icon-btn" aria-label="Save name">
              <Icon name="check" />
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={cancel}
              aria-label="Cancel rename"
            >
              <Icon name="close" />
            </button>
          </form>
        ) : (
          <>
            <span className="exercise-row__name">{name}</span>
            <button
              type="button"
              className="icon-btn"
              onClick={startEditing}
              aria-label={`Rename ${name}`}
            >
              <Icon name="edit" />
            </button>
          </>
        )}
      </div>

      {error && (
        <p className="form-error exercise-row__error" role="alert">
          {error}
        </p>
      )}

      <div className="exercise-row__controls">
        <button
          type="button"
          className="icon-btn"
          onClick={() => onMove(-1)}
          disabled={isFirst}
          aria-label={`Move ${name} up`}
        >
          <Icon name="up" />
        </button>
        <button
          type="button"
          className="icon-btn"
          onClick={() => onMove(1)}
          disabled={isLast}
          aria-label={`Move ${name} down`}
        >
          <Icon name="down" />
        </button>
        <button
          type="button"
          className="icon-btn"
          onClick={onRemove}
          aria-label={`Remove ${name}`}
        >
          <Icon name="close" />
        </button>
      </div>

      <div className="exercise-row__options">
        <select
          className="field"
          value={kind}
          onChange={(e) => onChangeKind(e.target.value)}
          aria-label={`${name} is loaded with`}
        >
          <option value="bar">Barbell</option>
          <option value="stack">Dumbbell or machine</option>
          <option value="bodyweight">Bodyweight</option>
        </select>
        {kind === "stack" && (
          <label className="exercise-row__sides">
            <input
              type="checkbox"
              checked={unilateral}
              onChange={(e) => onToggleUnilateral(e.target.checked)}
            />
            Log each side
          </label>
        )}
      </div>
    </li>
  );
}
