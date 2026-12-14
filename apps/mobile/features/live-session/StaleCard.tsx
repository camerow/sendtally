import React from "react";
import { Text, View } from "react-native";
import { t } from "@sendtally/features/i18n";
import { colors, fonts, radius } from "@sendtally/design/tokens";
import { Button } from "../training/components/Button";

export type StaleCardProps = {
  /** "Thu 6:02 PM", when the session started. */
  started: string;
  /** "7 climbs, last change at 7:41 PM." */
  detail: string;
  onFinish: () => void;
  onKeepClimbing: () => void;
  onDiscard: () => void;
};

/** A live session gone quiet for hours: finish it at its last change, keep climbing, or discard it. */
export function StaleCard({
  started,
  detail,
  onFinish,
  onKeepClimbing,
  onDiscard,
}: StaleCardProps): React.ReactElement {
  return (
    <View style={{ gap: 12 }}>
      <View
        accessibilityRole="alert"
        style={{
          gap: 12,
          padding: 14,
          borderRadius: radius.cardLg,
          backgroundColor: colors.amberTint,
        }}
      >
        <View style={{ gap: 2 }}>
          <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.amberInk }}>
            {t("tally.stillOpen", { when: started })}
          </Text>
          <Text style={{ fontFamily: fonts.sans, fontSize: 15, color: colors.amberInk }}>
            {detail}
          </Text>
        </View>
        <View style={{ flexDirection: "row", gap: 8 }}>
          <Button
            label={t("tally.finishIt")}
            onPress={onFinish}
            variant="primary"
            style={{ flex: 1 }}
          />
          <Button
            label={t("tally.keepClimbing")}
            onPress={onKeepClimbing}
            variant="outline"
            style={{ flex: 1, backgroundColor: colors.white }}
          />
        </View>
        <Button
          label={t("tally.discardIt")}
          onPress={onDiscard}
          variant="danger"
          height={44}
          style={{ alignSelf: "flex-start", borderWidth: 1.5, borderColor: "rgba(196,48,61,0.4)" }}
        />
      </View>
      <Text style={{ fontFamily: fonts.sans, fontSize: 13.5, color: colors.textSecondary }}>
        {t("tally.staleHint")}
      </Text>
    </View>
  );
}
