import { DAYS } from "./split.js";

const VERSION = 1;

export function buildBackup({
  exercises,
  split,
  sessions,
  unit,
  bar,
  subscription,
}) {
  return JSON.stringify(
    {
      app: "prchive",
      version: VERSION,
      exercises,
      split,
      sessions,
      unit,
      bar,
      subscription,
    },
    null,
    2,
  );
}

const isText = (v) => typeof v === "string" && v !== "";
const isSide = (s) => Number.isFinite(s?.kg) && Number.isFinite(s?.reps);
const isSet = (s) =>
  s?.left || s?.right
    ? [s.left, s.right].every((side) => side === undefined || isSide(side))
    : isSide(s);
const isSession = (s) =>
  isText(s?.id) &&
  /^\d{4}-\d{2}-\d{2}$/.test(s.date) &&
  Array.isArray(s.entries) &&
  s.entries.every(
    (e) =>
      isText(e?.exerciseId) && Array.isArray(e.sets) && e.sets.every(isSet),
  );

// Returns { data } or { error }. Checks everything first, so a bad file never
// replaces good data.
export function parseBackup(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return {
      error:
        "That file isn't a PRchive backup. Pick a .json file you downloaded from here.",
    };
  }
  if (data?.app !== "prchive" || !Array.isArray(data.sessions)) {
    return {
      error:
        "That file isn't a PRchive backup. Pick a .json file you downloaded from here.",
    };
  }
  if (data.version > VERSION) {
    return {
      error:
        "That backup was made by a newer version of PRchive. Reload the app and try again.",
    };
  }
  const valid =
    data.sessions.every(isSession) &&
    Array.isArray(data.exercises) &&
    data.exercises.every((ex) => isText(ex?.id) && isText(ex?.name)) &&
    DAYS.every((day) => {
      const plan = data.split?.[day];
      return (
        typeof plan?.name === "string" &&
        Array.isArray(plan.exerciseIds) &&
        plan.exerciseIds.every(isText)
      );
    });
  if (!valid) {
    return {
      error: "Parts of that backup are damaged, so nothing was restored.",
    };
  }
  return { data };
}
