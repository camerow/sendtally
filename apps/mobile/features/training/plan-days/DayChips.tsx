import React from "react";
import { Pressable, Text, View } from "react-native";
import { weekday, type CalendarDate } from "@sendtally/core/hang";
import { colors, disabledOpacity, fonts, radius } from "@sendtally/design/tokens";
import { shortDate, weekdayShort } from "@sendtally/features/hang";
import { t } from "@sendtally/features/i18n";
import { press } from "../../../lib/press";

export type DayChipsProps = {
  days: readonly CalendarDate[];
  selected: CalendarDate | null;
  today: CalendarDate;
  onPick: (day: CalendarDate) => void;
  /** Whether the day can be picked; one that cannot shows faded. */
  can: (day: CalendarDate) => boolean;
  /** Whether the day already holds training, marked under its number. */
  busy: (day: CalendarDate) => boolean;
};

/** The days a run can go to, one chip each: weekday, date, and a ring where training is planned. */
export function DayChips({
  days,
  selected,
  today,
  onPick,
  can,
  busy,
}: DayChipsProps): React.ReactElement {
  return (
    <View accessibilityRole="radiogroup" style={{ flexDirection: "row", gap: 6 }}>
      {days.map((d) => {
        const on = d === selected;
        const open = can(d);
        const ink = on ? colors.white : colors.gunmetal;
        return (
          <Pressable
            key={d}
            onPress={() => onPick(d)}
            disabled={!open}
            accessibilityRole="radio"
            accessibilityLabel={shortDate(d)}
            accessibilityState={{ selected: on, disabled: !open }}
            style={press({
              flex: 1,
              height: 64,
              alignItems: "center",
              justifyContent: "center",
              gap: 2,
              borderRadius: radius.control,
              borderWidth: 1,
              borderColor: on ? colors.gunmetal : colors.lineOnLightStrong,
              backgroundColor: on ? colors.gunmetal : colors.white,
              opacity: open ? 1 : disabledOpacity,
            })}
          >
            <Text
              style={{
                fontFamily: fonts.monoMedium,
                fontSize: 9,
                letterSpacing: 0.7,
                textTransform: "uppercase",
                color: on ? colors.textOnDarkSecondary : colors.textSecondary,
              }}
            >
              {d === today ? t("training.today") : weekdayShort(weekday(d))}
            </Text>
            <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 18, color: ink }}>
              {Number(d.slice(8))}
            </Text>
            <View
              style={{
                width: 7,
                height: 7,
                borderRadius: 4,
                borderWidth: busy(d) ? 1.2 : 0,
                borderColor: on ? colors.white : colors.textSecondary,
              }}
            />
          </Pressable>
        );
      })}
    </View>
  );
}
