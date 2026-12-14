import React from "react";
import { Pressable, Text, View } from "react-native";
import type { CircuitColour } from "@sendtally/features/gyms";
import { colors, fonts } from "@sendtally/design/tokens";
import { pressRow } from "../../lib/press";
import { ClimbMark, type ClimbMarkKind } from "./ClimbMark";
import { GradeTag } from "./GradeTag";

export type ClimbLineProps = {
  mark: ClimbMarkKind;
  gradeLabel: string;
  gradeTone?: "dark" | "gold" | "soft";
  colour?: CircuitColour | undefined;
  name?: string;
  /** After the name, as a Project pill. */
  pill?: React.ReactNode;
  /** How it went: "Flash", "Sent, attempt 3", "4 attempts". */
  how?: string;
  /** A link before how it went, as Resume or Undo. */
  action?: { label: string; onPress: () => void };
  onPress?: () => void;
  /** Washed gold: the climb just changed, or the one acted on. */
  highlighted?: boolean;
  /** Under the row, as a circuit's laps. */
  children?: React.ReactNode;
  first?: boolean;
  minHeight?: number;
};

/** One climb as a single row: its mark, grade, name, and how it went. */
export function ClimbLine({
  mark,
  gradeLabel,
  gradeTone = "dark",
  colour,
  name = "",
  pill,
  how = "",
  action,
  onPress,
  highlighted = false,
  children,
  first = false,
  minHeight = 44,
}: ClimbLineProps): React.ReactElement {
  return (
    <View
      style={{
        borderTopWidth: first || highlighted ? 0 : 1,
        borderTopColor: colors.lineOnLight,
        marginHorizontal: highlighted ? -18 : 0,
        paddingHorizontal: highlighted ? 18 : 0,
        backgroundColor: highlighted ? colors.surfaceSelected : "transparent",
      }}
    >
      <Pressable
        onPress={onPress}
        disabled={onPress === undefined}
        accessibilityRole={onPress === undefined ? "text" : "button"}
        accessibilityState={{ selected: highlighted }}
        accessibilityLabel={[gradeLabel, name, how].filter((p) => p !== "").join(", ")}
        style={pressRow({ minHeight, flexDirection: "row", alignItems: "center", gap: 10 })}
      >
        <ClimbMark kind={mark} />
        <View style={{ width: 52 }}>
          <View style={{ alignSelf: "flex-start" }}>
            <GradeTag label={gradeLabel} tone={gradeTone} colour={colour} />
          </View>
        </View>
        <View style={{ flex: 1, minWidth: 0, flexDirection: "row", alignItems: "center", gap: 8 }}>
          {name !== "" && (
            <Text
              numberOfLines={1}
              style={{
                flexShrink: 1,
                fontFamily: fonts.sansSemiBold,
                fontSize: 15,
                color: colors.gunmetal,
              }}
            >
              {name}
            </Text>
          )}
          {pill}
        </View>
        {action !== undefined && (
          <Pressable
            onPress={action.onPress}
            accessibilityRole="button"
            hitSlop={6}
            style={{ minHeight: 44, justifyContent: "center", paddingHorizontal: 6 }}
          >
            <Text
              style={{ fontFamily: fonts.sansSemiBold, fontSize: 13.5, color: colors.azureInk }}
            >
              {action.label}
            </Text>
          </Pressable>
        )}
        {how !== "" && (
          <Text style={{ fontFamily: fonts.sans, fontSize: 13.5, color: colors.textSecondary }}>
            {how}
          </Text>
        )}
      </Pressable>
      {children !== undefined && (
        <View style={{ paddingLeft: 92, paddingBottom: 10 }}>{children}</View>
      )}
    </View>
  );
}
