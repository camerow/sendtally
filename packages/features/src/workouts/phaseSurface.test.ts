import { describe, expect, it } from "vitest";
import { colors } from "@sendtally/design/tokens";
import { phaseSurface } from "./phaseSurface";

describe("phaseSurface", () => {
  it("gives each phase its own ground, with ink that reads on it", () => {
    expect(phaseSurface("ready", false)).toMatchObject({ surface: colors.petalTint, dark: false });
    expect(phaseSurface("hang", false)).toMatchObject({
      surface: colors.gold,
      ink: colors.gunmetal,
    });
    expect(phaseSurface("pull", false).surface).toBe(colors.gold);
    expect(phaseSurface("rest", false)).toMatchObject({ surface: colors.gunmetal, dark: true });
    expect(phaseSurface("setrest", false)).toMatchObject({ surface: colors.petalInk, dark: true });
  });

  it("draws a paused timer on the soft page whatever its phase", () => {
    for (const kind of ["ready", "hang", "rest", "setrest", "pull"] as const)
      expect(phaseSurface(kind, true)).toMatchObject({ surface: colors.surfaceSoft, dark: false });
  });
});
