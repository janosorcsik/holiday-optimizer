import type { CalendarDay } from "../calendar/buildCalendar";
import type { IsoDate } from "../lib/date";
import {
  STRATEGIES,
  DEFAULT_STRATEGY,
  MIN_BREAK,
  type Phase,
  type StrategyKey,
} from "./strategies";
import { searchPlan } from "./search";

export interface OptimizeParams {
  days: CalendarDay[];
  budget: number;
  strategy?: StrategyKey;
  today?: IsoDate;
  maxPerMonth?: number | null;
  /** A szomszédos évek napjai; lásd `optimize`. */
  before?: CalendarDay[];
  after?: CalendarDay[];
}

export interface Break {
  start: IsoDate;
  end: IsoDate;
  length: number;
  earlier: number;
  later: number;
  pto: number;
}

export interface Stats {
  totalDaysOff: number;
  breaks: number;
  longest: number;
  remaining: number;
}

/** "tooLong": a szabi csak túl hosszú szünetbe fért; "tooShort": egy szünet sem éri el a célsávot. */
export type Misfit = "tooLong" | "tooShort";

export interface OptimizeResult {
  days: CalendarDay[];
  breaks: Break[];
  stats: Stats;
  misfit: Misfit | null;
}

/**
 * A `before` és `after` a szomszédos évek napjai: oda nem tervez, de a
 * keresés látja őket, így az évhatáron átnyúló szünet nem csonkul. A
 * statisztikába csak az év napjai számítanak.
 */
export function optimize({
  days,
  budget,
  strategy = DEFAULT_STRATEGY,
  today = "",
  maxPerMonth = null,
  before = [],
  after = [],
}: OptimizeParams): OptimizeResult {
  const all = [...before, ...days, ...after].map((d) => ({
    ...d,
    planned: false,
  }));
  const start = before.length;
  const end = start + days.length;
  const out = all.slice(start, end);
  const range = {
    from: start + days.filter((d) => d.date < today).length,
    to: end,
  };

  const booked = out.filter((d) => d.pto).length;
  const available = Math.max(0, Math.floor(budget - booked));

  const { phases } = STRATEGIES[strategy];
  const phaseOf = new Int8Array(all.length).fill(-1);
  let planned = 0;
  phases.forEach((phase, index) => {
    const budgetNow = Math.round(available * phase.share) - planned;
    if (budgetNow <= 0) return;
    const plan = searchPlan(all, range, budgetNow, phase, maxPerMonth);
    plan.forEach((take, i) => {
      if (!take) return;
      all[i]!.planned = true;
      phaseOf[i] = index;
      planned++;
    });
  });

  const breaks = buildBreaks(all, start, end);
  const stats = {
    totalDaysOff: breaks.reduce((sum, b) => sum + b.length, 0),
    breaks: breaks.length,
    longest: Math.max(0, ...breaks.map((b) => b.earlier + b.length + b.later)),
    remaining: budget - booked - planned,
  };
  return {
    days: out,
    breaks,
    stats,
    misfit: findMisfit(all, phaseOf, phases),
  };
}

const isOff = (d: CalendarDay) => d.isOff || d.pto || d.planned;
const isPto = (d: CalendarDay) => d.pto || d.planned;

/** Az összefüggő szabad blokkok [első, utolsó] indexei. */
function freeRuns(days: CalendarDay[]) {
  const runs: [number, number][] = [];
  let i = 0;
  while (i < days.length) {
    if (!isOff(days[i]!)) {
      i++;
      continue;
    }
    let j = i;
    while (j + 1 < days.length && isOff(days[j + 1]!)) j++;
    runs.push([i, j]);
    i = j + 1;
  }
  return runs;
}

/** Ennyi szabi kell egy szombaton kezdődő, `length` napos szünethez. */
function usualLeave(length: number) {
  let leave = 0;
  for (let i = 0; i < length; i++) if (i % 7 >= 2) leave++;
  return leave;
}

/**
 * Azt adja-e a terv, amit a stratégia ígér. "tooLong": a szabi már csak a
 * célsávnál hosszabb szünetekben fért el (az ünnepek miatt hosszabb szünet nem
 * számít annak). "tooShort": egy szünet sem éri el a célsávot.
 */
function findMisfit(
  days: CalendarDay[],
  phaseOf: Int8Array,
  phases: Phase[],
): Misfit | null {
  const used = phases.map(() => false);
  const reached = phases.map(() => false);
  let tooLong = false;
  for (const [i, j] of freeRuns(days)) {
    const length = j - i + 1;
    phases.forEach((phase, index) => {
      let leave = 0;
      for (let k = i; k <= j; k++) if (phaseOf[k] === index) leave++;
      if (leave === 0) return;
      used[index] = true;
      if (length >= phase.min) reached[index] = true;
      if (length > phase.max && leave > usualLeave(phase.max)) tooLong = true;
    });
  }
  if (tooLong) return "tooLong";
  return used.some((u, index) => u && !reached[index]) ? "tooShort" : null;
}

/**
 * Csak azok a szünetek, amikben a [start, end) évből van szabi. A `length` és
 * a `pto` az év napjait számolja; a szomszéd évbe átnyúló rész az `earlier`
 * és a `later`.
 */
function buildBreaks(days: CalendarDay[], start: number, end: number) {
  const breaks: Break[] = [];
  for (const [i, j] of freeRuns(days)) {
    const inYear = days.slice(Math.max(i, start), Math.min(j + 1, end));
    if (j - i + 1 >= MIN_BREAK && inYear.some(isPto)) {
      breaks.push({
        start: days[i]!.date,
        end: days[j]!.date,
        length: inYear.length,
        earlier: Math.max(0, start - i),
        later: Math.max(0, j + 1 - end),
        pto: inYear.filter(isPto).length,
      });
    }
  }
  return breaks;
}
