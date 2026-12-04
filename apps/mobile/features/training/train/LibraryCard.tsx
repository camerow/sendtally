import React from "react";
import { Pressable, Text, View } from "react-native";
import { colors } from "@sendtally/design/tokens";
import { pressRow } from "../../../lib/press";
import { HangIcon } from "../components/HangIcon";
import { Title } from "../components/Title";
import { type } from "../type";

export type LibraryCardProps = {
  title: string;
  /** What the user has in it, strongest line first. */
  lines: readonly string[];
  onPress: () => void;
};

/** One part of the training library on Train: its name, what is in it, opening its list. */
export function LibraryCard({ title, lines, onPress }: LibraryCardProps): React.ReactElement {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={[title, ...lines].join(", ")}
      style={pressRow({
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        padding: 18,
        borderRadius: 18,
        borderWidth: 1,
        borderColor: colors.lineOnLightStrong,
      })}
    >
      <View style={{ flex: 1, gap: 6 }}>
        <Title size={24} color={colors.gunmetal}>
          {title}
        </Title>
        {lines.map((line, i) => (
          <Text
            key={line}
            style={
              i === 0
                ? [type.bodyBold, { fontSize: 15, color: colors.gunmetal }]
                : [type.mono, { fontSize: 12, color: colors.textSecondary }]
            }
          >
            {line}
          </Text>
        ))}
      </View>
      <HangIcon name="forward" color={colors.textSecondary} size={16} strokeWidth={2.2} />
    </Pressable>
  );
}
