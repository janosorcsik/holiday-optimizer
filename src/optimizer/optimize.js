import {
  STRATEGIES,
  DEFAULT_STRATEGY,
  breakType,
  strategyPhases,
} from "./strategies.js";
import { searchPlan } from "./search.js";

/**
 * @param {{ days: import("../calendar/buildCalendar.js").CalendarDay[], budget: number, strategy?: string, today?: string, maxPerMonth?: number | null }} params
 */
export function optimize({
  days,
  budget,
  strategy = DEFAULT_STRATEGY,
  today,
  maxPerMonth = null,
}) {
  const out = days.map((d) => ({ ...d, planned: false }));
  const n = out.length;
  const startIdx = today ? out.findIndex((d) => d.date >= today) : 0;
  const from = startIdx < 0 ? n : startIdx;

  const booked = out.filter((d) => d.pto).length;
  const available = Math.max(0, Math.floor(budget - booked));

  const params = STRATEGIES[strategy] ?? STRATEGIES[DEFAULT_STRATEGY];
  let planned = 0;
  for (const phase of strategyPhases(params)) {
    const budgetNow = Math.round(available * phase.share) - planned;
    if (budgetNow <= 0) continue;
    const plan = searchPlan(out, from, budgetNow, phase, { maxPerMonth });
    plan.forEach((take, i) => {
      if (!take) return;
      out[i].planned = true;
      out[i].pto = true;
      planned++;
    });
  }
  out.forEach((d) => {
    if (d.planned) d.pto = false;
  });

  const breaks = buildBreaks(out);
  const stats = {
    totalDaysOff: breaks.reduce((sum, b) => sum + b.length, 0),
    breaks: breaks.length,
    gain: breaks.reduce((sum, b) => sum + b.length - b.pto, 0),
    booked,
    planned,
    remaining: budget - booked - planned,
  };
  return { days: out, breaks, stats };
}

function buildBreaks(days) {
  const n = days.length;
  const isOff = (d) => d.isOff || d.pto || d.planned;
  const breaks = [];
  let i = 0;
  while (i < n) {
    if (!isOff(days[i])) {
      i++;
      continue;
    }
    let j = i;
    while (j + 1 < n && isOff(days[j + 1])) j++;
    const slice = days.slice(i, j + 1);
    const pto = slice.filter((d) => d.pto || d.planned).length;
    if (slice.length >= 3 && pto > 0) {
      breaks.push({
        start: days[i].date,
        end: days[j].date,
        length: slice.length,
        pto,
        planned: slice.filter((d) => d.planned).length,
        labels: [...new Set(slice.map((d) => d.label).filter(Boolean))],
        type: breakType(slice.length),
      });
    }
    i = j + 1;
  }
  return breaks;
}
