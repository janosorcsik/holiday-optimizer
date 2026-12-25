import { getWorkCalendar } from "../data/hu/workCalendar.js";
import { STRATEGIES } from "../optimizer/strategies.js";
import { defaultPlan, initialState, withValidPto } from "./reducer.js";

const KEY = "holiday-optimizer:v1";

const sameList = (a, b) =>
  a.length === b.length && a.every((x, i) => x === b[i]);

/**
 * A munkarendet csak akkor menti, ha eltér a beépítettől, így egy később
 * megjelenő rendelet a már mentett tervekbe is bekerül.
 */
export function serialize(state) {
  const plans = {};
  for (const [year, plan] of Object.entries(state.plans)) {
    const builtIn = getWorkCalendar(Number(year));
    const edited =
      !sameList(plan.workingSaturdays, builtIn.workingSaturdays) ||
      !sameList(plan.restDays, builtIn.restDays);
    plans[year] = {
      budget: plan.budget,
      pto: plan.pto,
      ...(edited && {
        workingSaturdays: plan.workingSaturdays,
        restDays: plan.restDays,
      }),
    };
  }
  return {
    year: state.year,
    strategy: state.strategy,
    maxPerMonth: state.maxPerMonth,
    plans,
  };
}

function dates(value, year) {
  if (!Array.isArray(value)) return null;
  const pattern = new RegExp(`^${year}-\\d{2}-\\d{2}$`);
  return [
    ...new Set(value.filter((d) => typeof d === "string" && pattern.test(d))),
  ].sort();
}

function restorePlan(year, saved) {
  const plan = defaultPlan(year);
  if (typeof saved !== "object" || saved === null) return plan;
  if (Number.isFinite(saved.budget) && saved.budget >= 0)
    plan.budget = Math.floor(saved.budget);
  plan.pto = dates(saved.pto, year) ?? plan.pto;
  const workingSaturdays = dates(saved.workingSaturdays, year);
  const restDays = dates(saved.restDays, year);
  if (workingSaturdays && restDays) {
    plan.workingSaturdays = workingSaturdays;
    plan.restDays = restDays.filter((d) => !workingSaturdays.includes(d));
  }
  return withValidPto(year, plan);
}

/**
 * Hibás vagy hiányos mentésből is érvényes állapotot ad. Csak a választható
 * évek és az előző év terve marad meg. Az `initialYear` előtti mentett év
 * helyett az `initialYear` nyílik meg.
 * @param {unknown} saved
 * @param {number} initialYear
 * @param {number[]} years
 */
export function deserialize(saved, initialYear, years) {
  const state = initialState(initialYear);
  if (typeof saved !== "object" || saved === null) return state;
  const data = /** @type {Record<string, any>} */ (saved);
  if (years.includes(data.year) && data.year >= initialYear)
    state.year = data.year;
  if (Object.hasOwn(STRATEGIES, data.strategy)) state.strategy = data.strategy;
  if (Number.isInteger(data.maxPerMonth) && data.maxPerMonth >= 1)
    state.maxPerMonth = data.maxPerMonth;
  const keep = [Math.min(...years) - 1, ...years];
  for (const year of keep) {
    if (data.plans?.[year])
      state.plans[year] = restorePlan(year, data.plans[year]);
  }
  return state;
}

export function loadState(initialYear, years) {
  try {
    const raw = globalThis.localStorage?.getItem(KEY);
    return deserialize(raw ? JSON.parse(raw) : null, initialYear, years);
  } catch {
    return initialState(initialYear);
  }
}

export function saveState(state) {
  try {
    globalThis.localStorage?.setItem(KEY, JSON.stringify(serialize(state)));
  } catch {
    // Betelt vagy letiltott tároló: a terv a munkamenet végéig megmarad.
  }
}
