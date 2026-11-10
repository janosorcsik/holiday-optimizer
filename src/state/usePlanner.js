import { useEffect, useMemo, useReducer } from "react";
import { defaultPlan, reducer } from "./reducer.js";
import { loadState, saveState } from "./storage.js";

function usePlan(plans, year) {
  const stored = plans[year];
  return useMemo(() => stored ?? defaultPlan(year), [stored, year]);
}

/**
 * @param {number} initialYear
 * @param {number[]} years a választható évek
 */
export function usePlanner(initialYear, years) {
  const [state, dispatch] = useReducer(reducer, null, () =>
    loadState(initialYear, years),
  );

  useEffect(() => {
    saveState(state);
  }, [state]);

  const plan = usePlan(state.plans, state.year);
  const previous = usePlan(state.plans, state.year - 1);
  const next = usePlan(state.plans, state.year + 1);

  return {
    year: state.year,
    strategy: state.strategy,
    maxPerMonth: state.maxPerMonth,
    plan,
    previous,
    next,
    dispatch,
  };
}
