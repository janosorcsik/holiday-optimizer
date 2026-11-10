import {
  STRATEGIES,
  DEFAULT_STRATEGY,
  MIN_BREAK,
  breakType,
  strategyPhases,
} from "./strategies.js";
import { searchPlan } from "./search.js";

/**
 * A `before` és `after` a szomszédos évek napjai: oda nem tervez, de a
 * keresés látja őket, így az évhatáron átnyúló szünet nem csonkul. A
 * statisztikába csak az év napjai számítanak.
 * @typedef {import("../calendar/buildCalendar.js").CalendarDay} CalendarDay
 * @param {{ days: CalendarDay[], budget: number, strategy?: string, today?: string, maxPerMonth?: number | null, before?: CalendarDay[], after?: CalendarDay[] }} params
 */
export function optimize({
  days,
  budget,
  strategy = DEFAULT_STRATEGY,
  today,
  maxPerMonth = null,
  before = [],
  after = [],
}) {
  const all = [...before, ...days, ...after].map((d) => ({
    ...d,
    planned: false,
  }));
  const start = before.length;
  const end = start + days.length;
  const out = all.slice(start, end);
  const todayIdx = today
    ? all.findIndex((d, i) => i >= start && d.date >= today)
    : start;
  const range = { from: todayIdx < 0 ? end : Math.min(todayIdx, end), to: end };

  const booked = out.filter((d) => d.pto).length;
  const available = Math.max(0, Math.floor(budget - booked));

  const phases = strategyPhases(
    STRATEGIES[strategy] ?? STRATEGIES[DEFAULT_STRATEGY],
  );
  const phaseOf = new Int8Array(all.length).fill(-1);
  let planned = 0;
  phases.forEach((phase, index) => {
    const budgetNow = Math.round(available * phase.share) - planned;
    if (budgetNow <= 0) return;
    const plan = searchPlan(all, range, budgetNow, phase, { maxPerMonth });
    plan.forEach((take, i) => {
      if (!take) return;
      all[i].planned = true;
      all[i].pto = true;
      phaseOf[i] = index;
      planned++;
    });
  });
  all.forEach((d) => {
    if (d.planned) d.pto = false;
  });

  const breaks = buildBreaks(all, start, end);
  const stats = {
    totalDaysOff: breaks.reduce((sum, b) => sum + b.length, 0),
    breaks: breaks.length,
    gain: breaks.reduce((sum, b) => sum + b.length - b.pto, 0),
    booked,
    planned,
    remaining: budget - booked - planned,
  };
  return {
    days: out,
    breaks,
    stats,
    misfit: findMisfit(all, phaseOf, phases),
  };
}

const isOff = (d) => d.isOff || d.pto || d.planned;
const isPto = (d) => d.pto || d.planned;

/** Az összefüggő szabad blokkok [első, utolsó] indexei. */
function freeRuns(days) {
  const runs = [];
  let i = 0;
  while (i < days.length) {
    if (!isOff(days[i])) {
      i++;
      continue;
    }
    let j = i;
    while (j + 1 < days.length && isOff(days[j + 1])) j++;
    runs.push([i, j]);
    i = j + 1;
  }
  return runs;
}

/** Ennyi szabi kell egy szombaton kezdődő, `length` napos szünethez. */
function usualLeave(length) {
  let leave = 0;
  for (let i = 0; i < length; i++) if (i % 7 >= 2) leave++;
  return leave;
}

/**
 * Azt adja-e a terv, amit a stratégia ígér. "tooLong": a szabi már csak a
 * célsávnál hosszabb szünetekben fért el (az ünnepek miatt hosszabb szünet nem
 * számít annak). "tooShort": egy szünet sem éri el a célsávot.
 * @returns {"tooLong" | "tooShort" | null}
 */
function findMisfit(days, phaseOf, phases) {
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
function buildBreaks(days, start, end) {
  const breaks = [];
  for (const [i, j] of freeRuns(days)) {
    const slice = days.slice(i, j + 1);
    const inYear = days.slice(Math.max(i, start), Math.min(j + 1, end));
    if (slice.length >= MIN_BREAK && inYear.some(isPto)) {
      breaks.push({
        start: days[i].date,
        end: days[j].date,
        length: inYear.length,
        earlier: Math.max(0, start - i),
        later: Math.max(0, j + 1 - end),
        pto: inYear.filter(isPto).length,
        planned: inYear.filter((d) => d.planned).length,
        labels: [...new Set(slice.map((d) => d.label).filter(Boolean))],
        type: breakType(slice.length),
      });
    }
  }
  return breaks;
}
