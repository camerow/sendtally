import React from "react";
import { Text, View } from "react-native";
import { colors, fonts } from "@sendtally/design/tokens";
import { LOG_RPE_WIDTH, LOG_VALUE_WIDTH } from "./LogRow";

export const LOG_HEAD_HEIGHT = 34;

export type LogHeadProps = {
  title: string;
  /** What the value column holds, such as Top or Time. */
  value?: string;
  /** In the label voice, as "Earlier in December", rather than a month's name. */
  label?: boolean;
  /** Inside a padded card, where the rows bring no side padding of their own. */
  inset?: boolean;
};

const column = {
  fontFamily: fonts.monoMedium,
  fontSize: 10,
  letterSpacing: 0.8,
  textTransform: "uppercase",
  textAlign: "right",
  color: colors.textSecondary,
} as const;

/** The head over a run of log rows: what they are, then their value and RPE columns. */
export function LogHead({
  title,
  value,
  label = false,
  inset = false,
}: LogHeadProps): React.ReactElement {
  return (
    <View
      style={{
        height: LOG_HEAD_HEIGHT,
        flexDirection: "row",
        alignItems: "flex-end",
        gap: 8,
        paddingHorizontal: inset ? 0 : 18,
        paddingBottom: 6,
        borderBottomWidth: 1,
        borderBottomColor: colors.lineOnLight,
      }}
    >
      <Text
        accessibilityRole="header"
        numberOfLines={1}
        style={
          label
            ? { ...column, flex: 1, textAlign: "left", fontSize: 11 }
            : { flex: 1, fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.gunmetal }
        }
      >
        {title}
      </Text>
      <Text numberOfLines={1} style={[column, { minWidth: LOG_VALUE_WIDTH }]}>
        {value ?? ""}
      </Text>
      <Text numberOfLines={1} style={[column, { width: LOG_RPE_WIDTH }]}>
        RPE /10
      </Text>
    </View>
  );
}
