import { describe, expect, it } from "vitest";
import { navigate } from "./navigate.js";

describe("navigate", () => {
  it("nyilakkal napot és hetet lép, hónaphatáron át is", () => {
    expect(navigate("2026-01-31", "ArrowRight")).toBe("2026-02-01");
    expect(navigate("2026-03-01", "ArrowLeft")).toBe("2026-02-28");
    expect(navigate("2026-02-25", "ArrowDown")).toBe("2026-03-04");
    expect(navigate("2026-03-04", "ArrowUp")).toBe("2026-02-25");
  });

  it("az évből nem lép ki", () => {
    expect(navigate("2026-01-01", "ArrowLeft")).toBe("2026-01-01");
    expect(navigate("2026-01-05", "ArrowUp")).toBe("2026-01-05");
    expect(navigate("2026-12-31", "ArrowRight")).toBe("2026-12-31");
    expect(navigate("2026-12-28", "ArrowDown")).toBe("2026-12-28");
    expect(navigate("2026-01-15", "PageUp")).toBe("2026-01-15");
    expect(navigate("2026-12-15", "PageDown")).toBe("2026-12-15");
  });

  it("Home és End a hét hétfőjére és vasárnapjára visz", () => {
    expect(navigate("2026-02-04", "Home")).toBe("2026-02-02");
    expect(navigate("2026-02-04", "End")).toBe("2026-02-08");
    expect(navigate("2026-01-01", "Home")).toBe("2026-01-01");
    expect(navigate("2026-12-30", "End")).toBe("2026-12-31");
  });

  it("PageUp és PageDown hónapot lép, a hónap végéhez igazítva", () => {
    expect(navigate("2026-01-31", "PageDown")).toBe("2026-02-28");
    expect(navigate("2028-01-31", "PageDown")).toBe("2028-02-29");
    expect(navigate("2026-03-15", "PageUp")).toBe("2026-02-15");
  });

  it("más billentyűre nem navigál", () => {
    expect(navigate("2026-02-04", "Enter")).toBeNull();
    expect(navigate("2026-02-04", "a")).toBeNull();
  });
});
