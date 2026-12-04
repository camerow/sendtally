import React from "react";
import { View } from "react-native";
import Svg, { Rect } from "react-native-svg";
import { colors } from "@sendtally/design/tokens";
import type { LibraryPart } from "./types";

const INK = colors.gunmetal;

const square = (x: number, y: number, w = 4, h = 4, r = 1): React.ReactElement => (
  <Rect key={`${x}:${y}`} x={x} y={y} width={w} height={h} rx={r} fill={INK} />
);

const outline = (y: number, h: number, r: number): React.ReactElement => (
  <Rect
    key={y}
    x={3}
    y={y}
    width={38}
    height={h}
    rx={r}
    fill="none"
    stroke={INK}
    strokeWidth={1.6}
  />
);

const BLOCK_ROWS: readonly (readonly [number, number])[] = [
  [3, 3],
  [17, 2],
  [31, 4],
];

const shapes: Record<LibraryPart, () => React.ReactNode> = {
  blocks: () =>
    BLOCK_ROWS.flatMap(([y, count]) => [
      outline(y, 10, 3.5),
      ...Array.from({ length: count }, (_, i) => square(7 + i * 7, y + 3)),
    ]),
  workouts: () => [
    outline(12, 20, 6),
    square(9, 18, 8, 8, 2),
    square(20, 18, 8, 8, 2),
    square(31, 18, 5, 8, 2),
  ],
  exercises: () => square(14, 14, 16, 16, 4),
};

/** One square is an exercise: a workout is a row of them, a block is rows of workouts. */
export function LibraryIcon({ part }: { part: LibraryPart }): React.ReactElement {
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{
        width: 64,
        height: 64,
        borderRadius: 16,
        backgroundColor: colors.surfaceSoft,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Svg width={44} height={44} viewBox="0 0 44 44">
        {shapes[part]()}
      </Svg>
    </View>
  );
}
