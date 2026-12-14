import React from "react";
import { Text, View } from "react-native";
import { colors, fonts } from "@sendtally/design/tokens";
import { LOG_RPE_WIDTH, LOG_VALUE_WIDTH } from "./LogRow";

export type LogHeadProps = {
  /** The month or section the rows under it fall in. */
  title: string;
  /** What the value column holds, such as Time or Top set. */
  value?: string;
  inset?: boolean;
};

const head = {
  fontFamily: fonts.monoMedium,
  fontSize: 10,
  letterSpacing: 0.8,
  textTransform: "uppercase",
  color: colors.textSecondary,
  textAlign: "right",
} as const;

/** The head of a run of log rows, on their grid: the month, then the value and RPE columns named. */
export function LogHead({ title, value, inset = false }: LogHeadProps): React.ReactElement {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "flex-end",
        gap: 8,
        paddingTop: 18,
        paddingBottom: 8,
        paddingHorizontal: inset ? 0 : 18,
        borderBottomWidth: 1,
        borderBottomColor: colors.lineOnLight,
      }}
    >
      <Text
        accessibilityRole="header"
        style={{ flex: 1, fontFamily: fonts.sansSemiBold, fontSize: 16, color: colors.gunmetal }}
      >
        {title}
      </Text>
      <Text numberOfLines={1} style={[head, { minWidth: LOG_VALUE_WIDTH }]}>
        {value ?? ""}
      </Text>
      <Text numberOfLines={1} style={[head, { width: LOG_RPE_WIDTH }]}>
        RPE /10
      </Text>
    </View>
  );
}
