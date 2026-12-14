import React from "react";
import { Text, View } from "react-native";
import { colors, fonts } from "@sendtally/design/tokens";

export type HeadlineProps = {
  value: string;
  /** A small unit set on the number itself, as "kg". */
  unit?: string;
  /** What the number is, in words beside it. */
  metric: string;
  line?: string | null;
  faint?: boolean;
};

/** A page's one number, big, with its metric and a line beside it. */
export function Headline({
  value,
  unit,
  metric,
  line,
  faint = false,
}: HeadlineProps): React.ReactElement {
  return (
    <View
      accessible
      accessibilityLiveRegion="polite"
      accessibilityLabel={[`${value}${unit === undefined ? "" : ` ${unit}`}`, metric, line]
        .filter(Boolean)
        .join(", ")}
      style={{ flexDirection: "row", alignItems: "center", gap: 12 }}
    >
      <Text
        numberOfLines={1}
        style={{
          flexShrink: 1,
          fontFamily: fonts.display,
          fontSize: 56,
          lineHeight: 60,
          letterSpacing: -1.8,
          color: faint ? colors.textFaint : colors.gunmetal,
        }}
      >
        {value}
        {unit !== undefined && <Text style={{ fontSize: 26, letterSpacing: 0 }}>{` ${unit}`}</Text>}
      </Text>
      <View style={{ flex: 1, minWidth: 110, gap: 2 }}>
        <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 17, color: colors.gunmetal }}>
          {metric}
        </Text>
        {line !== undefined && line !== null && line !== "" && (
          <Text style={{ fontFamily: fonts.sans, fontSize: 14, color: colors.textSecondary }}>
            {line}
          </Text>
        )}
      </View>
    </View>
  );
}
