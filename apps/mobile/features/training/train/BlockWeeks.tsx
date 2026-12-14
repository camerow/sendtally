import React from "react";
import { Text, View } from "react-native";
import { colors, fonts } from "@sendtally/design/tokens";
import { t } from "@sendtally/features/i18n";

export type BlockWeeksProps = {
  weeks: number;
  /** The week it is on, from 1; null before it starts. */
  at: number | null;
  /** Read as one progress bar. */
  label: string;
};

/** A block's weeks as one segment each: the ones behind in green, this week in gold. */
export function BlockWeeks({ weeks, at, label }: BlockWeeksProps): React.ReactElement {
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      style={{ flexDirection: "row", gap: 6 }}
    >
      {Array.from({ length: weeks }, (_, i) => {
        const n = i + 1;
        const now = at === n;
        return (
          <View key={n} style={{ flex: 1, gap: 4 }}>
            <View
              style={{
                height: 5,
                borderRadius: 3,
                backgroundColor:
                  at !== null && n < at ? colors.fern : now ? colors.gold : colors.dataBarEmpty,
              }}
            />
            {weeks <= 8 && (
              <Text
                style={{
                  fontFamily: now ? fonts.monoMedium : fonts.mono,
                  fontSize: 10,
                  color: now ? colors.gunmetal : colors.textSecondary,
                }}
              >
                {t("plan.weekShort", { n })}
              </Text>
            )}
          </View>
        );
      })}
    </View>
  );
}
