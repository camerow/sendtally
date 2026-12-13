import React from "react";
import { Pressable, Text, View } from "react-native";
import { colors } from "@sendtally/design/tokens";
import { pressRow } from "../lib/press";
import { HangIcon } from "../features/training/components/HangIcon";
import { Label } from "../features/training/components/Label";
import { Title } from "../features/training/components/Title";
import { type } from "../features/training/type";

export type StatTileProps = {
  title: string;
  /** The one number, or the words in its place when there is none yet. */
  value: string;
  /** What the number is. */
  metric: string;
  line?: string | null;
  picture?: React.ReactNode;
  onPress: () => void;
};

/** A stat on a soft tile: its title, its number with its metric, one line and a small chart, opening its page. */
export function StatTile({
  title,
  value,
  metric,
  line,
  picture,
  onPress,
}: StatTileProps): React.ReactElement {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={[title, `${value} ${metric}`, line ?? ""].filter(Boolean).join(", ")}
      style={pressRow({
        flexDirection: "row",
        gap: 12,
        paddingVertical: 14,
        paddingHorizontal: 16,
        borderRadius: 18,
        backgroundColor: colors.surfaceSoft,
      })}
    >
      <View style={{ flex: 1, gap: 6 }}>
        <Title size={18} color={colors.gunmetal}>
          {title}
        </Title>
        <View style={{ flexDirection: "row", alignItems: "baseline", flexWrap: "wrap", gap: 8 }}>
          <Title size={28} color={colors.gunmetal}>
            {value}
          </Title>
          <Label color={colors.gunmetal}>{metric}</Label>
        </View>
        {line != null && line !== "" && (
          <Text
            numberOfLines={2}
            style={[type.mono, { fontSize: 11.5, color: colors.textSecondary }]}
          >
            {line}
          </Text>
        )}
      </View>
      <View style={{ alignItems: "flex-end", justifyContent: "space-between", gap: 10 }}>
        <HangIcon name="forward" color={colors.gunmetal} size={14} strokeWidth={2.2} />
        {picture}
      </View>
    </Pressable>
  );
}
