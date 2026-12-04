import { describe, expect, it } from "@jest/globals";
import { statsPartOf, statsRangeOf } from "./statsRoute";

describe("the stats page route", () => {
  it("takes a known part and no other", () => {
    expect(statsPartOf("load")).toBe("load");
    expect(statsPartOf("everything")).toBeNull();
    expect(statsPartOf(undefined)).toBeNull();
  });

  it("keeps the card's range, a year included, and falls back to All", () => {
    expect(statsRangeOf("3m")).toBe("3m");
    expect(statsRangeOf("y2025")).toBe("y2025");
    expect(statsRangeOf("yesterday")).toBe("all");
    expect(statsRangeOf(undefined)).toBe("all");
  });
});
