export const KEYS = {
  theme: "prchive-theme",
  split: "prchive-split",
  sessions: "prchive-sessions",
  unit: "prchive-unit",
  exercises: "prchive-exercises",
  subscription: "prchive-subscription",
  restTimer: "prchive-rest-timer",
  bar: "prchive-bar",
  example: "prchive-example",
  draft: "prchive-log-draft",
};

// Private windows and full disks make writes fail. Components can subscribe to
// this to warn that nothing is being kept.
let writable = true;
const listeners = new Set();

function report(ok) {
  if (ok !== writable) {
    writable = ok;
    listeners.forEach((fn) => fn());
  }
  return ok;
}

export const isWritable = () => writable;

export function subscribeWritable(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function load(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return report(true);
  } catch {
    return report(false);
  }
}

export function remove(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    //ignore
  }
}

export function loadString(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : raw;
  } catch {
    return fallback;
  }
}

export function saveString(key, value) {
  try {
    localStorage.setItem(key, value);
    return report(true);
  } catch {
    return report(false);
  }
}
