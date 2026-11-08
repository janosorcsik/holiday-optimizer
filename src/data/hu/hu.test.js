import { describe, expect, it } from "vitest";
import { easterSunday, getHolidays } from "./holidays.js";
import { getWorkCalendar } from "./workCalendar.js";

describe("húsvét", () => {
  it("ismert évekre", () => {
    expect(easterSunday(2026)).toBe("2026-04-05");
    expect(easterSunday(2027)).toBe("2027-03-28");
    expect(easterSunday(2025)).toBe("2025-04-20");
  });
});

describe("2026 ünnepek", () => {
  const dates = getHolidays(2026).map((h) => h.date);
  it("tartalmazza a rendelet szerinti napokat", () => {
    for (const d of [
      "2026-01-01",
      "2026-03-15",
      "2026-04-03",
      "2026-04-06",
      "2026-05-01",
      "2026-05-25",
      "2026-08-20",
      "2026-10-23",
      "2026-11-01",
      "2026-12-24",
      "2026-12-25",
      "2026-12-26",
    ]) {
      expect(dates).toContain(d);
    }
  });
  it("szenteste csak 2026-tól ünnep", () => {
    expect(getHolidays(2025).map((h) => h.date)).not.toContain("2025-12-24");
    expect(getHolidays(2027).map((h) => h.date)).toContain("2027-12-24");
  });
});

describe("munkarend", () => {
  it("2026: két ledolgozós szombat, dec 12 nincs", () => {
    const c = getWorkCalendar(2026);
    expect(c.workingSaturdays).toEqual(["2026-01-10", "2026-08-08"]);
    expect(c.restDays).toEqual(["2026-01-02", "2026-08-21"]);
  });
  it("ismeretlen évnél üres", () => {
    expect(getWorkCalendar(2030)).toEqual({
      workingSaturdays: [],
      restDays: [],
    });
  });
});
