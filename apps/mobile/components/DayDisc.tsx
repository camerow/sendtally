import React from "react";
import { Text, View } from "react-native";
import { colors, fonts } from "@sendtally/design/tokens";
import type { DayDisc as DayDiscSpec } from "@sendtally/features/training";
import { Icon } from "./Icon";

export type DayDiscProps = {
  disc: DayDiscSpec;
  /** Today: a strong ring while it is still open, gold on a dark ground. */
  today?: boolean;
  /** Drawn on a dark ground, such as a tab's hero. */
  onDark?: boolean;
  size?: number;
};

/**
 * One day of a week strip: done is a disc holding its RPE (a tick when nothing was rated),
 * planned a ring, missed a dashed amber ring, a rest day a dot. Today rings what is still open,
 * a workout running or not: the strip never shows partial progress.
 */
export function DayDisc({
  disc,
  today = false,
  onDark = false,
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
