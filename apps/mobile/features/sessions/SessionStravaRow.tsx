import React from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import type { StravaState } from "@sendtally/features/activities";
import { t } from "@sendtally/features/i18n";
import { colors, fonts } from "@sendtally/design/tokens";
import { StatusBanner } from "../../components/StatusBanner";

const STRAVA_ORANGE = "#fc5200";

export type SessionStravaRowProps = { state: StravaState; onPress: () => void };

/** Where a session stands with Strava: posted with View, posting, or an amber banner with Retry when it failed. */
export function SessionStravaRow({
  state,
  onPress,
}: SessionStravaRowProps): React.ReactElement | null {
  if (state.kind === "failed")
    return (
      <StatusBanner
        tone="amber"
        text={t("summary.stravaFailedBanner")}
        action={{ label: t("summary.stravaRetry"), onPress }}
      />
    );
  if (state.kind !== "posted" && state.kind !== "posting") return null;
  return (
    <View style={{ minHeight: 44, flexDirection: "row", alignItems: "center", gap: 10 }}>
      {state.kind === "posting" ? (
        <ActivityIndicator size="small" color={STRAVA_ORANGE} />
      ) : (
        <View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: STRAVA_ORANGE }} />
      )}
      <Text style={{ flex: 1, fontFamily: fonts.sansMedium, fontSize: 15, color: colors.gunmetal }}>
        {state.kind === "posted" ? t("summary.postedToStrava") : t("summary.posting")}
      </Text>
      {state.kind === "posted" && (
        <Pressable
          onPress={onPress}
          accessibilityRole="link"
          accessibilityLabel={t("summary.viewOnStrava")}
          style={{ minHeight: 44, justifyContent: "center", paddingLeft: 12 }}
        >
          <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.azureInk }}>
            {t("common.view")}
          </Text>
        </Pressable>
      )}
    </View>
  );
}
