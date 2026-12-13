import React from "react";
import { Text, View } from "react-native";
import { colors, fonts } from "@sendtally/design/tokens";
import type { DayDisc as DayDiscSpec } from "@sendtally/features/training";
import { Icon } from "./Icon";

export type DayDiscProps = {
  disc: DayDiscSpec;
  /** Today, ringed in gold whatever else the day holds. */
  today?: boolean;
  /** Drawn on a dark ground, such as a selected day. */
  onDark?: boolean;
  size?: number;
};

/**
 * One day of a week strip: done is a disc holding its RPE (a tick when nothing was rated),
 * planned a ring, missed a dashed amber ring, a rest day a dot. Today adds a gold ring.
 */
export function DayDisc({
  disc,
  today = false,
  onDark = false,
  size = 30,
}: DayDiscProps): React.ReactElement {
  const ink = onDark ? colors.white : colors.gunmetal;
  const ring = today ? { borderWidth: 2, borderColor: colors.gold } : null;
  const frame = {
    width: size,
    height: size,
    borderRadius: size / 2,
    alignItems: "center" as const,
    justifyContent: "center" as const,
  };
  if (disc.kind === "done")
    return (
      <View style={[frame, { backgroundColor: ink }, ring]}>
        {disc.rpe === null ? (
          <Icon
            name="check"
            size={size * 0.5}
            strokeWidth={2.5}
            color={onDark ? colors.gunmetal : colors.white}
          />
        ) : (
          <Text
            style={{
              fontFamily: fonts.monoSemiBold,
              fontSize: size * 0.47,
              color: onDark ? colors.gunmetal : colors.white,
              fontVariant: ["tabular-nums"],
            }}
          >
            {disc.rpe}
          </Text>
        )}
      </View>
    );
  if (disc.kind === "missed")
    return (
      <View
        style={[
          frame,
          { borderWidth: 2, borderStyle: "dashed", borderColor: colors.amber },
          today && { borderStyle: "solid", borderColor: colors.gold },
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
            borderColor: onDark ? colors.textOnDarkSecondary : colors.textSecondary,
          },
          ring,
        ]}
      />
    );
  return (
    <View style={[frame, ring]}>
      <View
        style={{
          width: 4,
          height: 4,
          borderRadius: 2,
          backgroundColor: onDark ? colors.textOnDarkSecondary : colors.textMuted,
        }}
      />
    </View>
  );
}
