import { getWorkCalendar } from "../data/hu/workCalendar";
import type { IsoDate } from "../lib/date";
import { isStrategyKey } from "../optimizer/strategies";
import {
  BUDGET_MAX,
  defaultPlan,
  initialState,
  withValidPto,
  type Plan,
  type PlannerState,
} from "./reducer";

/** A mentett terv: a munkarend csak akkor van benne, ha módosult. */
type SavedPlan = Pick<Plan, "budget" | "pto"> &
  Partial<Pick<Plan, "workingSaturdays" | "restDays">>;

type Saved = Omit<PlannerState, "plans"> & {
  plans: Partial<Record<number, SavedPlan>>;
};

type Loose = Partial<Record<string, unknown>>;

const isRecord = (value: unknown): value is Loose =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const KEY = "holiday-optimizer:v1";

const differs = (a: IsoDate[], b: IsoDate[]) => String(a) !== String(b);

/**
 * A munkarendet csak akkor menti, ha eltér a beépítettől, így egy később
 * megjelenő rendelet a már mentett tervekbe is bekerül.
 */
export function serialize(state: PlannerState): Saved {
  const plans: Saved["plans"] = {};
  for (const [key, plan] of Object.entries(state.plans)) {
    if (!plan) continue;
    const year = Number(key);
    const builtIn = getWorkCalendar(year);
    const edited =
      differs(plan.workingSaturdays, builtIn.workingSaturdays) ||
      differs(plan.restDays, builtIn.restDays);
    plans[year] = {
      budget: plan.budget,
      pto: plan.pto,
      ...(edited && {
        workingSaturdays: plan.workingSaturdays,
        restDays: plan.restDays,
      }),
    };
  }
  return { ...state, plans };
}

function dates(value: unknown, year: number) {
  if (!Array.isArray(value)) return null;
  const pattern = new RegExp(`^${year}-\\d{2}-\\d{2}$`, "u");
  return [
    ...new Set(
      value.filter(
        (d): d is IsoDate => typeof d === "string" && pattern.test(d),
      ),
    ),
  ].sort();
}

function restorePlan(year: number, saved: Loose) {
  const plan = defaultPlan(year);
  const { budget } = saved;
  if (
    typeof budget === "number" &&
    Number.isInteger(budget) &&
    budget >= 0 &&
    budget <= BUDGET_MAX
  )
    plan.budget = budget;
  plan.pto = dates(saved["pto"], year) ?? plan.pto;
  const workingSaturdays = dates(saved["workingSaturdays"], year);
  const restDays = dates(saved["restDays"], year);
  if (workingSaturdays && restDays) {
    plan.workingSaturdays = workingSaturdays;
    plan.restDays = restDays;
  }
  return withValidPto(year, plan);
}

/**
 * Hibás vagy hiányos mentésből is érvényes állapotot ad. Csak a választható
 * évek és az előző év terve marad meg. Az `initialYear` előtti mentett év
 * helyett az `initialYear` nyílik meg.
 */
export function deserialize(
  saved: unknown,
  initialYear: number,
  years: number[],
): PlannerState {
  const state = initialState(initialYear);
  if (!isRecord(saved)) return state;
  const { year, strategy, maxPerMonth, plans } = saved;
  if (typeof year === "number" && years.includes(year) && year >= initialYear)
    state.year = year;
  if (isStrategyKey(strategy)) state.strategy = strategy;
  if (
    typeof maxPerMonth === "number" &&
    Number.isInteger(maxPerMonth) &&
    maxPerMonth >= 1
  )
    state.maxPerMonth = maxPerMonth;
  if (!isRecord(plans)) return state;
  const keep = [Math.min(...years) - 1, ...years];
  for (const y of keep) {
    const plan = plans[y];
    if (isRecord(plan)) state.plans[y] = restorePlan(y, plan);
  }
  return state;
}

export function loadState(initialYear: number, years: number[]) {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "null");
    return deserialize(saved, initialYear, years);
  } catch {
    return initialState(initialYear);
  }
}

export function saveState(state: PlannerState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(serialize(state)));
  } catch {
    // Betelt vagy letiltott tároló: a terv a munkamenet végéig megmarad.
  }
}
