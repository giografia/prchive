import { useState } from "react";
import Icon from "./Icon";
import "./ExerciseRow.css";

export default function ExerciseRow({
  id,
  name,
  isFirst,
  isLast,
  unilateral,
  bodyweight,
  onMove,
  onRename,
  onToggleUnilateral,
  onToggleBodyweight,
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
    <li className="exercise-row" data-flip-key={id}>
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
              <Icon name="check" size={18} />
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={cancel}
              aria-label="Cancel rename"
            >
              <Icon name="close" size={18} />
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
              <Icon name="edit" size={18} />
            </button>
          </>
        )}
      </div>

      {error && (
        <p className="exercise-row__error" role="alert">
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
          <Icon name="up" size={18} />
        </button>
        <button
          type="button"
          className="icon-btn"
          onClick={() => onMove(1)}
          disabled={isLast}
          aria-label={`Move ${name} down`}
        >
          <Icon name="down" size={18} />
        </button>
        <label className="exercise-row__option">
          <input
            type="checkbox"
            checked={unilateral}
            onChange={(e) => onToggleUnilateral(e.target.checked)}
          />
          <span>Unilateral</span>
        </label>
        <label className="exercise-row__option">
          <input
            type="checkbox"
            checked={bodyweight}
            onChange={(e) => onToggleBodyweight(e.target.checked)}
          />
          <span>Bodyweight</span>
        </label>
        <button
          type="button"
          className="icon-btn exercise-row__remove"
          onClick={onRemove}
          aria-label={`Remove ${name}`}
        >
          <Icon name="close" size={18} />
        </button>
      </div>
    </li>
  );
}
