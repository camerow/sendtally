import React from "react";
import { Pressable, Text, View } from "react-native";
import { colors } from "@sendtally/design/tokens";
import { pressRow } from "../../../lib/press";
import { HangIcon } from "../components/HangIcon";
import { Label } from "../components/Label";
import { Title } from "../components/Title";
import { type } from "../type";

export type StatsCardProps = {
  title: string;
  /** The one number, or the words in its place when there is none yet. */
  value: string;
  /** What the number is. */
  metric: string;
  line?: string | null;
  picture?: React.ReactNode;
  onPress: () => void;
};

/** One part of training stats: its number with its metric and a small picture, opening its page. */
export function StatsCard({
  title,
  value,
  metric,
  line,
  picture,
  onPress,
}: StatsCardProps): React.ReactElement {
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
        borderWidth: 1,
        borderColor: colors.lineOnLightStrong,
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
