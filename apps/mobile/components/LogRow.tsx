import React from "react";
import { Pressable, Text, View, type TextStyle } from "react-native";
import { colors, fonts } from "@sendtally/design/tokens";
import { formatNumber } from "@sendtally/features/i18n";
import { DayColumn } from "../features/sessions/SessionRowParts";
import { pressRow } from "../lib/press";
import { Icon } from "./Icon";

export type LogRowProps = {
  weekday: string;
  day: string | number;
  title: string;
  /** Beside the title, such as the Strava mark. */
  titleMark?: React.ReactNode;
  /** One quiet line under the title: where, how long, how many. */
  sub?: string;
  /** Under the sub-line: a block tag, the session's tags. */
  children?: React.ReactNode;
  /** The one value the row stands for, such as a session's top grade. */
  value?: string | null;
  /** Its RPE, in the last column; a dash when it was not rated. */
  rpe?: number | null;
  onPress: () => void;
  accessibilityLabel: string;
  /** Takes the place of the RPE column: a remove control in a composer. */
  trailing?: React.ReactNode;
  inset?: boolean;
  divider?: boolean;
};

export const LOG_VALUE_WIDTH = 60;
/** Wide enough for its head, "RPE /10" in the label voice, on one line. */
export const LOG_RPE_WIDTH = 54;

/**
 * Every row of a log, training or climbing, on one grid: the day, the name over its sub-line,
 * one value, and the RPE.
 */
export function LogRow({
  weekday,
  day,
  title,
  titleMark,
  sub,
  children,
  value = null,
  rpe,
  onPress,
  accessibilityLabel,
  trailing,
  inset = false,
  divider = true,
}: LogRowProps): React.ReactElement {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={pressRow({
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        paddingVertical: 11,
        paddingHorizontal: inset ? 0 : 18,
        borderBottomWidth: divider ? 1 : 0,
        borderBottomColor: colors.lineOnLightSoft,
      })}
    >
      <DayColumn weekday={weekday} day={day} />
      <View style={{ flex: 1, gap: 3 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <Text numberOfLines={1} style={{ flexShrink: 1, ...rowTitle }}>
            {title}
          </Text>
          {titleMark}
        </View>
        {sub !== undefined && sub !== "" && (
          <Text numberOfLines={1} style={rowMeta}>
            {sub}
          </Text>
        )}
        {children}
      </View>
      <Text numberOfLines={1} style={[valueText, { width: LOG_VALUE_WIDTH }]}>
        {value ?? ""}
      </Text>
      {trailing ??
        (rpe === undefined ? (
          <View style={{ width: LOG_RPE_WIDTH, alignItems: "flex-end" }}>
            <Icon name="chevron" size={12} strokeWidth={2} color={colors.textFaint} />
          </View>
        ) : (
          <Text
            style={[
              valueText,
              { width: LOG_RPE_WIDTH, color: rpe === null ? colors.textFaint : colors.gunmetal },
            ]}
          >
            {rpe === null ? "–" : formatNumber(rpe)}
          </Text>
        ))}
    </Pressable>
  );
}

export const rowTitle = {
  fontFamily: fonts.sansSemiBold,
  fontSize: 15,
  lineHeight: 19,
  color: colors.gunmetal,
} as const;

export const rowMeta = {
  fontFamily: fonts.mono,
  fontSize: 11,
  lineHeight: 14,
  color: colors.textSecondary,
} as const;

const valueText: TextStyle = {
  fontFamily: fonts.monoSemiBold,
  fontSize: 15,
  lineHeight: 19,
  textAlign: "right",
  color: colors.gunmetal,
  fontVariant: ["tabular-nums"],
};
