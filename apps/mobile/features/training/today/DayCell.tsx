import React from "react";
import { Pressable } from "react-native";
import { weekday } from "@sendtally/core/hang";
import { colors, radius } from "@sendtally/design/tokens";
import { dayTitle, weekdayShort } from "@sendtally/features/hang";
import { t } from "@sendtally/features/i18n";
import { dayDisc, dayMarks, type TrainingDay } from "@sendtally/features/training";
import { DayDisc } from "../../../components/DayDisc";
import { press } from "../../../lib/press";
import { Label } from "../components/Label";
import { ON_DARK_SOFT } from "@sendtally/features/workouts";

export type DayCellProps = { day: TrainingDay; selected: boolean; onPress: () => void };

export function DayCell({ day, selected, onPress }: DayCellProps): React.ReactElement {
  const ground = selected ? colors.gunmetal : "transparent";
  const marks = dayMarks(day);
  const labelInk = selected
    ? day.isToday
      ? colors.gold
      : ON_DARK_SOFT
    : day.isToday
      ? colors.gunmetal
      : colors.textSecondary;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={t("training.dayAria", {
        day: dayTitle(day.date),
        logged: marks.filter((m) => m.filled).length,
        planned: marks.filter((m) => !m.filled).length,
      })}
      style={press({
        flex: 1,
        height: 62,
        borderRadius: radius.control,
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        backgroundColor: ground,
      })}
    >
      <Label small color={labelInk} style={{ letterSpacing: 0.4 }}>
        {day.isToday ? t("training.today") : weekdayShort(weekday(day.date))}
      </Label>
      <DayDisc disc={dayDisc(day)} today={day.isToday} onDark={selected} />
    </Pressable>
  );
}
