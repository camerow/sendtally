import React from "react";
import { Pressable, Text, View } from "react-native";
import { colors, fonts } from "@sendtally/design/tokens";
import { pressRow } from "../../../lib/press";

export type ExerciseLineProps = {
  name: string;
  /** This session's work, resolved: "4 sets × 5 reps · 15 kg". */
  lines: readonly string[];
  /** A quiet note under the work, such as its cue. */
  note?: string;
  /** "Rest 3:00", at the trailing edge. */
  trailing?: React.ReactNode;
  /** Opens the exercise's page, where its History is. */
  onPress?: () => void;
  muted?: boolean;
};

/** One exercise on a workout's page, flat: its name, the work it asks this session, and its rest. */
export function ExerciseLine({
  name,
  lines,
  note,
  trailing,
  onPress,
  muted = false,
}: ExerciseLineProps): React.ReactElement {
  return (
    <Pressable
      onPress={onPress}
      disabled={onPress === undefined}
      accessibilityRole={onPress === undefined ? undefined : "button"}
      accessibilityLabel={[name, ...lines, note, typeof trailing === "string" ? trailing : ""]
        .filter(Boolean)
        .join(", ")}
      style={pressRow({
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: colors.lineOnLightSoft,
      })}
    >
      <View style={{ flex: 1, gap: 2 }}>
        <Text
          style={{
            fontFamily: fonts.sansSemiBold,
            fontSize: 16,
            color: muted ? colors.textSecondary : colors.gunmetal,
          }}
        >
          {name}
        </Text>
        {lines.map((line, i) => (
          <Text
            key={i}
            style={{
              fontFamily: fonts.sans,
              fontSize: 14,
              lineHeight: 19,
              color: muted ? colors.textSecondary : colors.gunmetal,
            }}
          >
            {line}
          </Text>
        ))}
        {note !== undefined && note !== "" && (
          <Text style={{ fontFamily: fonts.sans, fontSize: 13, color: colors.textSecondary }}>
            {note}
          </Text>
        )}
      </View>
      {typeof trailing === "string" ? (
        <Text style={{ fontFamily: fonts.sans, fontSize: 13, color: colors.textSecondary }}>
          {trailing}
        </Text>
      ) : (
        trailing
      )}
    </Pressable>
  );
}
