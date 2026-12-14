import React from "react";
import { Pressable, Text, View } from "react-native";
import { colors, fonts, radius } from "@sendtally/design/tokens";
import { press } from "../lib/press";

export type StatusBannerProps = {
  tone: "amber" | "red";
  text: string;
  action?: { label: string; onPress: () => void };
};

const LOOKS = {
  amber: { box: colors.amberTint, ink: colors.amberInk },
  red: { box: "rgba(196,48,61,0.1)", ink: colors.watermelonInk },
} as const;

/** A status that needs the user: amber for one they can act on, red for what blocks a save. */
export function StatusBanner({ tone, text, action }: StatusBannerProps): React.ReactElement {
  const { box, ink } = LOOKS[tone];
  return (
    <View
      accessibilityRole="alert"
      style={{
        minHeight: 52,
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        paddingLeft: 14,
        paddingRight: action === undefined ? 14 : 4,
        paddingVertical: 8,
        borderRadius: radius.card,
        backgroundColor: box,
      }}
    >
      <Text
        style={{ flex: 1, fontFamily: fonts.sansMedium, fontSize: 14, lineHeight: 20, color: ink }}
      >
        {text}
      </Text>
      {action !== undefined && (
        <Pressable
          onPress={action.onPress}
          accessibilityRole="button"
          style={press({ minHeight: 44, paddingHorizontal: 12, justifyContent: "center" })}
        >
          <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 14, color: ink }}>
            {action.label}
          </Text>
        </Pressable>
      )}
    </View>
  );
}
