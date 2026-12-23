// Starting points for an empty split. An exercise can carry the same flags as
// a stored one, everything else is worked out from its name.
const pullUp = { name: "Pull-up", bodyweight: true };
const push = [
  "Bench press",
  "Overhead press",
  "Incline dumbbell press",
  "Triceps pushdown",
  "Lateral raise",
];
const pull = ["Deadlift", "Barbell row", pullUp, "Dumbbell curl"];
const legs = ["Back squat", "Romanian deadlift", "Leg press", "Calf raise"];
const upperA = ["Bench press", "Barbell row", "Overhead press", pullUp];
const upperB = [
  "Overhead press",
  pullUp,
  "Incline dumbbell press",
  "Dumbbell curl",
];
const lowerB = ["Deadlift", "Leg press", "Leg curl", "Calf raise"];

export const TEMPLATES = [
  {
    id: "ppl",
    name: "Push, pull, legs",
    days: {
      mon: { name: "Push", exercises: push },
      wed: { name: "Pull", exercises: pull },
      fri: { name: "Legs", exercises: legs },
    },
  },
  {
    id: "upper-lower",
    name: "Upper and lower",
    days: {
      mon: { name: "Upper", exercises: upperA },
      tue: { name: "Lower", exercises: legs },
      thu: { name: "Upper", exercises: upperB },
      fri: { name: "Lower", exercises: lowerB },
    },
  },
  {
    id: "full-body",
    name: "Full body",
    days: {
      mon: {
        name: "Full body",
        exercises: ["Back squat", "Bench press", "Barbell row"],
      },
      wed: {
        name: "Full body",
        exercises: ["Deadlift", "Overhead press", pullUp],
      },
      fri: {
        name: "Full body",
        exercises: ["Back squat", "Bench press", "Barbell row"],
      },
    },
  },
];

// Builds { split, exercises }, reusing exercises that already exist by name.
export function applyTemplate(template, existing, newId) {
  const exercises = [...existing];
  const idFor = (item) => {
    const fields = typeof item === "string" ? { name: item } : item;
    const found = exercises.find(
      (ex) => ex.name?.toLowerCase() === fields.name.toLowerCase(),
    );
    if (found) return found.id;
    const exercise = { id: newId(), ...fields };
    exercises.push(exercise);
    return exercise.id;
  };
  const split = Object.fromEntries(
    ["mon", "tue", "wed", "thu", "fri", "sat", "sun"].map((day) => {
      const planned = template.days[day];
      return [
        day,
        planned
          ? { name: planned.name, exerciseIds: planned.exercises.map(idFor) }
          : { name: "Rest", exerciseIds: [] },
      ];
    }),
  );
  return { split, exercises };
}
