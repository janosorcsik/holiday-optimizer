import { describe, expect, it } from "vitest";
import { buildCalendar, type CalendarInput } from "../calendar/buildCalendar";
import { getWorkCalendar } from "../data/hu/workCalendar";
import { optimize, type Misfit, type OptimizeResult } from "./optimize";
import {
  STRATEGIES,
  STRATEGY_KEYS,
  usableStrategy,
  type StrategyKey,
} from "./strategies";

const plan = (
  year: number,
  pto: string[] = [],
  extra: Partial<CalendarInput> = {},
) => buildCalendar(year, { ...getWorkCalendar(year), pto, ...extra });
const context = (year: number) => ({
  before: plan(year - 1).slice(-14),
  after: plan(year + 1).slice(0, 14),
});

describe("buildCalendar", () => {
  it("ledolgozós szombat munkanap, nem szabad nap", () => {
    const d = plan(2026).find((x) => x.date === "2026-01-10")!;
    expect(d.kind).toBe("workingSaturday");
    expect(d.isOff).toBe(false);
  });
  it("áthelyezett pihenőnap szabad", () => {
    expect(plan(2026).find((x) => x.date === "2026-01-02")!.isOff).toBe(true);
  });
  it("szenteste 2026-ban ünnep", () => {
    expect(plan(2026).find((x) => x.date === "2026-12-24")!.kind).toBe(
      "holiday",
    );
  });
  it("pihenőnap erősebb a ledolgozós szombatnál", () => {
    const days = plan(2026, [], {
      workingSaturdays: ["2026-03-07"],
      restDays: ["2026-03-07"],
    });
    const d = days.find((x) => x.date === "2026-03-07")!;
    expect(d.kind).toBe("restDay");
    expect(d.isOff).toBe(true);
  });
  it("szabad napra jelölt szabi nem számít", () => {
    const days = plan(2026, ["2026-01-01", "2026-01-03"]);
    expect(days.find((x) => x.date === "2026-01-01")!.pto).toBe(false);
    expect(days.find((x) => x.date === "2026-01-03")!.pto).toBe(false);
  });
});

