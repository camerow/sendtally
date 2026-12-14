import React from "react";
import { Pressable, Text, View } from "react-native";
import { effortWord } from "@sendtally/features/hang";
import { t } from "@sendtally/features/i18n";
import { colors, fonts } from "@sendtally/design/tokens";

export type RpeRowProps = { value: number | null; onChange: (rpe: number | null) => void };

const LEVELS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;

/** RPE 1 to 10 in one row on the dark hero; pressing the picked one again clears it. */
export function RpeRow({ value, onChange }: RpeRowProps): React.ReactElement {
  return (
    <View style={{ gap: 8 }}>
      <View
        style={{ flexDirection: "row", alignItems: "baseline", justifyContent: "space-between" }}
      >
        <Text style={{ fontFamily: fonts.display, fontSize: 24, color: colors.white }}>
          RPE
          <Text style={{ fontSize: 16, color: colors.textOnDarkSecondary }}> /10</Text>
        </Text>
        <Text
          style={{
            fontFamily: fonts.mono,
            fontSize: 11,
            letterSpacing: 0.8,
            textTransform: "uppercase",
            color: colors.textOnDarkSecondary,
          }}
        >
          {value === null ? t("tally.howHard") : `${value} · ${effortWord(value)}`}
        </Text>
      </View>
      <View
        accessibilityRole="adjustable"
        accessibilityLabel="RPE"
        style={{
          flexDirection: "row",
          height: 48,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: "rgba(255,255,255,0.35)",
          overflow: "hidden",
        }}
      >
        {LEVELS.map((n) => {
          const on = n === value;
          return (
            <Pressable
              key={n}
              onPress={() => onChange(on ? null : n)}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              accessibilityLabel={`${n}, ${effortWord(n)}`}
              style={{
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
                borderLeftWidth: n === 1 ? 0 : 1,
                borderLeftColor: "rgba(255,255,255,0.2)",
                backgroundColor: on ? colors.gold : "transparent",
              }}
            >
              <Text
                style={{
                  fontFamily: fonts.sansSemiBold,
                  fontSize: 15,
                  color: on ? colors.gunmetal : colors.white,
                }}
              >
                {n}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Text style={{ fontFamily: fonts.sans, fontSize: 13, color: colors.textOnDarkSecondary }}>
        {t("tally.skipEffort")}
      </Text>
    </View>
  );
}
