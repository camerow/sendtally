import React from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";
import { colors } from "@sendtally/design/tokens";

export type DarkBandProps = {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
};

/** The gunmetal hero at the top of a page, full bleed, holding what the page is about. */
export function DarkBand({ children, style }: DarkBandProps): React.ReactElement {
  return (
    <View
      style={[
        {
          gap: 8,
          paddingHorizontal: 18,
          paddingTop: 14,
          paddingBottom: 18,
          backgroundColor: colors.gunmetal,
          overflow: "hidden",
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}
