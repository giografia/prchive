import { BARS } from "./plates.js";
import { normalizeSubscription } from "./subscription.js";

// Picks the known fields out of a checked backup, so nothing else in the file
// ends up in the app.
export function loadBackupFields(data) {
  return {
    exercises: data.exercises,
    split: data.split,
    sessions: data.sessions,
    unit: data.unit === "lb" ? "lb" : "kg",
    bar: BARS[data.bar] ? data.bar : "standard",
    subscription: normalizeSubscription(data.subscription),
  };
}