describe("optimize", () => {
  const spent = (r: OptimizeResult) => r.days.filter((d) => d.planned).length;

  it("nem lépi túl a keretet", () => {
    for (const strategy of [
      "balanced",
      "longWeekends",
      "weekLong",
      "extended",
    ] as const) {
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

  it("az egyhetes mód egy szünet után legalább egy hétig nem tervez", () => {
    for (const [year, budget] of [
      [2026, 20],
      [2027, 28],
      [2027, 35],
    ] as const) {
      const r = optimize({ days: plan(year), budget, strategy: "weekLong" });
      const planned = r.days.filter((d) => d.planned).map((d) => d.date);
      for (const b of r.breaks.filter((x) => x.length >= 7)) {
        const next = planned.find((date) => date > b.end);
        if (!next) continue;
        const skipped = (Date.parse(next) - Date.parse(b.end)) / 86_400_000 - 1;
        expect(skipped).toBeGreaterThanOrEqual(7);
      }
    }
  });

  it("kivett szabi ledolgozós szombaton 1 napot visz el", () => {
    const r = optimize({ days: plan(2026, ["2026-01-10"]), budget: 1 });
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

  it("a hosszú hétvégék mód csupa 3–4 napos szünetet ad", () => {
    const r = optimize({
      days: plan(2026),
      budget: 10,
      strategy: "longWeekends",
    });
    expect(r.breaks.every((b) => b.length >= 3 && b.length <= 4)).toBe(true);
    expect(r.breaks).toHaveLength(10);
  });

  it("a mini szünetek mód 5–6 napos szüneteket ad", () => {
    const r = optimize({
      days: plan(2027),
      ...context(2027),
      budget: 20,
      strategy: "miniBreaks",
    });
    expect(r.breaks.every((b) => b.length >= 5 && b.length <= 6)).toBe(true);
    expect(r.stats.remaining).toBe(0);
  });

  it("a kiegyensúlyozott mód hosszabb szabit és hétvégéket is kever", () => {
    const r = optimize({ days: plan(2026), budget: 20 });
    expect(r.breaks.some((b) => b.length >= 7)).toBe(true);
    expect(r.breaks.some((b) => b.length <= 4)).toBe(true);
  });

  it("azonos szabiból a két hétvégét összekötő hetet választja", () => {
    const r = optimize({
      days: plan(2027),
      ...context(2027),
      budget: 20,
      strategy: "weekLong",
    });
    expect(r.breaks).toContainEqual(
      expect.objectContaining({
        start: "2027-08-28",
        end: "2027-09-05",
        length: 9,
        pto: 5,
      }),
    );
  });

  it("a hosszú hétvégék mód 1 szabival megnyújtja az ünnepi hétvégét", () => {
    const r = optimize({
      days: plan(2027),
      ...context(2027),
      budget: 20,
      strategy: "longWeekends",
    });
    expect(r.breaks.some((b) => b.length === 4 && b.pto === 1)).toBe(true);
    expect(r.breaks.every((b) => b.pto === 1)).toBe(true);
  });

  it("nulla keretnél nincs tervezett nap", () => {
    expect(spent(optimize({ days: plan(2026), budget: 0 }))).toBe(0);
  });

  it("a havi korlátot sosem lépi túl, a kivett napokkal együtt sem", () => {
    const booked = ["2026-06-01", "2026-06-02"];
    for (const strategy of STRATEGY_KEYS) {
      for (const maxPerMonth of [2, 3]) {
        const r = optimize({
          days: plan(2026, booked),
          budget: 20,
          strategy,
          maxPerMonth,
        });
        const perMonth: Record<string, number> = {};
        for (const d of r.days) {
          if (!d.planned && !d.pto) continue;
          const month = d.date.slice(5, 7);
          perMonth[month] = (perMonth[month] ?? 0) + 1;
        }
        expect(Math.max(...Object.values(perMonth))).toBeLessThanOrEqual(
          maxPerMonth,
        );
        expect(spent(r)).toBeGreaterThan(0);
      }
    }
  });

  it("a nem elérhető havi korlát nem változtat a terven", () => {
    const free = optimize({ days: plan(2027), budget: 20 });
    const capped = optimize({ days: plan(2027), budget: 20, maxPerMonth: 23 });
    expect(capped.days).toEqual(free.days);
  });

  it("nem tervez szabit ajándék nap nélküli blokkba", () => {
    for (const strategy of STRATEGY_KEYS) {
      const r = optimize({
        days: plan(2026),
        ...context(2026),
        budget: 20,
        strategy,
        today: "2026-11-09",
      });
      expect(
        r.breaks.every((b) => b.earlier + b.length + b.later > b.pto),
      ).toBe(true);
      expect(r.breaks.reduce((sum, b) => sum + b.pto, 0)).toBe(spent(r));
    }
  });

  it("ha már nincs értelmes hely, a szabi megmarad", () => {
    const r = optimize({ days: plan(2026), budget: 5, today: "2026-12-29" });
    expect(spent(r)).toBe(0);
    expect(r.stats.remaining).toBe(5);
  });

  it("az évhatáron átnyúló szünetet látja, de csak az év napjait számolja", () => {
    const r = optimize({
      days: plan(2026),
      ...context(2026),
      budget: 5,
      today: "2026-12-29",
    });
    expect(r.days).toHaveLength(365);
    expect(r.days.filter((d) => d.planned).map((d) => d.date)).toEqual([
      "2026-12-29",
      "2026-12-30",
      "2026-12-31",
    ]);
    expect(r.breaks).toEqual([
      expect.objectContaining({
        start: "2026-12-29",
        end: "2027-01-03",
        length: 3,
        earlier: 0,
        later: 3,
        pto: 3,
      }),
    ]);
    expect(r.stats.totalDaysOff).toBe(3);
    expect(r.stats.longest).toBe(6);
  });

  it("jelzi, ha a szabi már csak a stratégiánál hosszabb szünetekbe fér", () => {
    const late = (budget: number) =>
      Object.fromEntries(
        STRATEGY_KEYS.map((strategy) => [
          strategy,
          optimize({
            days: plan(2026),
            ...context(2026),
            budget,
            strategy,
            today: "2026-11-10",
          }).misfit,
        ]),
      );
    expect(late(20)).toEqual({
      balanced: null,
      longWeekends: "tooLong",
      miniBreaks: "tooLong",
      weekLong: null,
      extended: null,
    });
    expect(Object.values(late(12)).every((misfit) => misfit === null)).toBe(
      true,
    );
  });

  it("jelzi, ha a keret kevés a stratégia szüneteihez", () => {
    const misfit = (strategy: StrategyKey, budget: number) =>
      optimize({ days: plan(2027), ...context(2027), budget, strategy }).misfit;
    expect(misfit("weekLong", 1)).toBe("tooShort");
    expect(misfit("extended", 2)).toBe("tooShort");
    expect(misfit("balanced", 2)).toBe("tooShort");
    expect(misfit("longWeekends", 1)).toBeNull();
    expect(misfit("weekLong", 0)).toBeNull();
  });

  it("egész évre tervezve minden stratégia megvalósítható", () => {
    for (const year of [2026, 2027]) {
      for (const budget of [10, 20, 30]) {
        for (const strategy of STRATEGY_KEYS) {
          const r = optimize({
            days: plan(year),
            ...context(year),
            budget,
            strategy,
          });
          expect(r.misfit).toBeNull();
        }
      }
    }
  });

  it("az ünnepek miatt hosszabb szünet nem számít túl hosszúnak", () => {
    const r = optimize({
      days: plan(2026),
      ...context(2026),
      budget: 4,
      strategy: "weekLong",
      today: "2026-12-28",
    });
    expect(
      r.breaks.some(
        (b) => b.length + b.later > STRATEGIES.weekLong.phases[0]!.max,
      ),
    ).toBe(true);
    expect(r.misfit).toBeNull();
  });

  it("a szomszéd év szabija nem jelenik meg saját szünetként", () => {
    const after = buildCalendar(2027, {
      ...getWorkCalendar(2027),
      pto: ["2027-01-04"],
    }).slice(0, 14);
    const r = optimize({ days: plan(2026), after, budget: 0 });
    expect(r.breaks).toEqual([]);
  });

  it("az év elején a tavalyról átnyúló szünetből csak az idei napok számítanak", () => {
    const before = buildCalendar(2026, {
      ...getWorkCalendar(2026),
      pto: ["2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31"],
    }).slice(-14);
    const r = optimize({
      days: plan(2027, ["2027-01-04"]),
      before,
      budget: 1,
    });
    expect(r.breaks).toEqual([
      expect.objectContaining({
        start: "2026-12-24",
        end: "2027-01-04",
        length: 4,
        earlier: 8,
        later: 0,
        pto: 1,
      }),
    ]);
    expect(r.stats.longest).toBe(12);
  });
});

describe("usableStrategy", () => {
  const results = (misfits: Partial<Record<StrategyKey, Misfit>>) =>
    Object.fromEntries(
      STRATEGY_KEYS.map((key) => [key, { misfit: misfits[key] ?? null }]),
    );

  it("a választott marad, ha megvalósítható vagy még nincs eredmény", () => {
    expect(usableStrategy(null, "weekLong")).toBe("weekLong");
    expect(usableStrategy(results({ balanced: "tooLong" }), "weekLong")).toBe(
      "weekLong",
    );
  });

  it("különben az első megvalósíthatóra vált", () => {
    expect(
      usableStrategy(
        results({ balanced: "tooShort", weekLong: "tooShort" }),
        "weekLong",
      ),
    ).toBe("longWeekends");
  });

  it("ha egyik sem megvalósítható, marad a választott", () => {
    const none = results({
      balanced: "tooLong",
      longWeekends: "tooLong",
      miniBreaks: "tooLong",
      weekLong: "tooLong",
      extended: "tooLong",
    });
    expect(usableStrategy(none, "extended")).toBe("extended");
  });
});
