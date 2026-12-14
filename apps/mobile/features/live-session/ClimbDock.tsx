import React from "react";
import { Text, View } from "react-native";
import { colors, fonts } from "@sendtally/design/tokens";

export type ClimbDockProps = {
  /** "First climb" or "Next climb" over the grades; none over a climb on now. */
  title?: string;
  /** Right of the title, as the discipline switch. */
  aside?: React.ReactNode;
  children: React.ReactNode;
  tone?: "soft" | "gold";
};

/** The live session's bottom dock: what the climber does next, one thumb away. */
export function ClimbDock({
  title,
  aside,
  children,
  tone = "soft",
}: ClimbDockProps): React.ReactElement {
  return (
    <View
      style={{
        gap: 12,
        paddingTop: 16,
        paddingHorizontal: 18,
        paddingBottom: 10,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        borderTopWidth: tone === "soft" ? 1 : 0,
        borderColor: colors.lineOnLight,
        backgroundColor: tone === "soft" ? colors.surfaceSoft : colors.gold,
      }}
    >
      {(title !== undefined || aside !== undefined) && (
        <View
          style={{
            minHeight: 32,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 17, color: colors.gunmetal }}>
            {title}
          </Text>
          {aside}
        </View>
      )}
      {children}
    </View>
  );
}
