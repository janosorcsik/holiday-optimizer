import { describe, expect, it } from "vitest";
import { defaultPlan, initialState, reducer, type Action } from "./reducer";

const init = initialState(2026);
const run = (...actions: Action[]) =>
  actions.reduce(reducer, init).plans[2026]!;

describe("reducer", () => {
  it("alapértelmezett terv a munkarenddel indul", () => {
    const p = defaultPlan(2026);
    expect(p.budget).toBe(20);
    expect(p.workingSaturdays).toEqual(["2026-01-10", "2026-08-08"]);
    expect(p.pto).toEqual([]);
  });

  it("kattintás ki-be kapcsolja a kivett szabit", () => {
    const click: Action = { type: "togglePto", date: "2026-02-02" };
    expect(run(click).pto).toEqual(["2026-02-02"]);
    expect(run(click, click).pto).toEqual([]);
  });

  it("jelölések törlése mindent kiürít", () => {
    const p = run(
      { type: "togglePto", date: "2026-02-02" },
      { type: "togglePto", date: "2026-02-03" },
      { type: "setPto", pto: [] },
    );
    expect(p.pto).toEqual([]);
  });

  it("ledolgozós szombat hozzáadása rendezett és egyedi", () => {
    const p = run(
      { type: "addDay", list: "workingSaturdays", date: "2026-01-10" },
      { type: "addDay", list: "workingSaturdays", date: "2026-01-03" },
    );
    expect(p.workingSaturdays).toEqual([
      "2026-01-03",
      "2026-01-10",
      "2026-08-08",
    ]);
    expect(
      reducer(
        { ...init, plans: { 2026: p } },
        { type: "removeDay", list: "workingSaturdays", date: "2026-01-03" },
      ).plans[2026]!.workingSaturdays,
    ).toEqual(["2026-01-10", "2026-08-08"]);
  });

  it("évváltás nem nyúl a tervekhez", () => {
    const state = reducer(reducer(init, { type: "budget", value: 25 }), {
      type: "year",
      year: 2027,
    });
    expect(state.year).toBe(2027);
    expect(state.plans[2026]!.budget).toBe(25);
    expect(state.plans[2027]).toBeUndefined();
  });

  it("a stratégia és a havi korlát minden évre közös", () => {
    const actions: Action[] = [
      { type: "strategy", value: "weekLong" },
      { type: "maxPerMonth", value: 4 },
      { type: "year", year: 2027 },
    ];
    const state = actions.reduce(reducer, init);
    expect(state.strategy).toBe("weekLong");
    expect(state.maxPerMonth).toBe(4);
    expect(state.plans).toEqual({});
  });

  it("pihenőnappá tett napról lekerül a kivett szabi", () => {
    const p = run(
      { type: "togglePto", date: "2026-03-13" },
      { type: "addDay", list: "restDays", date: "2026-03-13" },
      { type: "removeDay", list: "restDays", date: "2026-03-13" },
    );
    expect(p.pto).toEqual([]);
  });

  it("törölt ledolgozós szombatról lekerül a kivett szabi", () => {
    const p = run(
      { type: "togglePto", date: "2026-01-10" },
      { type: "removeDay", list: "workingSaturdays", date: "2026-01-10" },
    );
    expect(p.pto).toEqual([]);
  });

  it("visszaállításkor csak munkanapra kerül jelölés", () => {
    const p = run({
      type: "setPto",
      pto: ["2026-02-03", "2026-02-02", "2026-02-07", "2026-01-01"],
    });
    expect(p.pto).toEqual(["2026-02-02", "2026-02-03"]);
  });
});
