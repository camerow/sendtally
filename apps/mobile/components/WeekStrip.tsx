import React from "react";
import { Text, View } from "react-native";
import type { CalendarDate } from "@sendtally/core/hang";
import { colors, fonts } from "@sendtally/design/tokens";
import { t } from "@sendtally/features/i18n";
import { IconButton } from "../features/training/components/IconButton";
import { DayCell } from "./DayCell";
import type { StripDay } from "./types";

export type WeekStripProps = {
  days: readonly StripDay[];
  onDark?: boolean;
  /** Opens a day; without it the days only show. */
  onPress?: (date: CalendarDate) => void;
  /** The week shown, as its heading reads; none leaves the heading off. */
  heading?: string | null;
  /** Steps a week back or on, with arrows beside the heading. */
  onStep?: (by: -1 | 1) => void;
  /** A day pointed at from below, such as a missed day over its row. */
  pointAt?: CalendarDate | null;
};

/** Seven days, Monday first, each marked with what it holds. */
export function WeekStrip({
  days,
  onDark = false,
  onPress,
  heading = null,
  onStep,
  pointAt = null,
}: WeekStripProps): React.ReactElement {
  const ink = onDark ? colors.textOnDarkSecondary : colors.textSecondary;
  const pointer = days.findIndex((d) => d.date === pointAt);
  return (
    <View style={{ gap: 4 }}>
      {(heading !== null || onStep !== undefined) && (
        <View style={{ flexDirection: "row", alignItems: "center", minHeight: 28 }}>
          <Text
            accessibilityRole="header"
            style={{
              flex: 1,
              fontFamily: fonts.monoMedium,
              fontSize: 11,
              letterSpacing: 0.88,
              textTransform: "uppercase",
              color: ink,
            }}
          >
            {heading}
          </Text>
          {onStep !== undefined && (
            <>
              <IconButton
                icon="back"
                label={t("hang.previousWeek")}
                onPress={() => onStep(-1)}
                color={ink}
                size={32}
              />
              <IconButton
                icon="forward"
                label={t("hang.nextWeek")}
                onPress={() => onStep(1)}
                color={ink}
                size={32}
              />
            </>
          )}
        </View>
      )}
      <View style={{ flexDirection: "row" }}>
        {days.map((day) => (
          <DayCell
            key={day.date}
            day={day}
            onDark={onDark}
            {...(onPress !== undefined && { onPress: () => onPress(day.date) })}
          />
        ))}
      </View>
      {pointer >= 0 && (
        <View style={{ flexDirection: "row", height: 7, marginTop: 4 }}>
          <View style={{ flex: pointer + 0.5 }} />
          <View
            style={{
              width: 0,
              height: 0,
              marginLeft: -7,
              borderLeftWidth: 7,
              borderRightWidth: 7,
              borderBottomWidth: 7,
              borderLeftColor: "transparent",
              borderRightColor: "transparent",
              borderBottomColor: colors.amberFill,
            }}
          />
          <View style={{ flex: days.length - pointer - 0.5 }} />
        </View>
      )}
    </View>
  );
}
