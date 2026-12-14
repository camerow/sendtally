import React from "react";
import { Text, View } from "react-native";
import { colors, fonts } from "@sendtally/design/tokens";
import { formatNumber } from "@sendtally/features/i18n";
import { WORKLOAD_EDGES } from "@sendtally/features/statistics";

const LO = 0.5;
const HI = 1.7;

const at = (ratio: number): `${number}%` =>
  `${Math.round(((Math.min(Math.max(ratio, LO), HI) - LO) / (HI - LO)) * 1000) / 10}%`;

/** The sweet spot as a gold run on a track, today's ratio as a dot on it; no dot before there is one. */
export function WorkloadGauge({ ratio }: { ratio: number | null }): React.ReactElement {
  const [from, to] = WORKLOAD_EDGES;
  const edge = (n: number): React.ReactElement => (
    <Text
      style={{
        position: "absolute",
        top: 20,
        left: at(n),
        width: 40,
        marginLeft: -20,
        textAlign: "center",
        fontFamily: fonts.mono,
        fontSize: 11,
        color: colors.textOnDarkSecondary,
      }}
    >
      {formatNumber(n, { minimumFractionDigits: 1 })}
    </Text>
  );
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ height: 38, marginTop: 10 }}
    >
      <View
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 5,
          height: 6,
          borderRadius: 3,
          backgroundColor: colors.lineOnDark,
        }}
      />
      <View
        style={{
          position: "absolute",
          left: at(from),
          width: `${((to - from) / (HI - LO)) * 100}%`,
          top: 5,
          height: 6,
          borderRadius: 3,
          backgroundColor: colors.gold,
          opacity: ratio === null ? 0.3 : 0.45,
        }}
      />
      {ratio !== null && (
        <View
          style={{
            position: "absolute",
            left: at(ratio),
            top: -1,
            width: 18,
            height: 18,
            marginLeft: -9,
            borderRadius: 9,
            borderWidth: 3,
            borderColor: colors.gunmetal,
            backgroundColor: colors.gold,
          }}
        />
      )}
      {edge(from)}
      {edge(to)}
    </View>
  );
}
