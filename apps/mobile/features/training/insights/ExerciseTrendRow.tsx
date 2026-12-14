import React from "react";
import { Pressable, Text, View } from "react-native";
import type { WeightUnit } from "@sendtally/core/hang";
import { colors, fonts } from "@sendtally/design/tokens";
import { metricText } from "@sendtally/features/exercises";
import { hangLoadText } from "@sendtally/features/hang";
import { t } from "@sendtally/features/i18n";
import { trendChange, type ExerciseTrendVM } from "@sendtally/features/statistics";
import { pressRow } from "../../../lib/press";

/**
 * An exercise: its name, its best set in range and how much that moved; it opens its history.
 * A grip's best is the load added to the hang, "BW" with none.
 */
export function ExerciseTrendRow({
  row,
  unit,
  hang = false,
  onPress,
}: {
  row: ExerciseTrendVM;
  unit: WeightUnit;
  hang?: boolean;
  onPress?: () => void;
}): React.ReactElement {
  const top = Math.max(...row.values);
  const best =
    row.values.length === 0
      ? ""
      : hang
        ? hangLoadText(top, unit)
        : metricText(top, row.metric, unit);
  const change = trendChange(row, unit) || t("summary.same");
  return (
    <Pressable
      onPress={onPress}
      disabled={onPress === undefined}
      accessibilityRole={onPress === undefined ? undefined : "button"}
      accessibilityLabel={[row.name, row.meta, best, change].filter(Boolean).join(", ")}
      style={pressRow({
        minHeight: 60,
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        borderBottomWidth: 1,
        borderBottomColor: colors.lineOnLightSoft,
      })}
    >
      <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
        <Text
          numberOfLines={1}
          style={{ fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.gunmetal }}
        >
          {row.name}
        </Text>
        {row.meta !== undefined && (
          <Text
            numberOfLines={1}
            style={{ fontFamily: fonts.sans, fontSize: 12.5, color: colors.textSecondary }}
          >
            {row.meta}
          </Text>
        )}
      </View>
      <View style={{ alignItems: "flex-end", gap: 2 }}>
        <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 14.5, color: colors.gunmetal }}>
          {best}
        </Text>
        <Text
          style={{
            fontFamily: fonts.sansSemiBold,
            fontSize: 12,
            color: row.change > 0 ? colors.fern : colors.textSecondary,
          }}
        >
          {change}
        </Text>
      </View>
    </Pressable>
  );
}
