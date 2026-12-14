import React from "react";
import { Text, View } from "react-native";
import { colors, fonts } from "@sendtally/design/tokens";

export type SessionBarsProps = {
  /** One value a session, oldest first. */
  values: readonly number[];
  /** The value each bar reads as, at its top: the first and the last are labelled. */
  label: (value: number) => string;
  /** A dashed line across, as a workout's Target RPE. */
  target?: number | null;
  /** The top of the scale; the tallest value when not given. */
  max?: number;
  from?: string;
  to?: string;
  /** Read aloud in place of the bars. */
  accessibilityLabel: string;
  /** The latest in gold, as a best set is. */
  goldLast?: boolean;
};

const HEIGHT = 140;
const SHOWN = 12;

/** A bar a session, the newest on the right, with an optional dashed target across them. */
export function SessionBars({
  values,
  label,
  target = null,
  max,
  from,
  to,
  accessibilityLabel,
  goldLast = false,
}: SessionBarsProps): React.ReactElement {
  const shown = values.slice(-SHOWN);
  const top = max ?? Math.max(1, ...shown, target ?? 0);
  const at = (v: number): number => Math.max(4, Math.round((v / top) * HEIGHT));
  const axis = {
    fontFamily: fonts.monoMedium,
    fontSize: 10,
    letterSpacing: 0.8,
    textTransform: "uppercase",
    color: colors.textSecondary,
  } as const;
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
      style={{ gap: 6 }}
    >
      <View style={{ height: HEIGHT + 18, justifyContent: "flex-end" }}>
        {target !== null && (
          <View
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: at(target),
              borderTopWidth: 1.5,
              borderStyle: "dashed",
              borderColor: colors.gunmetal,
            }}
          />
        )}
        <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 10 }}>
          {shown.map((v, i) => {
            const edge = i === 0 || i === shown.length - 1;
            const gold = goldLast && i === shown.length - 1;
            return (
              <View key={i} style={{ flex: 1, alignItems: "center", gap: 4 }}>
                {edge && (
                  <Text
                    style={{ fontFamily: fonts.sansSemiBold, fontSize: 11, color: colors.gunmetal }}
                  >
                    {label(v)}
                  </Text>
                )}
                <View
                  style={{
                    alignSelf: "stretch",
                    height: at(v),
                    borderRadius: 6,
                    backgroundColor: gold ? colors.gold : colors.gunmetal,
                  }}
                />
              </View>
            );
          })}
        </View>
      </View>
      {(from !== undefined || to !== undefined) && (
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <Text style={axis}>{from ?? ""}</Text>
          <Text style={axis}>{to ?? ""}</Text>
        </View>
      )}
    </View>
  );
}
