import { useState, useRef } from "react";
import { useAppData } from "../context/useAppData";
import { DAY_LABELS } from "../data/split";
import { kindOf } from "../data/exercises";
import ExerciseRow from "./ExerciseRow";
import useFlipList from "../utils/useFlipList";
import "./DayEditor.css";

export default function DayEditor({ day }) {
  const {
    split,
    exercises,
    addExercise,
    renameDay,
    addExerciseToDay,
    removeExerciseFromDay,
    setExerciseUnilateral,
    setExerciseKind,
    moveExerciseInDay,
    renameExercise,
  } = useAppData();
  const [draft, setDraft] = useState("");
  const listRef = useRef(null);
  useFlipList(listRef);

  const { name, exerciseIds } = split[day];
  const byId = new Map(exercises.map((ex) => [ex.id, ex]));

  function handleAdd(e) {
    e.preventDefault();
    const typed = draft.trim();
    if (!typed) return;

    const existing = exercises.find(
      (ex) => ex.name?.toLowerCase() === typed.toLowerCase(),
    );
    const exercise = existing ?? addExercise(typed);

    addExerciseToDay(day, exercise.id);
    setDraft("");
  }

  return (
    <section className="day-editor" aria-labelledby={`edit-${day}`}>
      <h2 className="day-editor__day" id={`edit-${day}`}>
        {DAY_LABELS[day]}
      </h2>
      <input
        className="field day-editor__name"
        value={name}
        onChange={(e) => renameDay(day, e.target.value)}
        onBlur={() => {
          if (!name.trim()) renameDay(day, "Rest");
        }}
        placeholder="Day name"
        aria-label={`${DAY_LABELS[day]} name`}
      />
      {exerciseIds.length === 0 ? (
        <p className="day-editor__empty">
          Rest day. Add an exercise to make it a training day.
        </p>
      ) : (
        <ul className="day-editor__list" ref={listRef}>
          {exerciseIds.map((id, index) => (
            <ExerciseRow
              key={id}
              id={id}
              name={byId.get(id)?.name ?? "Unknown exercise"}
              isFirst={index === 0}
              isLast={index === exerciseIds.length - 1}
              unilateral={!!byId.get(id)?.unilateral}
              onMove={(direction) => moveExerciseInDay(day, id, direction)}
              onRename={(newName) => renameExercise(id, newName)}
              onToggleUnilateral={(value) => setExerciseUnilateral(id, value)}
              kind={kindOf(byId.get(id))}
              onChangeKind={(value) => setExerciseKind(id, value)}
              onRemove={() => removeExerciseFromDay(day, id)}
            />
          ))}
        </ul>
      )}
      <form className="day-editor__add" onSubmit={handleAdd}>
        <input
          className="field"
          list="known-exercises"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Add exercise"
          aria-label={`Add exercise to ${DAY_LABELS[day]}`}
        />
        <button type="submit" className="btn" disabled={!draft.trim()}>
          Add
        </button>
      </form>
    </section>
  );
}
