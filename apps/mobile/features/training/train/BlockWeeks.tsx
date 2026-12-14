import React from "react";
import { Pressable, Text, View } from "react-native";
import { colors, fonts } from "@sendtally/design/tokens";
import { t } from "@sendtally/features/i18n";
import { press } from "../../../lib/press";

export type BlockWeeksProps = {
  weeks: number;
  /** The week it is on, from 1; null before it starts. */
  at: number | null;
  /** Read as one progress bar. */
  label: string;
  /** On the dark band. */
  dark?: boolean;
  /** The week shown below, its label strongest; this week's without one. */
  picked?: number;
  /** Each week presses to show it. */
  onPick?: (week: number) => void;
};

/** A block's weeks as one segment each: the ones behind in green, this week in gold. */
export function BlockWeeks({
  weeks,
  at,
  label,
  dark = false,
  picked,
  onPick,
}: BlockWeeksProps): React.ReactElement {
  const strong = picked ?? at;
  const empty = dark ? colors.lineOnDark : colors.dataBarEmpty;
  const ink = dark ? colors.textOnDarkSecondary : colors.textSecondary;
  const inkStrong = dark ? colors.white : colors.gunmetal;
  const segment = (n: number): React.ReactElement => (
    <View style={{ gap: 4 }}>
      <View
        style={{
          height: 5,
          borderRadius: 3,
          backgroundColor: at !== null && n < at ? colors.fern : at === n ? colors.gold : empty,
        }}
      />
      {weeks <= 8 && (
        <Text
          style={{
            fontFamily: strong === n ? fonts.monoMedium : fonts.mono,
            fontSize: 10,
            color: strong === n ? inkStrong : ink,
          }}
        >
          {t("plan.weekShort", { n })}
        </Text>
      )}
    </View>
  );
  const all = Array.from({ length: weeks }, (_, i) => i + 1);
  if (onPick !== undefined)
    return (
      <View accessibilityRole="radiogroup" style={{ flexDirection: "row", gap: 6 }}>
        {all.map((n) => (
          <Pressable
            key={n}
            onPress={() => onPick(n)}
            accessibilityRole="radio"
            accessibilityLabel={t("plan.blockWeek", { at: n, of: weeks })}
            accessibilityState={{ checked: picked === n }}
            hitSlop={{ top: 10, bottom: 10 }}
            style={press({ flex: 1 })}
          >
            {segment(n)}
          </Pressable>
        ))}
      </View>
    );
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      style={{ flexDirection: "row", gap: 6 }}
    >
      {all.map((n) => (
        <View key={n} style={{ flex: 1 }}>
          {segment(n)}
        </View>
      ))}
    </View>
  );
}
