import { useEffect, useMemo, useReducer } from "react";
import { defaultPlan, reducer, type PlannerState } from "./reducer";
import { loadState, saveState } from "./storage";

function usePlan(plans: PlannerState["plans"], year: number) {
  const stored = plans[year];
  return useMemo(() => stored ?? defaultPlan(year), [stored, year]);
}

/** @param years a választható évek */
export function usePlanner(initialYear: number, years: number[]) {
  const [state, dispatch] = useReducer(reducer, null, () =>
    loadState(initialYear, years),
  );

  useEffect(() => {
    saveState(state);
  }, [state]);

  const plan = usePlan(state.plans, state.year);
  const previous = usePlan(state.plans, state.year - 1);
  const next = usePlan(state.plans, state.year + 1);

  return { ...state, plan, previous, next, dispatch };
}
