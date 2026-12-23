import { KEYS, load, save } from "../storage.js";
import { parseISO } from "./dates.js";

const MS_IN_DAY = 86400000;
export const REMINDER_OPTIONS = [7, 3, 1];

export function normalizeSubscription(value) {
  return {
    renewalDate:
      typeof value?.renewalDate === "string" ? value.renewalDate : "",
    remindDaysBefore: Array.isArray(value?.remindDaysBefore)
      ? value.remindDaysBefore.filter((d) => REMINDER_OPTIONS.includes(d))
      : REMINDER_OPTIONS,
  };
}

export function loadSubscription() {
  return normalizeSubscription(load(KEYS.subscription, null));
}

export function saveSubscription(subscription) {
  return save(KEYS.subscription, subscription);
}

export function daysUntil(iso) {
  if (!iso) return null;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((parseISO(iso) - today) / MS_IN_DAY);
}

export function formatRenewal(iso) {
  return parseISO(iso).toLocaleDateString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function getReminder({ renewalDate, remindDaysBefore }) {
  const daysLeft = daysUntil(renewalDate);
  if (daysLeft === null || remindDaysBefore.length === 0) return null;
  if (daysLeft < 0 || daysLeft > Math.max(...remindDaysBefore)) return null;

  return { daysLeft };
}
