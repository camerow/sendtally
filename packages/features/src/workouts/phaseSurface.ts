import type { PhaseKind } from "@sendtally/core/hang";
import { colors } from "@sendtally/design/tokens";
import { ON_DARK, ON_DARK_LINE, ON_DARK_SOFT, ON_DARK_TRACK, REST_ON_DARK } from "./onDark";

/** The whole timer screen in one phase's colours: its ground, its ink, and its round button. */
export type PhaseSurface = {
  surface: string;
  ink: string;
  inkSoft: string;
  line: string;
  track: string;
  /** The ring, the live bar and the done reps. */
  mark: string;
  /** The round button and its icon. */
  fill: string;
  fillInk: string;
  /** Light ink on a dark ground. */
  dark: boolean;
};

const ON_LIGHT = {
  ink: colors.gunmetal,
  inkSoft: colors.textSecondary,
  line: colors.lineOnLightStrong,
  track: colors.lineOnLight,
  mark: colors.gunmetal,
  fill: colors.gunmetal,
  fillInk: colors.white,
  dark: false,
} as const;

const ON_DARK_INK = {
  ink: ON_DARK,
  inkSoft: ON_DARK_SOFT,
  line: ON_DARK_LINE,
  track: ON_DARK_TRACK,
  fillInk: colors.gunmetal,
  dark: true,
} as const;

/**
 * Get ready is petal, a hang gold, a rest between reps gunmetal, the rest between sets plum,
 * and a paused timer the soft page, so the phase reads from across the room.
 */
export function phaseSurface(kind: PhaseKind, paused: boolean): PhaseSurface {
  if (paused) return { ...ON_LIGHT, surface: colors.surfaceSoft };
  if (kind === "hang" || kind === "pull") return { ...ON_LIGHT, surface: colors.gold };
  if (kind === "ready") return { ...ON_LIGHT, surface: colors.petalTint };
  if (kind === "setrest")
    return { ...ON_DARK_INK, surface: colors.petalInk, mark: colors.white, fill: colors.white };
  return {
    ...ON_DARK_INK,
    surface: colors.gunmetal,
    mark: REST_ON_DARK,
    fill: colors.dataFernSoft,
  };
}
