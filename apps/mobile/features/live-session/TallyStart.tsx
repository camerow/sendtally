import { router } from "expo-router";
import React from "react";
import { Pressable, Text, View } from "react-native";
import type { ClimbSummary } from "@sendtally/api-client";
import type { LastTimeHereVM } from "@sendtally/features/log-session";
import { summaryGradeLabel } from "@sendtally/features/climbs";
import { useDisplayScales } from "@sendtally/features/settings";
import { t } from "@sendtally/features/i18n";
import { colors, fonts, radius } from "@sendtally/design/tokens";
import { Icon } from "../../components/Icon";
import { pressRow } from "../../lib/press";
import { projectMetaLabel } from "@sendtally/features/climbs";
import { ClimbMark } from "../climbs/ClimbMark";
import { GradeTag } from "../climbs/GradeTag";
import { Label } from "../training/components/Label";

export type TallyStartProps = {
  projects: readonly ClimbSummary[];
  last: LastTimeHereVM | null;
  onAttempt: (climb: ClimbSummary) => void;
};

/** Before the first climb: where it will land, the open projects at this gym, and last time here. */
export function TallyStart({ projects, last, onAttempt }: TallyStartProps): React.ReactElement {
  const scales = useDisplayScales();
  return (
    <View style={{ gap: 18 }}>
      <View
        style={{
          minHeight: 44,
          flexDirection: "row",
          alignItems: "center",
          gap: 10,
          borderBottomWidth: 1,
          borderStyle: "dashed",
          borderBottomColor: colors.lineOnLightStrong,
        }}
      >
        <ClimbMark kind="empty" />
        <Text style={{ fontFamily: fonts.sans, fontSize: 15, color: colors.textSecondary }}>
          {t("tally.firstClimbLands")}
        </Text>
      </View>
      {projects.length > 0 && (
        <View>
          <Label color={colors.textSecondary}>{t("tally.openProjects")}</Label>
          {projects.map((climb) => (
            <View
              key={climb.id}
              style={{
                minHeight: 56,
                flexDirection: "row",
                alignItems: "center",
                gap: 10,
                borderTopWidth: 1,
                borderTopColor: colors.lineOnLight,
              }}
            >
              <ClimbMark kind="empty" />
              <View style={{ width: 52 }}>
                <View style={{ alignSelf: "flex-start" }}>
                  <GradeTag label={summaryGradeLabel(climb, scales)} tone="gold" />
                </View>
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text
                  numberOfLines={1}
                  style={{ fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.gunmetal }}
                >
                  {climb.name}
                </Text>
                <Text style={{ fontFamily: fonts.sans, fontSize: 13, color: colors.textSecondary }}>
                  {projectMetaLabel(climb)}
                </Text>
              </View>
              <Pressable
                onPress={() => onAttempt(climb)}
                accessibilityRole="button"
                accessibilityLabel={`${t("tally.attempt")}, ${climb.name}`}
                style={{ minHeight: 44, justifyContent: "center", paddingLeft: 12 }}
              >
                <Text
                  style={{ fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.azureInk }}
                >
                  {t("tally.attempt")}
                </Text>
              </Pressable>
            </View>
          ))}
        </View>
      )}
      {last !== null && (
        <Pressable
          onPress={() =>
            router.push({
              pathname: "/session/[fingerprint]",
              params: { fingerprint: last.fingerprint },
            })
          }
          accessibilityRole="button"
          style={pressRow({
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
            padding: 14,
            borderRadius: radius.card,
            backgroundColor: colors.surfaceSoft,
          })}
        >
          <View style={{ flex: 1, gap: 4 }}>
            <Label color={colors.textSecondary}>{t("tally.lastTimeHere")}</Label>
            <Text style={{ fontFamily: fonts.sansMedium, fontSize: 15, color: colors.gunmetal }}>
              {last.label}
            </Text>
          </View>
          <Icon name="chevron" size={14} strokeWidth={2} color={colors.textSecondary} />
        </Pressable>
      )}
    </View>
  );
}
