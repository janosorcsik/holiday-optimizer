import { addDays, pad, weekday } from "../lib/date.js";

function shiftMonth(date, delta) {
  const [year, month, day] = date.split("-").map(Number);
  const target = month + delta;
  if (target < 1 || target > 12) return date;
  const length = new Date(Date.UTC(year, target, 0)).getUTCDate();
  return `${year}-${pad(target)}-${pad(Math.min(day, length))}`;
}

/**
 * Melyik napra lép a fókusz a naptárban egy billentyűre. Az éven belül marad;
 * ha a billentyű nem navigál, null.
 * @param {string} date
 * @param {string} key
 * @returns {string | null}
 */
export function navigate(date, key) {
  const year = date.slice(0, 4);
  const within = (target) => (target.slice(0, 4) === year ? target : date);
  const clamp = (target) =>
    target < `${year}-01-01`
      ? `${year}-01-01`
      : target > `${year}-12-31`
        ? `${year}-12-31`
        : target;
  const sinceMonday = (weekday(date) + 6) % 7;
  switch (key) {
    case "ArrowLeft":
      return within(addDays(date, -1));
    case "ArrowRight":
      return within(addDays(date, 1));
    case "ArrowUp":
      return within(addDays(date, -7));
    case "ArrowDown":
      return within(addDays(date, 7));
    case "Home":
      return clamp(addDays(date, -sinceMonday));
    case "End":
      return clamp(addDays(date, 6 - sinceMonday));
    case "PageUp":
      return shiftMonth(date, -1);
    case "PageDown":
      return shiftMonth(date, 1);
    default:
      return null;
  }
}
