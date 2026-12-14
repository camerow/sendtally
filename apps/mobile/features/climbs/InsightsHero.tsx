import React from "react";
import { Text, View } from "react-native";
import { colors, fonts } from "@sendtally/design/tokens";
import { t } from "@sendtally/features/i18n";
import { DarkBand } from "../../components/DarkBand";
import { Label } from "../training/components/Label";

export type InsightsHeroProps = {
  control: React.ReactNode;
  hardest: { gradeLabel: string; name: string | null; dateLabel: string } | null;
};

/** Climbing Stats' hero: the range control, then the hardest send in range and when. */
export function InsightsHero({ control, hardest }: InsightsHeroProps): React.ReactElement {
  return (
    <DarkBand style={{ gap: 14 }}>
      {control}
      {hardest !== null && (
        <View
          accessible
          accessibilityLabel={`${t("climbs.hardestSend")}: ${[hardest.gradeLabel, hardest.name, hardest.dateLabel].filter(Boolean).join(", ")}`}
          style={{ flexDirection: "row", alignItems: "flex-end", gap: 14 }}
        >
          <Text
            style={{
              fontFamily: fonts.display,
              fontSize: 56,
              lineHeight: 56,
              letterSpacing: -1.5,
              color: colors.white,
            }}
          >
            {hardest.gradeLabel}
          </Text>
          <View style={{ flex: 1, gap: 2, paddingBottom: 6 }}>
            <Label small color={colors.textOnDarkSecondary}>
              {t("climbs.hardestSend")}
            </Label>
            <Text
              numberOfLines={1}
              style={{ fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.gold }}
            >
              {[hardest.name, hardest.dateLabel].filter(Boolean).join(", ")}
            </Text>
          </View>
        </View>
      )}
    </DarkBand>
  );
}
