import React from "react";
import { Text, View } from "react-native";
import type { ProjectBar } from "@sendtally/features/climbs";
import { t } from "@sendtally/features/i18n";
import { colors, fonts } from "@sendtally/design/tokens";

export type ProjectChainProps = {
  bars: readonly ProjectBar[];
  /** Large with dates under each session, for a hero or a panel; small for a card. */
  size?: "small" | "large";
  /** Drawn on the dark hero, in white. */
  onDark?: boolean;
  /** A dashed node after the last session, for the next one. */
  next?: boolean;
};

/** A project's attempts per session as a chain of numbered nodes, the send filled. */
export function ProjectChain({
  bars,
  size = "small",
  onDark = false,
  next = false,
}: ProjectChainProps): React.ReactElement {
  const node = size === "large" ? 36 : 22;
  const ink = onDark ? colors.white : colors.gunmetal;
  const line = onDark ? "rgba(255,255,255,0.6)" : colors.gunmetal;
  const labelled = size === "large";
  const dashed = (key: string, label: string | null, colour: string): React.ReactElement => (
    <View key={key} style={{ alignItems: "center", gap: 6 }}>
      <View
        style={{
          width: node,
          height: node,
          borderRadius: node / 2,
          borderWidth: 2,
          borderStyle: "dashed",
          borderColor: colour,
        }}
      />
      {labelled && label !== null && (
        <Text
          style={{
            fontFamily: fonts.sans,
            fontSize: 12,
            color: onDark ? colors.textOnDarkSecondary : colors.textSecondary,
          }}
        >
          {label}
        </Text>
      )}
    </View>
  );
  if (bars.length === 0) return dashed("none", null, colors.lineOnLightStrong);
  const nodes = bars.map((bar, i) => (
    <View key={`${bar.axisLabel}-${i}`} style={{ alignItems: "center", gap: 6 }}>
      <View
        style={{
          width: node,
          height: node,
          borderRadius: node / 2,
          alignItems: "center",
          justifyContent: "center",
          borderWidth: bar.sent ? 0 : 2,
          borderColor: ink,
          backgroundColor: bar.sent ? colors.fern : onDark ? colors.gunmetal : colors.white,
        }}
      >
        <Text
          style={{
            fontFamily: fonts.sansSemiBold,
            fontSize: size === "large" ? 15 : 11,
            color: bar.sent ? colors.white : ink,
          }}
        >
          {bar.valueLabel}
        </Text>
      </View>
      {labelled && (
        <Text
          style={{
            fontFamily: bar.sent ? fonts.sansSemiBold : fonts.sans,
            fontSize: 12,
            color: onDark ? colors.textOnDarkSecondary : colors.gunmetal,
          }}
        >
          {bar.axisLabel}
        </Text>
      )}
    </View>
  ));
  const all = next ? [...nodes, dashed("next", t("projects.next"), colors.gold)] : nodes;
  return (
    <View
      accessible
      accessibilityLabel={`${t("projects.attemptsPerSession")}: ${bars.map((b) => `${b.axisLabel} ${b.valueLabel}`).join(", ")}`}
      style={{ flexDirection: "row", alignItems: "flex-start" }}
    >
      {all.map((n, i) => (
        <React.Fragment key={i}>
          {i > 0 && (
            <View
              style={{
                width: size === "large" ? 26 : 4,
                height: 1.5,
                marginTop: node / 2,
                marginHorizontal: size === "large" ? -6 : -1,
                backgroundColor: line,
              }}
            />
          )}
          {n}
        </React.Fragment>
      ))}
    </View>
  );
}
