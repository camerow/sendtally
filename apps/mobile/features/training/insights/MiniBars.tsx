import React from "react";
import { View } from "react-native";
import { colors } from "@sendtally/design/tokens";

const HEIGHT = 40;
const SHOWN = 8;

/** The last few values as small bars, the latest in full ink. */
export function MiniBars({ values }: { values: readonly number[] }): React.ReactElement {
  const shown = values.slice(-SHOWN);
  const most = Math.max(1, ...shown);
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ flexDirection: "row", alignItems: "flex-end", gap: 4, height: HEIGHT }}
    >
      {shown.map((value, i) => (
        <View
          key={i}
          style={{
            width: 8,
            height: Math.max(3, Math.round((value / most) * HEIGHT)),
            borderRadius: 2,
            backgroundColor: i === shown.length - 1 ? colors.gunmetal : colors.lineOnLightStrong,
          }}
        />
      ))}
    </View>
  );
}
