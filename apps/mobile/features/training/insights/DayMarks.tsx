import React from "react";
import { View } from "react-native";
import { colors } from "@sendtally/design/tokens";

/** The last seven buckets as dots, filled where something was done, the latest in gold. */
export function DayMarks({ on }: { on: readonly boolean[] }): React.ReactElement {
  const shown = on.slice(-7);
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{
        height: 34,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      {shown.map((done, i) => {
        const fill = i === shown.length - 1 ? colors.gold : colors.gunmetal;
        return (
          <View
            key={i}
            style={{
              width: 14,
              height: 14,
              borderRadius: 7,
              borderWidth: 1.5,
              borderColor: done ? fill : colors.lineOnLightStrong,
              backgroundColor: done ? fill : "transparent",
            }}
          />
        );
      })}
    </View>
  );
}
