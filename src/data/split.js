import { KEYS, load, save } from "../storage.js";

export const DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

export const DAY_LABELS = {
  mon: "Monday",
  tue: "Tuesday",
  wed: "Wednesday",
  thu: "Thursday",
  fri: "Friday",
  sat: "Saturday",
  sun: "Sunday",
};

const JS_DAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

export function getTodayKey() {
  return JS_DAYS[new Date().getDay()];
}

// Shape: { mon: { name: "Push", exerciseIds: [id, ...] }, ... }
function normalizeDay(value) {
  return {
    name: value?.name || "Rest",
    exerciseIds: Array.isArray(value?.exerciseIds) ? value.exerciseIds : [],
  };
}

export function loadSplit() {
  const stored = load(KEYS.split, null) ?? {};
  return Object.fromEntries(
    DAYS.map((day) => [day, normalizeDay(stored[day])]),
  );
}

export function saveSplit(split) {
  return save(KEYS.split, split);
}

// Older sessions don't carry a name, so they borrow the day's current one.
export function sessionName(session, split) {
  return session.name ?? split[session.weekday]?.name ?? "Session";
}
