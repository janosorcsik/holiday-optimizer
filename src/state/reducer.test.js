import { describe, expect, it } from "vitest";
import { defaultPlan, reducer } from "./reducer.js";

const init = { year: 2026, plans: {} };
const run = (...actions) => actions.reduce(reducer, init).plans[2026];

describe("reducer", () => {
  it("alapértelmezett terv a munkarenddel indul", () => {
    const p = defaultPlan(2026);
    expect(p.budget).toBe(20);
    expect(p.workingSaturdays).toEqual(["2026-01-10", "2026-08-08"]);
    expect(p.pto).toEqual([]);
  });

  it("kattintás ki-be kapcsolja a kivett szabit", () => {
    const click = { type: "togglePto", date: "2026-02-02" };
    expect(run(click).pto).toEqual(["2026-02-02"]);
    expect(run(click, click).pto).toEqual([]);
  });

  it("jelölések törlése mindent kiürít", () => {
    const p = run(
      { type: "togglePto", date: "2026-02-02" },
      { type: "togglePto", date: "2026-02-03" },
      { type: "clearPto" },
    );
    expect(p.pto).toEqual([]);
  });

  it("ledolgozós szombat hozzáadása rendezett és egyedi", () => {
    const p = run(
      { type: "addWorkingSaturday", date: "2026-01-10" },
      { type: "addWorkingSaturday", date: "2026-01-03" },
    );
    expect(p.workingSaturdays).toEqual([
      "2026-01-03",
      "2026-01-10",
      "2026-08-08",
    ]);
    expect(
      reducer(
        { year: 2026, plans: { 2026: p } },
        { type: "removeWorkingSaturday", date: "2026-01-03" },
      ).plans[2026].workingSaturdays,
    ).toEqual(["2026-01-10", "2026-08-08"]);
  });

  it("évváltás nem nyúl a tervekhez", () => {
    const state = reducer(reducer(init, { type: "budget", value: 25 }), {
      type: "year",
      year: 2027,
    });
    expect(state.year).toBe(2027);
    expect(state.plans[2026].budget).toBe(25);
    expect(state.plans[2027]).toBeUndefined();
  });

  it("egy nap nem lehet egyszerre ledolgozós szombat és pihenőnap", () => {
    const sat = "2026-03-14";
    const a = run(
      { type: "addWorkingSaturday", date: sat },
      { type: "addRestDay", date: sat },
    );
    expect(a.restDays).toContain(sat);
    expect(a.workingSaturdays).not.toContain(sat);
    const b = run(
      { type: "addRestDay", date: sat },
      { type: "addWorkingSaturday", date: sat },
    );
    expect(b.workingSaturdays).toContain(sat);
    expect(b.restDays).not.toContain(sat);
  });

  it("a stratégia és a havi korlát minden évre közös", () => {
    const state = [
      { type: "strategy", value: "weekLong" },
      { type: "maxPerMonth", value: 4 },
      { type: "year", year: 2027 },
    ].reduce(reducer, init);
    expect(state.strategy).toBe("weekLong");
    expect(state.maxPerMonth).toBe(4);
    expect(state.plans).toEqual({});
  });

  it("pihenőnappá tett napról lekerül a kivett szabi", () => {
    const p = run(
      { type: "togglePto", date: "2026-03-13" },
      { type: "addRestDay", date: "2026-03-13" },
      { type: "removeRestDay", date: "2026-03-13" },
    );
    expect(p.pto).toEqual([]);
  });

  it("törölt ledolgozós szombatról lekerül a kivett szabi", () => {
    const p = run(
      { type: "togglePto", date: "2026-01-10" },
      { type: "removeWorkingSaturday", date: "2026-01-10" },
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
