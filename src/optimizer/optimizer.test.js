import { describe, expect, it } from "vitest";
import { buildCalendar } from "../calendar/buildCalendar.js";
import { getWorkCalendar } from "../data/hu/workCalendar.js";
import { optimize } from "./optimize.js";

const plan = (year, pto = [], extra = {}) =>
  buildCalendar(year, { ...getWorkCalendar(year), pto, ...extra });

describe("buildCalendar", () => {
  it("ledolgozós szombat munkanap, nem szabad nap", () => {
    const d = plan(2026).find((x) => x.date === "2026-01-10");
    expect(d.kind).toBe("workingSaturday");
    expect(d.isOff).toBe(false);
  });
  it("áthelyezett pihenőnap szabad", () => {
    expect(plan(2026).find((x) => x.date === "2026-01-02").isOff).toBe(true);
  });
  it("szenteste 2026-ban ünnep", () => {
    expect(plan(2026).find((x) => x.date === "2026-12-24").kind).toBe(
      "holiday",
    );
  });
  it("pihenőnap erősebb a ledolgozós szombatnál", () => {
    const days = plan(2026, [], {
      workingSaturdays: ["2026-03-07"],
      restDays: ["2026-03-07"],
    });
    const d = days.find((x) => x.date === "2026-03-07");
    expect(d.kind).toBe("restDay");
    expect(d.isOff).toBe(true);
  });
  it("szabad napra jelölt szabi nem számít", () => {
    const days = plan(2026, ["2026-01-01", "2026-01-03"]);
    expect(days.find((x) => x.date === "2026-01-01").pto).toBe(false);
    expect(days.find((x) => x.date === "2026-01-03").pto).toBe(false);
  });
});

describe("optimize", () => {
  const spent = (r) => r.days.filter((d) => d.planned).length;

  it("nem lépi túl a keretet", () => {
    for (const strategy of [
      "balanced",
      "longWeekends",
      "weekLong",
      "extended",
    ]) {
      const r = optimize({ days: plan(2026), budget: 20, strategy });
      expect(spent(r)).toBeLessThanOrEqual(20);
      expect(r.stats.remaining).toBeGreaterThanOrEqual(0);
    }
  });

  it("a teljes keretet felhasználja", () => {
    const r = optimize({ days: plan(2026), budget: 20 });
    expect(spent(r)).toBe(20);
  });

  it("a kivett szabi levonódik a keretből", () => {
    const r = optimize({
      days: plan(2026, ["2026-02-02", "2026-02-03"]),
      budget: 10,
    });
    expect(spent(r)).toBe(8);
    expect(r.stats.booked).toBe(2);
    expect(r.stats.remaining).toBe(0);
  });

  it("a mától indulás előtti napokat nem tervezi", () => {
    const r = optimize({ days: plan(2026), budget: 20, today: "2026-07-01" });
    expect(
      r.days.filter((d) => d.planned).every((d) => d.date >= "2026-07-01"),
    ).toBe(true);
  });

  it("év vége utáni mai dátumnál nincs tervezett nap", () => {
    const r = optimize({ days: plan(2026), budget: 20, today: "2027-01-01" });
    expect(spent(r)).toBe(0);
    expect(r.stats.remaining).toBe(20);
  });

  it("az egyhetes mód két szünet közt legalább egy hetet kihagy", () => {
    const r = optimize({ days: plan(2027), budget: 28, strategy: "weekLong" });
    const gap = (a, b) =>
      (Date.parse(b.start) - Date.parse(a.end)) / 86_400_000 - 1;
    for (let i = 1; i < r.breaks.length; i++) {
      const prev = r.breaks[i - 1];
      if (prev.length >= 7) {
        expect(gap(prev, r.breaks[i])).toBeGreaterThanOrEqual(5);
      }
    }
  });

  it("kivett szabi ledolgozós szombaton 1 napot visz el", () => {
    const r = optimize({ days: plan(2026, ["2026-01-10"]), budget: 1 });
    expect(r.stats.booked).toBe(1);
    expect(r.stats.remaining).toBe(0);
    expect(spent(r)).toBe(0);
  });

  it("kivett péntek + hétvége szünetként jelenik meg", () => {
    const r = optimize({ days: plan(2026, ["2026-02-06"]), budget: 1 });
    expect(r.breaks).toEqual([
      expect.objectContaining({
        start: "2026-02-06",
        end: "2026-02-08",
        length: 3,
      }),
    ]);
  });

  it("az egyhetes mód 7–9 napos szünetet épít kis keretből is", () => {
    const r = optimize({ days: plan(2026), budget: 4, strategy: "weekLong" });
    expect(r.breaks.some((b) => b.length >= 7)).toBe(true);
  });

  it("a hosszú hétvégék mód csupa 3 napos szünetet ad", () => {
    const r = optimize({
      days: plan(2026),
      budget: 10,
      strategy: "longWeekends",
    });
    expect(r.breaks.every((b) => b.length >= 3 && b.length <= 4)).toBe(true);
    expect(r.stats.gain).toBeGreaterThanOrEqual(20);
  });

  it("a kiegyensúlyozott mód hosszabb szabit és hétvégéket is kever", () => {
    const r = optimize({ days: plan(2026), budget: 20 });
    expect(r.breaks.some((b) => b.length >= 7)).toBe(true);
    expect(r.breaks.some((b) => b.length <= 4)).toBe(true);
  });

  it("nulla keretnél nincs tervezett nap", () => {
    expect(spent(optimize({ days: plan(2026), budget: 0 }))).toBe(0);
  });

  it("a havi korlátot sosem lépi túl", () => {
    for (const strategy of ["balanced", "longWeekends", "extended"]) {
      const r = optimize({
        days: plan(2026),
        budget: 20,
        strategy,
        maxPerMonth: 2,
      });
      const perMonth = {};
      for (const d of r.days) {
        if (d.planned)
          perMonth[d.date.slice(5, 7)] =
            (perMonth[d.date.slice(5, 7)] ?? 0) + 1;
      }
      expect(Math.max(...Object.values(perMonth))).toBeLessThanOrEqual(2);
    }
  });
});
