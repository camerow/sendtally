import React from "react";
import { Pressable, Text, View } from "react-native";
import { colors, fonts, radius } from "@sendtally/design/tokens";
import { formatNumber, t } from "@sendtally/features/i18n";

export type EffortFieldProps = {
  value: number | null;
  /** The session's Target RPE: captioned in its cell in the grid, ringed as a chip. */
  target?: number;
  onChange: (rpe: number | null) => void;
  /** Two rows of five with captions, one joined row of ten, or ten chips apart as a dock's set has. */
  layout?: "grid" | "row" | "chips";
  /** Over the grid, beside "RPE": "How hard was it?". */
  title?: string;
  /** Read aloud for the group in place of "RPE". */
  label?: string;
  /** Drawn on a dark hero: white numbers, the picked one gold. */
  onDark?: boolean;
};

const RPES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;

const LIGHT = {
  line: colors.lineOnLightStrong,
  rule: colors.lineOnLight,
  cell: colors.white,
  pressed: colors.surfaceSoft,
  text: colors.gunmetal,
  on: colors.gunmetal,
  onText: colors.white,
  onCaption: colors.textOnDarkSecondary,
  caption: colors.textSecondary,
} as const;

const DARK = {
  line: "rgba(255,255,255,0.35)",
  rule: "rgba(255,255,255,0.2)",
  cell: "transparent",
  pressed: "rgba(255,255,255,0.1)",
  text: colors.white,
  on: colors.gold,
  onText: colors.gunmetal,
  onCaption: colors.gunmetal,
  caption: colors.textOnDarkSecondary,
} as const;

const SIZES = {
  grid: { height: 54, font: 18, radius: radius.card },
  row: { height: 48, font: 15, radius: 12 },
  chips: { height: 38, font: 14, radius: 8 },
} as const;

/** RPE 1 to 10, the one picker for every screen: the picked number filled, and a second press clears it. */
export function EffortField({
  value,
  target,
  onChange,
  layout = "grid",
  title,
  label = "RPE",
  onDark = false,
}: EffortFieldProps): React.ReactElement {
  const ink = onDark ? DARK : LIGHT;
  const size = SIZES[layout];
  const apart = layout === "chips";
  const rows = layout === "grid" ? [RPES.slice(0, 5), RPES.slice(5)] : [RPES];
  const caption = (n: number): string | null =>
    layout !== "grid"
      ? null
      : n === target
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
          <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 17, color: ink.text }}>
            {title}
          </Text>
          <Text style={{ fontFamily: fonts.mono, fontSize: 11, color: ink.caption }}>RPE</Text>
        </View>
      )}
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={label}
        style={
          apart
            ? undefined
            : {
                borderRadius: size.radius,
                borderWidth: 1,
                borderColor: ink.line,
                overflow: "hidden",
              }
        }
      >
        {rows.map((row, r) => (
          <View
            key={r}
            style={{
              flexDirection: "row",
              gap: apart ? 4 : 0,
              borderTopWidth: r === 0 ? 0 : 1,
              borderTopColor: ink.rule,
            }}
          >
            {row.map((n, i) => {
              const on = value === n;
              const below = caption(n);
              const ringed = apart && n === target;
              return (
                <Pressable
                  key={n}
                  onPress={() => onChange(on ? null : n)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  accessibilityLabel={below === null ? `RPE ${n}` : `RPE ${n}, ${below}`}
                  style={({ pressed }) => [
                    {
                      flex: 1,
                      minHeight: size.height,
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: on ? ink.on : pressed ? ink.pressed : ink.cell,
                    },
                    apart
                      ? {
                          borderRadius: size.radius,
                          borderWidth: ringed ? 1.5 : 1,
                          borderColor: ringed ? ink.text : ink.line,
                        }
                      : { borderLeftWidth: i === 0 ? 0 : 1, borderLeftColor: ink.rule },
                  ]}
                >
                  <Text
                    style={{
                      fontFamily: fonts.sansSemiBold,
                      fontSize: size.font,
                      color: on ? ink.onText : ink.text,
                    }}
                  >
                    {formatNumber(n)}
                  </Text>
                  {below !== null && (
                    <Text
                      numberOfLines={1}
                      style={{
                        fontFamily: fonts.sans,
                        fontSize: 10,
                        color: on ? ink.onCaption : ink.caption,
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
