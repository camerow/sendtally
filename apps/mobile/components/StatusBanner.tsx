import React from "react";
import { Pressable, Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { colors, fonts, radius } from "@sendtally/design/tokens";
import { press } from "../lib/press";

export type StatusBannerProps = {
  /** Amber for a status that needs the user; red only for what blocks a save. */
  tone: "amber" | "red";
  text: string;
  action?: { label: string; onPress: () => void };
};

const TONES = {
  amber: { ink: colors.amberInk, line: colors.amber, fill: colors.amberTint },
  red: { ink: colors.watermelonInk, line: colors.watermelonInk, fill: colors.white },
} as const;

/** A status the user has to act on, with its one action. */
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
        paddingVertical: 10,
        paddingHorizontal: 14,
        borderRadius: radius.card,
        borderWidth: 1,
        borderColor: look.line,
        backgroundColor: look.fill,
      }}
    >
      <Svg width={18} height={18} viewBox="0 0 24 24" fill="none">
        <Path
          d="M12 3.5 2.5 20h19L12 3.5Zm0 6v4.5m0 3v.5"
          stroke={look.ink}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </Svg>
      <Text
        style={{ flex: 1, fontFamily: fonts.sans, fontSize: 14, lineHeight: 20, color: look.ink }}
      >
        {text}
      </Text>
      {action !== undefined && (
        <Pressable
          onPress={action.onPress}
          accessibilityRole="button"
          hitSlop={8}
          style={press({ minHeight: 36, justifyContent: "center" })}
        >
          <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 14, color: look.ink }}>
            {action.label}
          </Text>
        </Pressable>
      )}
    </View>
  );
}
