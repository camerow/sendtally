import React from "react";
import { Pressable, Text, View } from "react-native";
import { colors } from "@sendtally/design/tokens";
import { pressRow } from "../../../lib/press";
import { HangIcon } from "../components/HangIcon";
import { Title } from "../components/Title";
import { type } from "../type";
import { LibraryIcon } from "./LibraryIcon";
import { libraryTitle } from "./libraryTitle";
import type { LibraryPart } from "./types";

export type LibraryCardProps = {
  part: LibraryPart;
  /** What the user has in it, strongest line first; or with no press, what it is. */
  lines: readonly string[];
  /** Opens its list. Left out, the card only explains. */
  onPress?: () => void;
};

const frame = {
  flexDirection: "row",
  alignItems: "flex-start",
  gap: 14,
  padding: 16,
  borderRadius: 18,
  borderWidth: 1,
  borderColor: colors.lineOnLightStrong,
} as const;

/** One part of the training library: its icon and name, with what is in it or what it is. */
export function LibraryCard({ part, lines, onPress }: LibraryCardProps): React.ReactElement {
  const title = libraryTitle(part);
  const body = (
    <>
      <LibraryIcon part={part} />
      <View style={{ flex: 1, gap: 4 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Title size={21} color={colors.gunmetal} style={{ flex: 1 }}>
            {title}
          </Title>
          {onPress !== undefined && (
            <HangIcon name="forward" color={colors.gunmetal} size={14} strokeWidth={2.2} />
          )}
        </View>
        {lines.map((line, i) => (
          <Text
            key={line}
            style={
              onPress === undefined
                ? [type.body, { fontSize: 14, lineHeight: 20, color: colors.textSecondary }]
                : i === 0
                  ? [type.bodyBold, { fontSize: 14, lineHeight: 20, color: colors.gunmetal }]
                  : [type.mono, { fontSize: 11.5, color: colors.textSecondary }]
            }
          >
            {line}
          </Text>
        ))}
      </View>
    </>
  );
  if (onPress === undefined) return <View style={frame}>{body}</View>;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={[title, ...lines].join(", ")}
      style={pressRow(frame)}
    >
      {body}
    </Pressable>
  );
}
