import React from "react";
import { Text, View } from "react-native";
import { CIRCUIT_HEX, type CircuitColour } from "@sendtally/features/gyms";
import { colors, fonts } from "@sendtally/design/tokens";

export type GradeTagProps = {
  label: string;
  /** Gold for an open project, soft on dark-free ground. */
  tone?: "dark" | "gold" | "soft";
  /** A circuit climb's colour, which fills the tag in place of its grade. */
  colour?: CircuitColour | undefined;
};

const LOOKS = {
  dark: { box: colors.gunmetal, ink: colors.white },
  gold: { box: colors.gold, ink: colors.gunmetal },
  soft: { box: colors.surfaceSoft, ink: colors.gunmetal },
} as const;

/** A climb's grade as a small tag at the head of its row. */
export function GradeTag({ label, tone = "dark", colour }: GradeTagProps): React.ReactElement {
  const look = LOOKS[tone];
  return (
    <View
      style={{
        minWidth: 34,
        height: 24,
        paddingHorizontal: 7,
        borderRadius: 7,
        alignItems: "center",
        justifyContent: "center",
        alignSelf: "center",
        backgroundColor: colour === undefined ? look.box : CIRCUIT_HEX[colour],
        borderWidth: colour === "white" ? 1 : 0,
        borderColor: colors.lineOnLightStrong,
      }}
    >
      {colour === undefined && (
        <Text
          numberOfLines={1}
          style={{ fontFamily: fonts.sansSemiBold, fontSize: 13, color: look.ink }}
        >
          {label}
        </Text>
      )}
    </View>
  );
}
