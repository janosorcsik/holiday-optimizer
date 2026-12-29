import { daysOfYear, weekday, type IsoDate } from "../lib/date";
import { getHolidays } from "../data/hu/holidays";

export type DayKind =
  | "workday"
  | "weekend"
  | "holiday"
  | "restDay"
  | "workingSaturday";

export interface CalendarDay {
  date: IsoDate;
  kind: DayKind;
  label?: string;
  isOff: boolean;
  pto: boolean;
  planned: boolean;
}

export interface CalendarInput {
  workingSaturdays: IsoDate[];
  restDays: IsoDate[];
  pto: IsoDate[];
}

export function buildCalendar(
  year: number,
  { workingSaturdays, restDays, pto }: CalendarInput,
): CalendarDay[] {
  const holidays = getHolidays(year);
  const rest = new Set(restDays);
  const working = new Set(workingSaturdays);
  const booked = new Set(pto);

  return daysOfYear(year).map((date) => {
    const wd = weekday(date);
    let kind: DayKind = wd === 0 || wd === 6 ? "weekend" : "workday";
    let label: string | undefined;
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
