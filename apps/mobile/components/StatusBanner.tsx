import React from "react";
import { Pressable, Text, View } from "react-native";
import { colors, fonts, radius } from "@sendtally/design/tokens";
import { press } from "../lib/press";
import { Icon } from "./Icon";
import type { StatusAction } from "./types";

export type StatusBannerProps = {
  /** Amber for a status that needs the user; red only for what blocks a save. */
  tone: "amber" | "red";
  text: string;
  action?: StatusAction;
};

const TONES = {
  amber: { fill: colors.amberFill, ink: colors.amberInk, mark: colors.amber },
  red: { fill: "rgba(232,72,85,0.12)", ink: colors.watermelonInk, mark: colors.watermelonInk },
} as const;

/** A line that needs the user, with what to do about it at its trailing edge. */
export function StatusBanner({ tone, text, action }: StatusBannerProps): React.ReactElement {
  const look = TONES[tone];
  return (
    <View
      accessibilityRole="alert"
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        minHeight: 52,
        paddingLeft: 14,
        paddingRight: action === undefined ? 14 : 4,
        paddingVertical: 8,
        borderRadius: radius.card,
        backgroundColor: look.fill,
      }}
    >
      <Icon name="alert" size={18} strokeWidth={2} color={look.mark} />
      <Text
        style={{
          flex: 1,
          fontFamily: fonts.sansMedium,
          fontSize: 14,
          lineHeight: 20,
          color: look.ink,
        }}
      >
        {text}
      </Text>
      {action !== undefined && (
        <Pressable
          onPress={action.onPress}
          accessibilityRole="button"
          style={press({ minHeight: 44, paddingHorizontal: 10, justifyContent: "center" })}
        >
          <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 15, color: look.ink }}>
            {action.label}
          </Text>
        </Pressable>
      )}
    </View>
  );
}
