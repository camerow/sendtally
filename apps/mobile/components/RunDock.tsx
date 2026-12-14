import React from "react";
import { Pressable, Text, View } from "react-native";
import { colors, fonts, radius } from "@sendtally/design/tokens";
import { formatNumber, t } from "@sendtally/features/i18n";
import { HangIcon } from "../features/training/components/HangIcon";
import { IconButton } from "../features/training/components/IconButton";
import { Button } from "../features/training/components/Button";
import { press } from "../lib/press";

export type RunDockProps = {
  /** The set in hand: its exercise, "Set 2 of 4" and the exercise's cue. Absent once nothing is left. */
  set?: { name: string; line: string; cue?: string; onHistory?: () => void };
  /** The set's fields: reps and load, a hold to play, or grades to pick. */
  children?: React.ReactNode;
  /** Ticks the set in hand; a label names it for screen readers. Absent when the body is its own action. */
  tick?: { label: string; onPress: () => void };
  /** Once nothing is left, the dock's one action. */
  finish?: { label: string; onPress: () => void };
  /** The set's RPE, optional, 1 to 10 with the target ringed. */
  rpe?: { value: number | null; target?: number; onChange: (rpe: number | null) => void };
  /** A rest running, as a dark band over the dock. */
  rest?: React.ReactNode;
};

const RPES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;

/** The run's bottom dock: the current set to do and its tick, a rest band over it, Finish when nothing is left. */
export function RunDock({
  set,
  children,
  tick,
  finish,
  rpe,
  rest,
}: RunDockProps): React.ReactElement {
  return (
    <View testID="run-dock">
      {rest}
      <View
        style={{
          gap: 12,
          paddingTop: 16,
          paddingHorizontal: 18,
          paddingBottom: 12,
          borderTopLeftRadius: 22,
          borderTopRightRadius: 22,
          borderTopWidth: 1,
          borderColor: colors.lineOnLight,
          backgroundColor: colors.surfaceSoft,
        }}
      >
        {set !== undefined && (
          <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 8 }}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text
                accessibilityRole="header"
                numberOfLines={1}
                style={{ fontFamily: fonts.displayHeavy, fontSize: 26, color: colors.gunmetal }}
              >
                {set.name}
              </Text>
              <Text
                numberOfLines={1}
                style={{ fontFamily: fonts.sans, fontSize: 13, color: colors.textSecondary }}
              >
                <Text style={{ fontFamily: fonts.sansSemiBold, color: colors.gunmetal }}>
                  {set.line}
                </Text>
                {set.cue === undefined || set.cue === "" ? "" : ` · ${set.cue}`}
              </Text>
            </View>
            {set.onHistory !== undefined && (
              <IconButton
                icon="history"
                label={t("common.historyOf", { name: set.name })}
                onPress={set.onHistory}
                color={colors.gunmetal}
                size={40}
                iconSize={20}
              />
            )}
          </View>
        )}
        {(children !== undefined || tick !== undefined) && (
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <View
              style={{ flex: 1, minWidth: 0, flexDirection: "row", alignItems: "center", gap: 6 }}
            >
              {children}
            </View>
            {tick !== undefined && (
              <Pressable
                onPress={tick.onPress}
                accessibilityRole="button"
                accessibilityLabel={tick.label}
                style={press({
                  width: 84,
                  height: 84,
                  borderRadius: radius.card,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: colors.azureInk,
                })}
              >
                <HangIcon name="check" color={colors.white} size={30} strokeWidth={2.6} />
              </Pressable>
            )}
          </View>
        )}
        {rpe !== undefined && (
          <View style={{ gap: 6 }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
              <Text style={{ fontFamily: fonts.sans, fontSize: 12, color: colors.textSecondary }}>
                <Text style={{ fontFamily: fonts.sansSemiBold, color: colors.gunmetal }}>
                  {t("workouts.rpeThisSet")}
                </Text>{" "}
                {t("common.optional")}
              </Text>
              {rpe.target !== undefined && (
                <Text style={{ fontFamily: fonts.mono, fontSize: 12, color: colors.textSecondary }}>
                  {t("workouts.rpeTarget", { n: formatNumber(rpe.target) })}
                </Text>
              )}
            </View>
            <View
              accessibilityRole="radiogroup"
              accessibilityLabel={t("workouts.rpeThisSet")}
              style={{ flexDirection: "row", gap: 4 }}
            >
              {RPES.map((n) => {
                const on = rpe.value === n;
                const ringed = rpe.target === n;
                return (
                  <Pressable
                    key={n}
                    onPress={() => rpe.onChange(on ? null : n)}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: on }}
                    accessibilityLabel={`RPE ${n}`}
                    style={press({
                      flex: 1,
                      height: 38,
                      alignItems: "center",
                      justifyContent: "center",
                      borderRadius: 8,
                      borderWidth: ringed ? 1.5 : 1,
                      borderColor: ringed ? colors.gunmetal : colors.lineOnLightStrong,
                      backgroundColor: on ? colors.gunmetal : colors.white,
                    })}
                  >
                    <Text
                      style={{
                        fontFamily: fonts.sansSemiBold,
                        fontSize: 14,
                        color: on ? colors.white : colors.gunmetal,
                      }}
                    >
                      {formatNumber(n)}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}
        {finish !== undefined && (
          <Button label={finish.label} onPress={finish.onPress} variant="primary" height={56} />
        )}
      </View>
    </View>
  );
}
