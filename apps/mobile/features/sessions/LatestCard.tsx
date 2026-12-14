import React from "react";
import { Pressable, Text, View } from "react-native";
import type { SessionRow } from "@sendtally/api-client";
import type { CalendarDate } from "@sendtally/core/hang";
import { colors, fonts, radius } from "@sendtally/design/tokens";
import { shortDate } from "@sendtally/features/hang";
import { t } from "@sendtally/features/i18n";
import {
  durationLabel,
  isUnscored,
  sessionGradeLabels,
  sessionMinutes,
  sessionTallyLabel,
  sessionTitle,
} from "@sendtally/features/sessions";
import { useDisplayScales } from "@sendtally/features/settings";
import { climbDate } from "@sendtally/features/training";
import { pressRow } from "../../lib/press";

export type LatestCardProps = { session: SessionRow; today: CalendarDate; onPress: () => void };

const label = {
  fontFamily: fonts.monoMedium,
  fontSize: 11,
  letterSpacing: 0.88,
  textTransform: "uppercase",
  color: colors.textSecondary,
} as const;

/** The newest session as a card: when and how long, its RPE, its name and what it reached. */
export function LatestCard({ session, today, onPress }: LatestCardProps): React.ReactElement {
  const scales = useDisplayScales();
  const date = climbDate(session);
  const minutes = sessionMinutes(session);
  const when = [
    date === today ? t("training.today") : shortDate(date),
    minutes > 0 ? durationLabel(minutes) : "",
  ]
    .filter((p) => p !== "")
    .join(" · ");
  const title = sessionTitle(session);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${when}`}
      style={pressRow({
        gap: 6,
        padding: 16,
        borderRadius: radius.cardLg,
        borderWidth: 1,
        borderColor: colors.lineOnLightStrong,
        backgroundColor: colors.white,
      })}
    >
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        <Text style={[label, { flex: 1 }]}>{when}</Text>
        {!isUnscored(session) && (
          <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.gunmetal }}>
            {t("common.effortValue", { n: session.rpe })}
          </Text>
        )}
      </View>
      <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 18, color: colors.gunmetal }}>
        {title}
      </Text>
      <Text style={{ fontFamily: fonts.sans, fontSize: 14, color: colors.textSecondary }}>
        {sessionTallyLabel(session, scales, false)}
      </Text>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6, marginTop: 4 }}>
        {sessionGradeLabels(session, scales).map((g) => (
          <View
            key={g.label}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              paddingHorizontal: 10,
              paddingVertical: 3,
              borderRadius: radius.pill,
              backgroundColor: colors.surfaceSoft,
            }}
          >
            <View
              style={{
                width: 8,
                height: 8,
                borderRadius: 4,
                borderWidth: 1.5,
                borderColor: colors.fern,
                backgroundColor: g.kind === "sent" ? colors.fern : "transparent",
              }}
            />
            <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.gunmetal }}>
              {g.label}
            </Text>
          </View>
        ))}
      </View>
    </Pressable>
  );
}
