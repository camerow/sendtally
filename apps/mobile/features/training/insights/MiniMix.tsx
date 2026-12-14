import React from "react";
import { View } from "react-native";
import type { MixRowVM } from "@sendtally/features/statistics";

/** What was trained as one bar across the tile, a slice per row by its share. */
export function MiniMix({ rows }: { rows: readonly MixRowVM[] }): React.ReactElement {
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ flexDirection: "row", gap: 3, height: 10 }}
    >
      {rows.map((row) => (
        <View
          key={row.key}
          style={{ flex: row.share, borderRadius: 3, backgroundColor: row.color }}
        />
      ))}
    </View>
  );
}
