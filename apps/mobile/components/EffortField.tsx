import React from "react";
import { Pressable, Text, View } from "react-native";
import { colors, fonts, radius } from "@sendtally/design/tokens";
import { formatNumber, t } from "@sendtally/features/i18n";

export type EffortFieldProps = {
  value: number | null;
  /** The session's Target RPE, captioned in its cell. */
  target?: number;
  onChange: (rpe: number | null) => void;
  /** Two rows of five, or one row of ten where the screen is short. */
  layout?: "grid" | "row";
  /** Over the grid, beside "RPE": "How hard was it?". */
  title?: string;
};

const RPES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;

/** RPE 1 to 10 as one grid: Easy, Target and Max captioned, the picked number filled; a second press clears it. */
export function EffortField({
  value,
  target,
  onChange,
  layout = "grid",
  title,
}: EffortFieldProps): React.ReactElement {
  const rows = layout === "grid" ? [RPES.slice(0, 5), RPES.slice(5)] : [RPES];
  const caption = (n: number): string | null =>
    n === target
      ? t("workouts.rpeTargetShort")
      : n === 1
        ? t("workouts.rpeEasy")
        : n === 10
          ? t("workouts.rpeMax")
          : null;
  return (
    <View style={{ gap: 10 }}>
      {title !== undefined && (
        <View
          style={{ flexDirection: "row", alignItems: "baseline", justifyContent: "space-between" }}
        >
          <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 17, color: colors.gunmetal }}>
            {title}
          </Text>
          <Text style={{ fontFamily: fonts.mono, fontSize: 11, color: colors.textSecondary }}>
            RPE
          </Text>
        </View>
      )}
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel="RPE"
        style={{
          borderRadius: radius.card,
          borderWidth: 1,
          borderColor: colors.lineOnLightStrong,
          overflow: "hidden",
        }}
      >
        {rows.map((row, r) => (
          <View
            key={r}
            style={{
              flexDirection: "row",
              borderTopWidth: r === 0 ? 0 : 1,
              borderTopColor: colors.lineOnLight,
            }}
          >
            {row.map((n, i) => {
              const on = value === n;
              const below = caption(n);
              return (
                <Pressable
                  key={n}
                  onPress={() => onChange(on ? null : n)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  accessibilityLabel={below === null ? `RPE ${n}` : `RPE ${n}, ${below}`}
                  style={({ pressed }) => ({
                    flex: 1,
                    minHeight: layout === "grid" ? 54 : 48,
                    alignItems: "center",
                    justifyContent: "center",
                    borderLeftWidth: i === 0 ? 0 : 1,
                    borderLeftColor: colors.lineOnLight,
                    backgroundColor: on
                      ? colors.gunmetal
                      : pressed
                        ? colors.surfaceSoft
                        : colors.white,
                  })}
                >
                  <Text
                    style={{
                      fontFamily: fonts.sansSemiBold,
                      fontSize: layout === "grid" ? 18 : 15,
                      color: on ? colors.white : colors.gunmetal,
                    }}
                  >
                    {formatNumber(n)}
                  </Text>
                  {below !== null && layout === "grid" && (
                    <Text
                      numberOfLines={1}
                      style={{
                        fontFamily: fonts.sans,
                        fontSize: 10,
                        color: on ? colors.textOnDarkSecondary : colors.textSecondary,
                      }}
                    >
                      {below}
                    </Text>
                  )}
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
}
