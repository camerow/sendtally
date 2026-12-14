import React from "react";
import { View } from "react-native";
import { colors } from "@sendtally/design/tokens";

const HEIGHT = 34;
const SHOWN = 8;

/** The last few values as bars across the tile, the latest in gold. */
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
            flex: 1,
            height: Math.max(2, Math.round((value / most) * HEIGHT)),
            borderRadius: 3,
            backgroundColor: i === shown.length - 1 ? colors.gold : colors.gunmetal,
          }}
        />
      ))}
    </View>
  );
}
