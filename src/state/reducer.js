import { buildCalendar } from "../calendar/buildCalendar.js";
import { getWorkCalendar } from "../data/hu/workCalendar.js";
import { DEFAULT_STRATEGY } from "../optimizer/strategies.js";

export function defaultPlan(year) {
  return {
    budget: 20,
    pto: [],
    ...getWorkCalendar(year),
  };
}

export function initialState(year) {
  return {
    year,
    strategy: DEFAULT_STRATEGY,
    maxPerMonth: null,
    plans: {},
  };
}

const sortUnique = (list) => [...new Set(list)].sort();
const without = (list, date) => list.filter((d) => d !== date);

/** A kivett szabik közül csak a tényleges munkanapra esők maradnak. */
export function withValidPto(year, plan) {
  const pto = buildCalendar(year, plan)
    .filter((d) => d.pto)
    .map((d) => d.date);
  return pto.length === plan.pto.length ? plan : { ...plan, pto };
}

export function reducer(state, action) {
  const plan = state.plans[state.year] ?? defaultPlan(state.year);
  const update = (patch) => ({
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
    case "clearPto":
      return update({ pto: [] });
    case "addWorkingSaturday":
      return update({
        workingSaturdays: sortUnique([...plan.workingSaturdays, action.date]),
        restDays: without(plan.restDays, action.date),
      });
    case "removeWorkingSaturday":
      return update({
        workingSaturdays: without(plan.workingSaturdays, action.date),
      });
    case "addRestDay":
      return update({
        restDays: sortUnique([...plan.restDays, action.date]),
        workingSaturdays: without(plan.workingSaturdays, action.date),
      });
    case "removeRestDay":
      return update({ restDays: without(plan.restDays, action.date) });
    default:
      return state;
  }
}
