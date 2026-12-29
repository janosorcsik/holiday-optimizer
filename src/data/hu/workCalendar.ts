import type { IsoDate } from "../../lib/date";

export interface WorkCalendar {
  workingSaturdays: IsoDate[];
  restDays: IsoDate[];
}

/**
 * Az évenkénti munkarend-rendelet szerinti ledolgozós szombatok és áthelyezett
 * pihenőnapok. Nincs rá API, kézzel kell bővíteni, amikor a rendelet megjelenik.
 */
const workCalendar: Partial<Record<number, WorkCalendar>> = {
  2026: {
    workingSaturdays: ["2026-01-10", "2026-08-08"],
    restDays: ["2026-01-02", "2026-08-21"],
  },
};

/** Van-e az évre beépített rendelet szerinti munkarend. */
export const hasWorkCalendar = (year: number) =>
  Object.hasOwn(workCalendar, year);

export const getWorkCalendar = (year: number): WorkCalendar =>
  workCalendar[year] ?? { workingSaturdays: [], restDays: [] };
