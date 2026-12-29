import { buildCalendar } from "../calendar/buildCalendar";
import { getWorkCalendar, type WorkCalendar } from "../data/hu/workCalendar";
import type { IsoDate } from "../lib/date";
import { DEFAULT_STRATEGY, type StrategyKey } from "../optimizer/strategies";

/** Ennél nagyobb éves keret nem adható meg. */
export const BUDGET_MAX = 45;

export interface Plan extends WorkCalendar {
  budget: number;
  pto: IsoDate[];
}

export interface PlannerState {
  year: number;
  strategy: StrategyKey;
  maxPerMonth: number | null;
  plans: Partial<Record<number, Plan>>;
}

export type DayListKey = keyof WorkCalendar;

export type Action =
  | { type: "year"; year: number }
  | { type: "strategy"; value: StrategyKey }
  | { type: "maxPerMonth"; value: number | null }
  | { type: "budget"; value: number }
  | { type: "togglePto"; date: IsoDate }
  | { type: "setPto"; pto: IsoDate[] }
  | { type: "addDay"; list: DayListKey; date: IsoDate }
  | { type: "removeDay"; list: DayListKey; date: IsoDate };

export function defaultPlan(year: number): Plan {
  return {
    budget: 20,
    pto: [],
    ...getWorkCalendar(year),
  };
}

export function initialState(year: number): PlannerState {
  return {
    year,
    strategy: DEFAULT_STRATEGY,
    maxPerMonth: null,
    plans: {},
  };
}

const sortUnique = (list: IsoDate[]) => [...new Set(list)].sort();
const without = (list: IsoDate[], date: IsoDate) =>
  list.filter((d) => d !== date);

/** A kivett szabik közül csak a tényleges munkanapra esők maradnak. */
export function withValidPto(year: number, plan: Plan): Plan {
  const pto = buildCalendar(year, plan)
    .filter((d) => d.pto)
    .map((d) => d.date);
  return pto.length === plan.pto.length ? plan : { ...plan, pto };
}

export function reducer(state: PlannerState, action: Action): PlannerState {
  const plan = state.plans[state.year] ?? defaultPlan(state.year);
  const update = (patch: Partial<Plan>) => ({
    ...state,
    plans: {
      ...state.plans,
      [state.year]: withValidPto(state.year, { ...plan, ...patch }),
    },
  });

  switch (action.type) {
    case "year":
      return { ...state, year: action.year };
    case "strategy":
      return { ...state, strategy: action.value };
    case "maxPerMonth":
      return { ...state, maxPerMonth: action.value };
    case "budget":
      return update({ budget: action.value });
    case "togglePto":
      return update({
        pto: plan.pto.includes(action.date)
          ? without(plan.pto, action.date)
          : sortUnique([...plan.pto, action.date]),
      });
    case "setPto":
      return update({ pto: sortUnique(action.pto) });
    case "addDay":
      return update({
        [action.list]: sortUnique([...plan[action.list], action.date]),
      });
    case "removeDay":
      return update({ [action.list]: without(plan[action.list], action.date) });
    default:
      return state;
  }
}
