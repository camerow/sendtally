import { router } from "expo-router";
import React from "react";
import { Pressable, Text, View } from "react-native";
import type { ProjectListItem } from "@sendtally/features/climbs";
import { dateLabel, summaryGradeLabel } from "@sendtally/features/climbs";
import { disciplineLabel } from "@sendtally/features/log-session";
import { useDisplayScales } from "@sendtally/features/settings";
import { t } from "@sendtally/features/i18n";
import { colors, fonts, radius } from "@sendtally/design/tokens";
import { pressRow, press } from "../../lib/press";
import { attemptProject } from "../live-session/attemptProject";
import { ClimbMark } from "./ClimbMark";
import { GradeTag } from "./GradeTag";
import { ProjectChain } from "./ProjectChain";

/** A project as a card: grade, name, attempts over sessions as a chain, and Attempt while open. */
export function ProjectCard({ item }: { item: ProjectListItem }): React.ReactElement {
  const scales = useDisplayScales();
  const { climb, bars } = item;
  const sent = climb.sent_at !== null;
  const tried = climb.sessions > 0;
  const today = sent && climb.sent_at?.slice(0, 10) === new Date().toISOString().slice(0, 10);
  return (
    <Pressable
      onPress={() => router.push({ pathname: "/climb/[id]", params: { id: climb.id } })}
      accessibilityRole="button"
      accessibilityLabel={climb.name}
      style={pressRow({
        gap: 14,
        padding: 16,
        borderRadius: radius.cardLg,
        borderWidth: 1,
        borderColor: colors.lineOnLightStrong,
        backgroundColor: colors.white,
      })}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        {sent && <ClimbMark kind="sent" />}
        <GradeTag label={summaryGradeLabel(climb, scales)} tone={sent ? "dark" : "gold"} />
        <Text
          numberOfLines={1}
          style={{ flex: 1, fontFamily: fonts.display, fontSize: 20, color: colors.gunmetal }}
        >
          {climb.name}
        </Text>
        {sent && climb.sent_at !== null && (
          <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 13.5, color: colors.fern }}>
            {today
              ? t("tally.sentToday")
              : t("projects.sentOn", { date: dateLabel(climb.sent_at) })}
          </Text>
        )}
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <View style={{ flexShrink: tried ? 0 : 1, gap: 2 }}>
          <Text
            numberOfLines={1}
            style={{ fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.gunmetal }}
          >
            {tried
              ? t("logSession.attemptCount", { count: climb.attempts })
              : t("projects.notAttemptedYet")}
          </Text>
          <Text
            numberOfLines={1}
            style={{ fontFamily: fonts.sans, fontSize: 13, color: colors.textSecondary }}
          >
            {tried
              ? t("sessions.sessionCount", { count: climb.sessions })
              : [disciplineLabel(climb.discipline), climb.area?.name]
                  .filter((p) => p !== undefined)
                  .join(" · ")}
          </Text>
        </View>
        <View
          style={{
            flex: 1,
            minWidth: 22,
            flexDirection: "row",
            justifyContent: "flex-end",
            overflow: "hidden",
          }}
        >
          <ProjectChain bars={bars} />
        </View>
        {!sent && (
          <Pressable
            onPress={() => attemptProject(climb.id)}
            accessibilityRole="button"
            accessibilityLabel={`${t("tally.attempt")}, ${climb.name}`}
            style={press({
              height: 40,
              paddingHorizontal: 12,
              borderRadius: 10,
              borderWidth: 1,
              borderColor: colors.lineOnLightStrong,
              justifyContent: "center",
            })}
          >
            <Text
              style={{ fontFamily: fonts.sansSemiBold, fontSize: 14.5, color: colors.azureInk }}
            >
              {t("tally.attempt")}
            </Text>
          </Pressable>
        )}
      </View>
    </Pressable>
  );
}
