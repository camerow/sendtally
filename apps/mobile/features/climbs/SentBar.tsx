import React from "react";
import { Text, View } from "react-native";
import { colors, fonts } from "@sendtally/design/tokens";
import { t } from "@sendtally/features/i18n";

export type SentBarProps = {
  gradeLabel: string;
  sent: number;
  tried: number;
  /** The most tried at any grade shown, which sets the full track. */
  most: number;
  /** "8 of 13" in words, or the short "8/13" a tile has room for. */
  short?: boolean;
  /** Off inside a row that reads the grade out itself. */
  spoken?: boolean;
};

/** One grade: its label, the climbs tried as a track with the sent part filled, and the count. */
export function SentBar({
  gradeLabel,
  sent,
  tried,
  most,
  short = false,
  spoken: speak = true,
}: SentBarProps): React.ReactElement {
  const spoken = t("climbs.sentOf", { sent, tried });
  return (
    <View
      accessible={speak}
      accessibilityLabel={speak ? `${gradeLabel}, ${spoken}` : undefined}
      style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: 10 }}
    >
      <Text
        style={{ width: 34, fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.gunmetal }}
      >
        {gradeLabel}
      </Text>
      <View style={{ flex: 1 }}>
        <View
          style={{
            width: `${(tried / Math.max(1, most)) * 100}%`,
            height: 8,
            borderRadius: 4,
            backgroundColor: colors.dataBarEmpty,
            overflow: "hidden",
          }}
        >
          <View
            style={{
              width: `${(sent / Math.max(1, tried)) * 100}%`,
              height: "100%",
              borderRadius: 4,
              backgroundColor: colors.fern,
            }}
          />
        </View>
      </View>
      <Text
        numberOfLines={1}
        style={{ fontFamily: fonts.sans, fontSize: 13.5, color: colors.textSecondary }}
      >
        <Text style={{ fontFamily: fonts.sansSemiBold, color: colors.gunmetal }}>{sent}</Text>
        {short ? `/${tried}` : ` ${t("climbs.ofTried", { tried })}`}
      </Text>
    </View>
  );
}
