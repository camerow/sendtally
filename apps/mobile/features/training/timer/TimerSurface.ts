import React from "react";
import { colors } from "@sendtally/design/tokens";
import {
  HANG_ON_DARK,
  ON_DARK,
  ON_DARK_LINE,
  ON_DARK_SOFT,
  ON_DARK_TRACK,
  type PhaseSurface,
} from "@sendtally/features/workouts";

/** The dark timer every player had before the hang timer took its phase's colours. */
export const DARK_TIMER: PhaseSurface = {
  surface: colors.gunmetal,
  ink: ON_DARK,
  inkSoft: ON_DARK_SOFT,
  line: ON_DARK_LINE,
  track: ON_DARK_TRACK,
  mark: HANG_ON_DARK,
  fill: colors.white,
  fillInk: colors.gunmetal,
  dark: true,
};

export const TimerSurfaceContext = React.createContext<PhaseSurface>(DARK_TIMER);

export const useTimerSurface = (): PhaseSurface => React.useContext(TimerSurfaceContext);
