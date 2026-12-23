import { toISO } from "./dates.js";
import { KEYS, load, save, loadString, saveString } from "../storage.js";

const KG_PER_LB = 0.45359237;

// Shape of one session:
// {
//   id,
//   date: "2026-11-18",          // YYYY-MM-DD
//   weekday: "wed",
//   name: "Legs",                // what the split day was called back then
//   entries: [
//     { exerciseId: "bench", sets: [{ kg: 77.5, reps: 8 }, ...] },
//   ],
// }
// Weights are always stored in kg.

export function loadSessions() {
  const stored = load(KEYS.sessions, []);
  return Array.isArray(stored) ? stored : [];
}

export function saveSessions(sessions) {
  return save(KEYS.sessions, sessions);
}

export function loadUnit() {
  const unit = loadString(KEYS.unit, "kg");
  return unit === "lb" ? "lb" : "kg";
}

export function saveUnit(unit) {
  return saveString(KEYS.unit, unit);
}

// Quarter steps are real plate and dumbbell weights (61.25), so they are kept.
// Anything else comes from a unit conversion and is rounded to one decimal.
export function kgToDisplay(kg, unit) {
  const value = unit === "lb" ? kg / KG_PER_LB : kg;
  const quarter = Math.round(value * 4) / 4;
  if (Math.abs(value - quarter) < 0.02) return quarter;
  return Math.round(value * 10) / 10;
}

export function formatWeight(kg, unit) {
  return `${kgToDisplay(kg, unit)} ${unit}`;
}

// "8,420 kg"
export function formatTotal(kg, unit) {
  const value = unit === "lb" ? kg / KG_PER_LB : kg;
  return `${Math.round(value).toLocaleString()} ${unit}`;
}

export function formatSet({ kg, reps }, unit, kind) {
  if (kind !== "bodyweight") return `${formatWeight(kg, unit)} × ${reps}`;
  const count = `${reps} ${reps === 1 ? "rep" : "reps"}`;
  return kg > 0 ? `+${formatWeight(kg, unit)} × ${reps}` : count;
}

export function displayToKg(value, unit) {
  return unit === "lb" ? value * KG_PER_LB : value;
}

export function todayISO() {
  return toISO(new Date());
}

export function getPreviousSets(sessions, exerciseId) {
  let latest = null;
  for (const s of sessions) {
    const entry = s.entries.find((e) => e.exerciseId === exerciseId);
    if (entry && (!latest || s.date >= latest.date)) {
      latest = { date: s.date, sets: entry.sets };
    }
  }
  return latest ? latest.sets : [];
}
