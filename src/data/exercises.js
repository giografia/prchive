import { KEYS, load, save } from "../storage.js";

export function loadExercises() {
  const stored = load(KEYS.exercises, null);
  return Array.isArray(stored) ? stored : [];
}

export function saveExercises(exercises) {
  return save(KEYS.exercises, exercises);
}

export const normalizeName = (name) =>
  (name ?? "").trim().toLowerCase().replace(/\s+/g, " ");

const NOT_BAR =
  /dumbbell|\bdb\b|kettlebell|machine|cable|goblet|hack|split squat|bulgarian|leg press|seated|pendulum|belt|t-?bar|one.?arm|single|chest.?supported/i;
const BAR =
  /barbell|squat|bench|deadlift|\brdl\b|overhead press|\bohp\b|military|push press|\brow\b|clean|snatch|jerk|hip thrust|good morning/i;

// What the exercise is loaded with: "bar", "stack" (dumbbells and machines)
// or "bodyweight". `loaded` is only stored once the user picks one, until
// then the name decides.
export function kindOf(exercise) {
  if (!exercise) return "stack";
  if (exercise.bodyweight) return "bodyweight";
  if (exercise.unilateral) return "stack";
  if (exercise.loaded) return exercise.loaded;
  const name = exercise.name ?? "";
  return BAR.test(name) && !NOT_BAR.test(name) ? "bar" : "stack";
}

// One group per name (ignoring case and extra spaces), because the same
// exercise can exist twice in older data. Groups in the split come first in
// `linkId`, `name` and `kind`.
export function groupExercises(exercises, split) {
  const inSplit = new Set(
    Object.values(split).flatMap((day) => day.exerciseIds),
  );
  const byKey = new Map();
  for (const ex of exercises) {
    const key = normalizeName(ex.name);
    if (!key) continue;
    const active = inSplit.has(ex.id);
    const group = byKey.get(key);
    if (!group) {
      byKey.set(key, {
        key,
        name: ex.name,
        ids: [ex.id],
        linkId: ex.id,
        unilateral: !!ex.unilateral,
        kind: kindOf(ex),
        active,
      });
      continue;
    }
    group.ids.push(ex.id);
    if (active && !group.active) {
      Object.assign(group, {
        name: ex.name,
        linkId: ex.id,
        unilateral: !!ex.unilateral,
        kind: kindOf(ex),
        active: true,
      });
    }
  }
  return [...byKey.values()];
}

export function keyLookup(exercises) {
  const keys = new Map(exercises.map((ex) => [ex.id, normalizeName(ex.name)]));
  return (id) => keys.get(id) || id;
}
