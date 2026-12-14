import React from "react";
import { Pressable, Text, View } from "react-native";
import { colors, fonts, radius } from "@sendtally/design/tokens";
import { pressRow } from "../lib/press";
import { Icon } from "./Icon";

export type StatTileProps = {
  title: string;
  /** The one number, or the words in its place when there is none yet. */
  value?: string;
  /** What the number is, small beside it. */
  metric?: string;
  valueColor?: string;
  line?: React.ReactNode;
  /** A small chart, or the tile's whole body when it has no single number. */
  picture?: React.ReactNode;
  onPress?: () => void;
  /** A grid cell: as tall as its row's tallest, the picture held to the bottom edge. */
  cell?: boolean;
  accessibilityLabel?: string;
};

export const STAT_TILE_HEIGHT = 166;

/** A stat on a soft tile: its title, its number with its metric, a line and a small chart, opening its page. */
export function StatTile({
  title,
  value,
  metric,
  valueColor = colors.gunmetal,
  line,
  picture,
  onPress,
  cell = false,
  accessibilityLabel,
}: StatTileProps): React.ReactElement {
  const spoken =
    accessibilityLabel ??
    [title, [value, metric].filter(Boolean).join(" "), typeof line === "string" ? line : ""]
      .filter(Boolean)
      .join(", ");
  return (
    <Pressable
      onPress={onPress}
      disabled={onPress === undefined}
      accessibilityRole={onPress === undefined ? "summary" : "button"}
      accessibilityLabel={spoken}
      style={pressRow({
        flex: cell ? 1 : undefined,
        minHeight: cell ? STAT_TILE_HEIGHT : undefined,
        gap: 2,
        padding: 14,
        borderRadius: radius.panel,
        backgroundColor: colors.surfaceSoft,
      })}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <Text
          numberOfLines={1}
          style={{ flex: 1, fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.gunmetal }}
        >
          {title}
        </Text>
        {!cell && onPress !== undefined && (
          <Icon name="chevron" size={14} strokeWidth={2} color={colors.gunmetal} />
        )}
      </View>
      {value !== undefined && (
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          style={{
            marginTop: 8,
            fontFamily: fonts.display,
            fontSize: 34,
            lineHeight: 36,
            letterSpacing: -1,
            color: valueColor,
          }}
        >
          {value}
          {metric !== undefined && metric !== "" && (
            <Text
              style={{
                fontFamily: fonts.sansSemiBold,
                fontSize: 14,
                letterSpacing: 0,
                color: colors.gunmetal,
              }}
            >
              {` ${metric}`}
            </Text>
          )}
        </Text>
      )}
      {line !== undefined && line !== null && line !== "" && (
        <Text
          numberOfLines={cell ? 5 : 3}
          style={{
            fontFamily: fonts.sans,
            fontSize: 13,
            lineHeight: 17,
            color: colors.textSecondary,
          }}
        >
          {line}
        </Text>
      )}
      {cell && <View style={{ flex: 1 }} />}
      {picture !== undefined && <View style={{ paddingTop: cell ? 0 : 10 }}>{picture}</View>}
    </Pressable>
  );
}
