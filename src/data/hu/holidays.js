import { addDays, pad } from "../../lib/date.js";

export function easterSunday(year) {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return `${year}-${pad(month)}-${pad(day)}`;
}

/** @returns {{ date: string, name: string }[]} */
export function getHolidays(year) {
  const easter = easterSunday(year);
  const list = [
    [`${year}-01-01`, "Újév"],
    [`${year}-03-15`, "Nemzeti ünnep"],
    [`${year}-05-01`, "A munka ünnepe"],
    [`${year}-08-20`, "Az államalapítás ünnepe"],
    [`${year}-10-23`, "Nemzeti ünnep"],
    [`${year}-11-01`, "Mindenszentek"],
    [`${year}-12-25`, "Karácsony"],
    [`${year}-12-26`, "Karácsony másnapja"],
    [easter, "Húsvétvasárnap"],
    [addDays(easter, 1), "Húsvéthétfő"],
    [addDays(easter, 49), "Pünkösdvasárnap"],
    [addDays(easter, 50), "Pünkösdhétfő"],
  ];
  if (year >= 2017) list.push([addDays(easter, -2), "Nagypéntek"]);
  if (year >= 2026) list.push([`${year}-12-24`, "Szenteste"]);
  return list
    .sort((x, y) => (x[0] < y[0] ? -1 : 1))
    .map(([date, name]) => ({ date, name }));
}
