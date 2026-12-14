import React from "react";
import { Text, View } from "react-native";
import { t } from "@sendtally/features/i18n";
import { colors, fonts } from "@sendtally/design/tokens";

export type SessionHeroProps = {
  /** Day, start, length and place, in one line. */
  meta: string;
  name: string;
  rpe: number | null;
  topSend: string | null;
  /** A legacy board row's board, shown as read only. */
  boardLabel?: string | null;
};

/** A climbing session's hero: when and where, its name, its RPE and its top send. */
export function SessionHero({
  meta,
  name,
  rpe,
  topSend,
  boardLabel = null,
}: SessionHeroProps): React.ReactElement {
  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <Text
          style={{
            fontFamily: fonts.mono,
            fontSize: 12,
            letterSpacing: 0.6,
            textTransform: "uppercase",
            color: colors.textOnDarkSecondary,
          }}
        >
          {meta}
        </Text>
        {boardLabel !== null && (
          <View
            style={{
              height: 24,
              paddingHorizontal: 10,
              borderRadius: 12,
              justifyContent: "center",
              backgroundColor: "rgba(255,255,255,0.16)",
            }}
          >
            <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 12, color: colors.white }}>
              {t("sessionDetail.readOnly", { board: boardLabel })}
            </Text>
          </View>
        )}
      </View>
      <Text
        accessibilityRole="header"
        style={{
          fontFamily: fonts.display,
          fontSize: 28,
          letterSpacing: -0.6,
          color: colors.white,
        }}
      >
        {name}
      </Text>
      {(rpe !== null || topSend !== null) && (
        <View style={{ flexDirection: "row", alignItems: "baseline", gap: 26 }}>
          {rpe !== null && (
            <Text style={{ fontFamily: fonts.display, fontSize: 34, color: colors.white }}>
              {`RPE ${rpe}`}
              <Text style={{ fontSize: 20, color: colors.textOnDarkSecondary }}>/10</Text>
            </Text>
          )}
          {topSend !== null && (
            <View style={{ flexDirection: "row", alignItems: "baseline", gap: 8 }}>
              <Text style={{ fontFamily: fonts.display, fontSize: 34, color: colors.white }}>
                {topSend}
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
                {t("sessionDetail.topSend")}
              </Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
}
