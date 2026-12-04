import React from "react";
import Svg, { Path } from "react-native-svg";

export type HangIconName =
  | "back"
  | "moveUp"
  | "moveDown"
  | "drag"
  | "forward"
  | "down"
  | "up"
  | "plus"
  | "x"
  | "check"
  | "play"
  | "pause"
  | "minus"
  | "restart"
  | "skip"
  | "sound"
  | "muted"
  | "edit"
  | "schedule"
  | "more"
  | "remove"
  | "info"
  | "history";

const FILLED = {
  play: "M7 5v14l12-7z",
  pause: "M6.5 5h3.5v14H6.5zM14 5h3.5v14H14z",
} as const;

const PATHS: Record<Exclude<HangIconName, keyof typeof FILLED>, string> = {
  back: "M15 5l-7 7 7 7",
  forward: "M9 5l7 7-7 7",
  down: "M6 9l6 6 6-6",
  moveUp: "M12 19V5M6 11l6-6 6 6",
  moveDown: "M12 5v14M6 13l6 6 6-6",
  drag: "M5 9h14M5 15h14",
  up: "M6 15l6-6 6 6",
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  x: "M6 6l12 12M18 6L6 18",
  check: "M5 12.5l4.5 4.5L19 7.5",
  restart: "M4.5 12a7.5 7.5 0 1 0 2.2-5.3M4.5 4.5v4h4",
  skip: "M6 6l8 6-8 6zM18 6v12",
  sound: "M4 9.5h3.5L12 5.5v13l-4.5-4H4zM15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11",
  muted: "M4 9.5h3.5L12 5.5v13l-4.5-4H4zM16 9.5l5 5M21 9.5l-5 5",
  edit: "M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4",
  schedule:
    "M5 6h14a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2zM3 11h18M8 3v5M16 3v5",
  more: "M5 12a1 1 0 1 0 2 0a1 1 0 1 0-2 0M11 12a1 1 0 1 0 2 0a1 1 0 1 0-2 0M17 12a1 1 0 1 0 2 0a1 1 0 1 0-2 0",
  remove: "M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M8 12h8",
  info: "M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0M12 11v5.5M12 7.5v.5",
  history: "M3.5 12a8.5 8.5 0 1 0 2.6-6.1M3.5 4.5v4h4M12 7.5V12l3 2",
};

export type HangIconProps = {
  name: HangIconName;
  color: string;
  size?: number;
  strokeWidth?: number;
};

/** The training screens' icons, beyond the app's own set: timer controls, sound, editing. */
export function HangIcon({
  name,
  color,
  size = 18,
  strokeWidth = 2.2,
}: HangIconProps): React.ReactElement {
  return (
    <Svg viewBox="0 0 24 24" width={size} height={size}>
      {name === "play" || name === "pause" ? (
        <Path d={FILLED[name]} fill={color} />
      ) : (
        <Path
          d={PATHS[name]}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
    </Svg>
  );
}
