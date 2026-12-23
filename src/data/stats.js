import { displaySets } from "./sets.js";

export function isBetter(a, b) {
  return a.kg > b.kg || (a.kg === b.kg && a.reps > b.reps);
}

export function topSet(sets) {
  let best = null;
  for (const s of sets) {
    if (best === null || isBetter(s, best)) best = s;
  }
  return best;
}

const byDate = (a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0);

// The working sets of an exercise in one session. Unilateral sets count as
// one set per side, unless a side is asked for.
function workingSets(session, ids, side = null) {
  return session.entries
    .filter((e) => ids.includes(e.exerciseId))
    .flatMap((e) => displaySets(e.sets.filter((s) => !s.warmup)))
    .filter((s) => !side || s.side === side);
}

export function getHistory(sessions, exerciseIds, side = null) {
  const ids = Array.isArray(exerciseIds) ? exerciseIds : [exerciseIds];
  const points = [];
  for (const s of sessions) {
    const best = topSet(workingSets(s, ids, side));
    if (best)
      points.push({
        sessionId: s.id,
        date: s.date,
        kg: best.kg,
        reps: best.reps,
      });
  }
  return points.sort(byDate);
}

export function getStats(history) {
  if (history.length === 0) return null;
  const first = history[0];
  const current = history[history.length - 1];
  let pr = first;
  for (const h of history) {
    if (isBetter(h, pr)) pr = h;
  }
  return {
    current,
    first,
    pr,
    changeKg: current.kg - first.kg,
    sessionCount: history.length,
  };
}

// Every session that beat an earlier best: Map of session id to
// [{ key, exerciseId, set, previous }]. The first time an exercise is logged
// sets the mark to beat, so it doesn't count as a record.
export function getRecords(sessions, keyOf = (id) => id) {
  const best = new Map();
  const records = new Map();
  for (const session of [...sessions].sort(byDate)) {
    const tops = new Map();
    for (const { exerciseId } of session.entries) {
      const top = topSet(workingSets(session, [exerciseId]));
      const key = keyOf(exerciseId);
      const other = tops.get(key);
      if (top && (!other || isBetter(top, other.set)))
        tops.set(key, { key, exerciseId, set: top });
    }
    const broken = [];
    for (const [key, top] of tops) {
      const previous = best.get(key);
      if (previous && !isBetter(top.set, previous)) continue;
      if (previous) broken.push({ ...top, previous });
      best.set(key, top.set);
    }
    if (broken.length > 0) records.set(session.id, broken);
  }
  return records;
}

// Epley. Past 12 reps the formula stops meaning much, so no estimate.
export function estimateMax({ kg, reps }) {
  if (!(kg > 0) || !(reps > 0) || reps > 12) return null;
  return reps === 1 ? kg : kg * (1 + reps / 30);
}

export function getBestEstimate(sessions, ids) {
  let best = null;
  for (const s of sessions) {
    for (const set of workingSets(s, ids)) {
      const kg = estimateMax(set);
      if (kg !== null && (!best || kg > best.kg)) best = { kg, set };
    }
  }
  return best;
}

// Heaviest set at each rep count, fewest reps first.
export function getRepBests(sessions, ids) {
  const best = new Map();
  for (const s of sessions) {
    for (const { kg, reps } of workingSets(s, ids)) {
      const current = best.get(reps);
      if (!current || kg > current.kg)
        best.set(reps, { kg, reps, date: s.date });
    }
  }
  return [...best.values()].sort((a, b) => a.reps - b.reps);
}

export function getSessionTotals(session) {
  let sets = 0;
  let kg = 0;
  for (const entry of session.entries) {
    for (const set of entry.sets) {
      if (set.warmup) continue;
      sets += 1;
      for (const s of displaySets([set])) kg += s.kg * s.reps;
    }
  }
  return { sets, kg };
}
