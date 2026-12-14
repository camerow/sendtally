import { StatusBar } from "expo-status-bar";
import React from "react";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import type { Phase } from "@sendtally/core/hang";
import type { PhaseSurface } from "@sendtally/features/workouts";
import { RunProgressBar } from "./RunProgressBar";
import { TimerControls, type TimerControlsProps } from "./TimerControls";
import { TimerHeader } from "./TimerHeader";
import { DARK_TIMER, TimerSurfaceContext } from "./TimerSurface";
import type { Timer } from "./useTimer";

export type TimerFrameProps<P extends Phase> = {
  timer: Timer<P>;
  controls: Omit<TimerControlsProps<P>, "timer">;
  children: React.ReactNode;
  /** The phase's colours over the whole screen; the dark timer without one. */
  surface?: PhaseSurface;
};

/** The timer screen in its phase's colours: the live header, the run's phase bar, the screen's own middle, and the controls. */
export function TimerFrame<P extends Phase>({
  timer,
  controls,
  children,
  surface = DARK_TIMER,
}: TimerFrameProps<P>): React.ReactElement {
  return (
    <TimerSurfaceContext.Provider value={surface}>
      <SafeAreaView edges={["top", "bottom"]} style={{ flex: 1, backgroundColor: surface.surface }}>
        <StatusBar style={surface.dark ? "light" : "dark"} />
        <TimerHeader muted={timer.muted} onEnd={timer.end} onToggleMute={timer.toggleMute} />
        <View
          style={{ flex: 1, gap: 18, paddingHorizontal: 18, paddingTop: 12, paddingBottom: 10 }}
        >
          <RunProgressBar run={timer.run} progress={timer.progress} />
          {children}
          <TimerControls timer={timer} {...controls} />
        </View>
      </SafeAreaView>
    </TimerSurfaceContext.Provider>
  );
}
