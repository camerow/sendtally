import React from "react";
import { Text, View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { colors, fonts } from "@sendtally/design/tokens";
import type { DayDisc as DayDiscSpec } from "@sendtally/features/training";
import { Icon } from "./Icon";

export type DayDiscProps = {
  disc: DayDiscSpec;
  /** Today: a strong ring while it is still open, gold on a dark ground. */
  today?: boolean;
  /** Drawn on a dark ground, such as a tab's hero. */
  onDark?: boolean;
  /** A workout is running today: an arc on the ring. */
  running?: boolean;
  size?: number;
};

const RUNNING_SHARE = 0.3;

function RunningRing({ size, onDark }: { size: number; onDark: boolean }): React.ReactElement {
  const stroke = 2.5;
  const r = (size - stroke) / 2;
  const around = 2 * Math.PI * r;
  return (
    <Svg width={size} height={size} accessibilityElementsHidden>
      <Circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        stroke={onDark ? colors.lineOnDark : colors.lineOnLightStrong}
        strokeWidth={stroke}
        fill="none"
      />
      <Circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        stroke={onDark ? colors.gold : colors.gunmetal}
        strokeWidth={stroke}
        fill="none"
        strokeLinecap="round"
        strokeDasharray={`${around * RUNNING_SHARE} ${around}`}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
    </Svg>
  );
}

/**
 * One day of a week strip: done is a disc holding its RPE (a tick when nothing was rated),
 * planned a ring, missed a dashed amber ring, a rest day a dot. Today rings what is still open.
 */
export function DayDisc({
  disc,
  today = false,
  onDark = false,
  running = false,
  size = 30,
}: DayDiscProps): React.ReactElement {
  const todayRing = onDark ? colors.gold : colors.gunmetal;
  const ring = today ? { borderWidth: 2, borderColor: todayRing } : null;
  const frame = {
    width: size,
    height: size,
    borderRadius: size / 2,
    alignItems: "center" as const,
    justifyContent: "center" as const,
  };
  if (running && disc.kind !== "done") return <RunningRing size={size} onDark={onDark} />;
  if (disc.kind === "done") {
    const fill = onDark ? (today ? colors.gold : colors.lineOnDark) : colors.gunmetal;
    const ink = onDark && today ? colors.gunmetal : colors.white;
    return (
      <View style={[frame, { backgroundColor: fill }]}>
        {disc.rpe === null ? (
          <Icon name="check" size={size * 0.5} strokeWidth={2.5} color={ink} />
        ) : (
          <Text
            style={{
              fontFamily: fonts.monoSemiBold,
              fontSize: size * 0.47,
              color: ink,
              fontVariant: ["tabular-nums"],
            }}
          >
            {disc.rpe}
          </Text>
        )}
      </View>
    );
  }
  if (disc.kind === "missed")
    return (
      <View
        style={[
          frame,
          { borderWidth: 2, borderStyle: "dashed", borderColor: colors.amber },
          today && { borderStyle: "solid", borderColor: todayRing },
        ]}
      />
    );
  if (disc.kind === "planned")
    return (
      <View
        style={[
          frame,
          {
            borderWidth: 1.5,
            borderColor: onDark ? colors.lineOnDark : colors.lineOnLightStrong,
          },
          ring,
        ]}
      />
    );
  return (
    <View style={[frame, ring]}>
      {!today && (
        <View
          style={{
            width: 4,
            height: 4,
            borderRadius: 2,
            backgroundColor: onDark ? colors.textOnDarkMuted : colors.textMuted,
          }}
        />
      )}
    </View>
  );
}
