import React from "react";
import { View } from "react-native";
import type { MixRowVM } from "@sendtally/features/statistics";

/** What was trained as one bar, a slice per row by its share. */
export function MiniMix({ rows }: { rows: readonly MixRowVM[] }): React.ReactElement {
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{
        flexDirection: "row",
        gap: 2,
        width: 92,
        height: 12,
        borderRadius: 3,
        overflow: "hidden",
      }}
    >
      {rows.map((row) => (
        <View key={row.key} style={{ flex: row.share, backgroundColor: row.color }} />
      ))}
    </View>
  );
}
