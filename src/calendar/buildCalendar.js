import { daysOfYear, weekday } from "../lib/date.js";
import { getHolidays } from "../data/hu/holidays.js";

/**
 * @typedef {"workday"|"weekend"|"holiday"|"restDay"|"workingSaturday"} DayKind
 * @typedef {{ date: string, kind: DayKind, label?: string, isOff: boolean, pto: boolean, planned: boolean }} CalendarDay
 */

/**
 * @param {number} year
 * @param {{ workingSaturdays: string[], restDays: string[], pto: string[] }} input
 * @returns {CalendarDay[]}
 */
export function buildCalendar(year, { workingSaturdays, restDays, pto }) {
  const holidays = new Map(getHolidays(year).map((h) => [h.date, h.name]));
  const rest = new Set(restDays);
  const working = new Set(workingSaturdays);
  const booked = new Set(pto);

  return daysOfYear(year).map((date) => {
    const wd = weekday(date);
    /** @type {DayKind} */
    let kind = wd === 0 || wd === 6 ? "weekend" : "workday";
    let label;
    if (holidays.has(date)) {
      kind = "holiday";
      label = holidays.get(date);
    } else if (rest.has(date)) {
      kind = "restDay";
      label = "Áthelyezett pihenőnap";
    } else if (wd === 6 && working.has(date)) {
      kind = "workingSaturday";
      label = "Ledolgozós szombat";
    }
    const isOff =
      kind === "holiday" || kind === "restDay" || kind === "weekend";
    return {
      date,
      kind,
      label,
      isOff,
      pto: !isOff && booked.has(date),
      planned: false,
    };
  });
}
