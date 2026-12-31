import { kgToDisplay } from "./sessions";
import { getHistory, getStats } from "./stats";

// An exercise is drawn as a weight plate. The colour comes from the best
// working set so far, in the order competition plates use.
export const PLATE_TONES = [
  { tone: "white", fromKg: 0 },
  { tone: "green", fromKg: 20 },
  { tone: "yellow", fromKg: 40 },
  { tone: "blue", fromKg: 70 },
  { tone: "red", fromKg: 100 },
];

export function toneFor(best, bodyweight = false) {
  if (!best) return "empty";
  if (bodyweight || !(best.kg > 0)) return "iron";
  return PLATE_TONES.findLast((t) => best.kg >= t.fromKg).tone;
}

export function nextTone(best) {
  return PLATE_TONES.find((t) => t.fromKg > best.kg) ?? null;
}

// The number printed on the plate
export function plateLabel(best, bodyweight, unit) {
  if (!best) return "";
  if (!bodyweight) return String(kgToDisplay(best.kg, unit));
  return best.kg > 0 ? `+${kgToDisplay(best.kg, unit)}` : String(best.reps);
}

// "82.5 kg × 8", or reps only for bodyweight exercises
export function formatSet(set, bodyweight, unit) {
  const weight = `${kgToDisplay(set.kg, unit)} ${unit}`;
  if (!bodyweight) return `${weight} × ${set.reps}`;
  return set.kg > 0 ? `+${weight} × ${set.reps}` : `${set.reps} reps`;
}

export const normalizeName = (name) =>
  (name ?? "").trim().toLowerCase().replace(/\s+/g, " ");

// Exercises that share a name count as one, same as on the Progress page
export function getBest(sessions, exercises, id) {
  const name = normalizeName(exercises.find((ex) => ex.id === id)?.name);
  const ids = name
    ? exercises.filter((ex) => normalizeName(ex.name) === name).map((e) => e.id)
    : [id];
  return getStats(getHistory(sessions, ids))?.pr ?? null;
}

export function describeExercises(ids, { sessions, exercises }) {
  return ids.map((id) => {
    const exercise = exercises.find((ex) => ex.id === id);
    const best = getBest(sessions, exercises, id);
    const bodyweight = !!exercise?.bodyweight;
    return {
      id,
      name: exercise?.name ?? "Unknown exercise",
      bodyweight,
      best,
      tone: toneFor(best, bodyweight),
    };
  });
}
