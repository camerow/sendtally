import React from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { colors, fonts, radius } from "@sendtally/design/tokens";
import { t } from "@sendtally/features/i18n";
import {
  TREND_RANGES,
  isYearRange,
  trendRangeLabel,
  yearRange,
  type TrendRange,
} from "@sendtally/features/trends";
import { press, tap } from "../lib/press";

export type RangeChipsProps = {
  shown: TrendRange;
  onPick: (range: TrendRange) => void;
  /** Calendar years with sessions in them, newest first, each a chip under the segments. */
  years: readonly number[];
};

const SEGMENTS = [...TREND_RANGES].reverse();

function Segment({
  range,
  on,
  onPick,
}: {
  range: TrendRange;
  on: boolean;
  onPick: (range: TrendRange) => void;
}): React.ReactElement {
  const label = trendRangeLabel(range);
  return (
    <Pressable
      onPress={tap(() => onPick(range))}
      accessibilityRole="radio"
      accessibilityLabel={label}
      accessibilityState={{ checked: on }}
      style={press({
        flex: 1,
        height: 36,
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 9,
        borderWidth: 1,
        borderColor: on ? colors.lineOnLightStrong : "transparent",
        backgroundColor: on ? colors.white : "transparent",
      })}
    >
      <Text
        style={{
          fontFamily: on ? fonts.sansSemiBold : fonts.sansMedium,
          fontSize: 14,
          color: on ? colors.gunmetal : colors.textSecondary,
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

function YearChip({
  year,
  on,
  onPick,
}: {
  year: number;
  on: boolean;
  onPick: (range: TrendRange) => void;
}): React.ReactElement {
  return (
    <Pressable
      onPress={tap(() => onPick(yearRange(year)))}
      accessibilityRole="radio"
      accessibilityLabel={String(year)}
      accessibilityState={{ checked: on }}
      style={press({
        height: 32,
        paddingHorizontal: 12,
        justifyContent: "center",
        borderRadius: radius.pill,
        backgroundColor: on ? colors.gunmetal : colors.surfaceSoft,
      })}
    >
      <Text
        style={{
          fontFamily: fonts.sansMedium,
          fontSize: 13,
          color: on ? colors.white : colors.textSecondary,
        }}
      >
        {year}
      </Text>
    </Pressable>
  );
}

/** The six trailing ranges as one segmented row, with each year logged as a chip under it; picking one clears the other. */
export function RangeChips({ shown, onPick, years }: RangeChipsProps): React.ReactElement {
  return (
    <View style={{ gap: 8 }}>
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={t("trends.timeRange")}
        style={{
          flexDirection: "row",
          padding: 4,
          borderRadius: 12,
          backgroundColor: colors.surfaceSoft,
        }}
      >
        {SEGMENTS.map((range) => (
          <Segment key={range} range={range} on={range === shown} onPick={onPick} />
        ))}
      </View>
      {years.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          accessibilityRole="radiogroup"
          style={{ marginHorizontal: -18 }}
          contentContainerStyle={{ gap: 6, paddingHorizontal: 18 }}
        >
          {years.map((year) => (
            <YearChip
              key={year}
              year={year}
              on={isYearRange(shown) && shown === yearRange(year)}
              onPick={onPick}
            />
          ))}
        </ScrollView>
      )}
    </View>
  );
}
