import React from "react";
import { View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { colors } from "@sendtally/design/tokens";
import { HangIcon } from "../components/HangIcon";

export type ProgressRingProps = {
  /** How much of the exercise is done, 0 to 1: an empty ring, an arc, then a filled tick. */
  share: number;
  size?: number;
};

/** An exercise's progress in the run, ahead of its name. */
export function ProgressRing({ share, size = 22 }: ProgressRingProps): React.ReactElement {
  if (share >= 1)
    return (
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: colors.fern,
        }}
      >
        <HangIcon name="check" color={colors.white} size={size * 0.6} strokeWidth={3} />
      </View>
    );
  const stroke = 2.5;
  const r = (size - stroke) / 2;
  const length = 2 * Math.PI * r;
  return (
    <Svg width={size} height={size}>
      <Circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        stroke={colors.lineOnLightStrong}
        strokeWidth={1.5}
        fill="none"
      />
      {share > 0 && (
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={colors.gunmetal}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={`${length * share} ${length}`}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      )}
    </Svg>
  );
}
