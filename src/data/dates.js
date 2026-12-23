export function parseISO(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function toISO(date) {
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${mm}-${dd}`;
}

export function addDays(date, days) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

// Monday of the week the date falls in
export function startOfWeek(date) {
  return addDays(date, -((date.getDay() + 6) % 7));
}

const format = (options) => (iso) =>
  parseISO(iso).toLocaleDateString(undefined, options);

export const formatShort = format({ day: "numeric", month: "short" });
export const formatLong = format({ day: "numeric", month: "long" });
export const formatFull = format({
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});
export const formatMonth = format({ month: "long", year: "numeric" });
export const formatMonthShort = format({ month: "short" });
