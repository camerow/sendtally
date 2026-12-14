import React from "react";
import { Pressable, Text, View } from "react-native";
import { weekday } from "@sendtally/core/hang";
import { colors, fonts } from "@sendtally/design/tokens";
import { weekdayShort } from "@sendtally/features/hang";
import { press } from "../lib/press";
import { DayDisc } from "./DayDisc";
import type { StripDay } from "./types";

export type DayCellProps = { day: StripDay; onDark?: boolean; onPress?: () => void };

/** A day of a week strip: its weekday over its disc, today's weekday in bold. */
export function DayCell({ day, onDark = false, onPress }: DayCellProps): React.ReactElement {
  const ink = day.today
    ? onDark
      ? colors.white
      : colors.gunmetal
    : onDark
      ? colors.textOnDarkMuted
      : colors.textSecondary;
  const body = (
    <>
      <Text
        style={{
          fontFamily: day.today ? fonts.monoSemiBold : fonts.monoMedium,
          fontSize: 10,
          letterSpacing: 0.8,
          textTransform: "uppercase",
          color: ink,
        }}
      >
        {weekdayShort(weekday(day.date))}
      </Text>
      <DayDisc
        disc={day.disc}
        today={day.today}
        onDark={onDark}
        {...(day.running === true && { running: true })}
      />
    </>
  );
  const frame = { flex: 1, height: 56, alignItems: "center" as const, gap: 6, paddingTop: 2 };
  return onPress === undefined ? (
    <View accessible accessibilityLabel={day.label} style={frame}>
      {body}
    </View>
  ) : (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={day.label}
      style={press(frame)}
    >
      {body}
    </Pressable>
  );
}
