import { load, save } from "../storage";

const KEY = "prchive-log-draft";

export function loadDraft(day, today) {
  const all = load(KEY, {});
  const draft = all[day];
  return draft && draft.date === today ? draft.sets : null;
}

export function saveDraft(day, today, sets) {
  const all = load(KEY, {});
  const fresh = Object.fromEntries(
    Object.entries(all).filter(([, d]) => d.date === today),
  );
  save(KEY, { ...fresh, [day]: { date: today, sets } });
}

export function clearDraft(day) {
  const all = load(KEY, {});
  delete all[day];
  save(KEY, all);
}
