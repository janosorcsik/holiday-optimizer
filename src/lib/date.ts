/** ÉÉÉÉ-HH-NN formájú dátum, UTC éjfélként értelmezve. */
export type IsoDate = string;

export const pad = (n: number) => String(n).padStart(2, "0");

export const toIso = (d: Date): IsoDate => d.toISOString().slice(0, 10);
export const parseIso = (iso: IsoDate) => new Date(`${iso}T00:00:00Z`);

export function addDays(iso: IsoDate, n: number): IsoDate {
  const d = parseIso(iso);
  d.setUTCDate(d.getUTCDate() + n);
  return toIso(d);
}

/** 0 = vasárnap … 6 = szombat */
export const weekday = (iso: IsoDate) => parseIso(iso).getUTCDay();

export function todayIso(): IsoDate {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function daysOfYear(year: number) {
  const out: IsoDate[] = [];
  for (let d = `${year}-01-01`; d <= `${year}-12-31`; d = addDays(d, 1))
    out.push(d);
  return out;
}

export function formatShort(iso: IsoDate) {
  return parseIso(iso).toLocaleDateString("hu-HU", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export const MONTHS = [
  "január",
  "február",
  "március",
  "április",
  "május",
  "június",
  "július",
  "augusztus",
  "szeptember",
  "október",
  "november",
  "december",
];

export const WEEKDAYS = ["H", "K", "Sze", "Cs", "P", "Szo", "V"];
