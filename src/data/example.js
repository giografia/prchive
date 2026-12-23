import { addDays, toISO } from "./dates.js";

// Fourteen weeks of made-up training, so a new visitor can look around.
// start and gain are kg, gain is per week and slows down over time.
const LIFTS = {
  bench: { name: "Bench press", start: 70, gain: 1.4, step: 2.5 },
  press: { name: "Overhead press", start: 42.5, gain: 0.7, step: 2.5 },
  incline: { name: "Incline dumbbell press", start: 24, gain: 0.5, step: 2 },
  pushdown: { name: "Triceps pushdown", start: 25, gain: 0.7, step: 2.5 },
  raise: { name: "Lateral raise", start: 8, gain: 0.2, step: 1 },
  deadlift: { name: "Deadlift", start: 120, gain: 2.8, step: 2.5 },
  row: { name: "Barbell row", start: 60, gain: 1.1, step: 2.5 },
  pullup: { name: "Pull-up", bodyweight: true },
  curl: {
    name: "Dumbbell curl",
    unilateral: true,
    start: 12,
    gain: 0.25,
    step: 1,
  },
  squat: { name: "Back squat", start: 90, gain: 2.3, step: 2.5 },
  rdl: { name: "Romanian deadlift", start: 80, gain: 1.6, step: 2.5 },
  legpress: { name: "Leg press", start: 140, gain: 4, step: 5 },
  calf: { name: "Calf raise", start: 60, gain: 1, step: 5 },
};

const SPLIT = {
  mon: ["Push", ["bench", "press", "incline", "pushdown", "raise"]],
  tue: ["Pull", ["deadlift", "row", "pullup", "curl"]],
  wed: ["Legs", ["squat", "rdl", "legpress", "calf"]],
  thu: ["Rest", []],
  fri: ["Push", ["bench", "press", "pushdown", "raise"]],
  sat: ["Pull and legs", ["deadlift", "squat", "pullup", "curl"]],
  sun: ["Rest", []],
};

const JS_DAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];
const LENGTH = 98;

function buildSets(id, week, random) {
  const { start, gain, step, bodyweight, unilateral } = LIFTS[id];
  const reps = () => 5 + Math.floor(random() * 4);
  if (bodyweight) {
    return [0, 1, 2].map((n) => ({
      kg: 0,
      reps: Math.round(6 + week * 0.45 - n + random()),
    }));
  }
  const target = start + gain * week * (1 - week / 45);
  const wobble = (random() - 0.6) * start * 0.04;
  const kg = Math.round((target + wobble) / step) * step;
  if (unilateral) {
    return [0, 1, 2].map(() => ({
      left: { kg: kg - step, reps: reps() },
      right: { kg, reps: reps() },
    }));
  }
  const sets = [0, 1, 2].map((n) => ({
    kg: n === 2 ? kg - step : kg,
    reps: reps(),
  }));
  if (start >= 60) {
    const warm = Math.round((kg * 0.5) / 10) * 10;
    sets.unshift({ kg: warm, reps: 10, warmup: true });
  }
  return sets;
}

export function buildExample(today = new Date()) {
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  const sessions = [];
  for (let ago = LENGTH; ago >= 1; ago--) {
    const date = addDays(today, -ago);
    const weekday = JS_DAYS[date.getDay()];
    const [name, ids] = SPLIT[weekday];
    if (ids.length === 0 || (ago > 7 && random() < 0.14)) continue;
    const week = (LENGTH - ago) / 7;
    sessions.push({
      id: `example-${ago}`,
      date: toISO(date),
      weekday,
      name,
      entries: ids.map((id) => ({
        exerciseId: id,
        sets: buildSets(id, week, random),
      })),
    });
  }

  return {
    exercises: Object.entries(LIFTS).map(([id, lift]) => ({
      id,
      name: lift.name,
      ...(lift.bodyweight && { bodyweight: true }),
      ...(lift.unilateral && { unilateral: true }),
    })),
    split: Object.fromEntries(
      Object.entries(SPLIT).map(([day, [name, exerciseIds]]) => [
        day,
        { name, exerciseIds },
      ]),
    ),
    sessions,
  };
}
