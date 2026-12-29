import { describe, expect, it } from "vitest";
import {
  initialState,
  reducer,
  type Action,
  type PlannerState,
} from "./reducer";
import { deserialize, serialize } from "./storage";

const YEARS = [2026, 2027];
const roundTrip = (state: PlannerState) =>
  deserialize(JSON.parse(JSON.stringify(serialize(state))), 2026, YEARS);

describe("mentés", () => {
  it("oda-vissza ugyanazt az állapotot adja", () => {
    const actions: Action[] = [
      { type: "budget", value: 25 },
      { type: "togglePto", date: "2026-02-02" },
      { type: "addDay", list: "workingSaturdays", date: "2026-03-14" },
      { type: "strategy", value: "extended" },
      { type: "maxPerMonth", value: 5 },
      { type: "year", year: 2027 },
      { type: "togglePto", date: "2027-06-01" },
    ];
    const state = actions.reduce(reducer, initialState(2026));
    expect(roundTrip(state)).toEqual(state);
  });

  it("a nem módosított munkarendet nem menti, betöltéskor a beépítettet kapja", () => {
    const state = reducer(initialState(2026), { type: "budget", value: 30 });
    const saved = serialize(state);
    expect(saved.plans[2026]).toEqual({ budget: 30, pto: [] });
    expect(roundTrip(state).plans[2026]!.workingSaturdays).toEqual([
      "2026-01-10",
      "2026-08-08",
    ]);
  });

  it("hiányzó vagy hibás mentésből alapállapot lesz", () => {
    for (const saved of [null, "x", 3, [], { plans: "nope" }]) {
      expect(deserialize(saved, 2026, YEARS)).toEqual(initialState(2026));
    }
  });

  it("a hibás mezőket egyenként dobja el", () => {
    const state = deserialize(
      {
        year: 1999,
        strategy: "toString",
        maxPerMonth: 0,
        plans: {
          2026: {
            budget: -3,
            pto: ["2026-02-02", "2026-02-02", "2027-02-02", "2026-02-07", 5],
            workingSaturdays: "2026-03-14",
          },
        },
      },
      2026,
      YEARS,
    );
    expect(state.year).toBe(2026);
    expect(state.strategy).toBe("balanced");
    expect(state.maxPerMonth).toBeNull();
    expect(state.plans[2026]).toEqual({
      budget: 20,
      pto: ["2026-02-02"],
      workingSaturdays: ["2026-01-10", "2026-08-08"],
      restDays: ["2026-01-02", "2026-08-21"],
    });
  });

  it("a kezdőévnél korábbi mentett év helyett a kezdőév nyílik meg", () => {
    const state = deserialize({ year: 2026 }, 2027, YEARS);
    expect(state.year).toBe(2027);
  });

  it("csak az előző és a választható évek terve marad meg", () => {
    const plan = { budget: 10, pto: [] };
    const state = deserialize(
      { year: 2027, plans: { 2024: plan, 2025: plan, 2027: plan, 2029: plan } },
      2026,
      YEARS,
    );
    expect(state.year).toBe(2027);
    expect(Object.keys(state.plans)).toEqual(["2025", "2027"]);
  });
});
