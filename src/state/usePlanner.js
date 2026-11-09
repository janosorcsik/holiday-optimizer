import { useMemo, useReducer } from "react";
import { getWorkCalendar } from "../data/hu/workCalendar.js";
import { DEFAULT_STRATEGY } from "../optimizer/strategies.js";

export function defaultPlan(year) {
  return {
    budget: 20,
    strategy: DEFAULT_STRATEGY,
    maxPerMonth: null,
    pto: [],
    ...getWorkCalendar(year),
  };
}

const sortUnique = (list) => [...new Set(list)].sort();
const without = (list, date) => list.filter((d) => d !== date);

export function reducer(state, action) {
  const plan = state.plans[state.year] ?? defaultPlan(state.year);
  const update = (patch) => ({
    ...state,
    plans: { ...state.plans, [state.year]: { ...plan, ...patch } },
  });

  switch (action.type) {
    case "year":
      return { ...state, year: action.year };
    case "budget":
      return update({ budget: action.value });
    case "strategy":
      return update({ strategy: action.value });
    case "maxPerMonth":
      return update({ maxPerMonth: action.value });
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

export function usePlanner(initialYear) {
  const [state, dispatch] = useReducer(reducer, initialYear, (year) => ({
    year,
    plans: {},
  }));

  const plan = useMemo(
    () => state.plans[state.year] ?? defaultPlan(state.year),
    [state.year, state.plans],
  );

  return { year: state.year, plan, dispatch };
}
