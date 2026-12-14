import React from "react";
import { Pressable, Text, View } from "react-native";
import type { ProjectSentVM } from "@sendtally/features/climbs";
import { t } from "@sendtally/features/i18n";
import { colors, fonts } from "@sendtally/design/tokens";
import { press } from "../../lib/press";
import { ProjectChain } from "../climbs/ProjectChain";
import { ClimbDock } from "./ClimbDock";

export type ProjectSentPanelProps = {
  name: string;
  story: ProjectSentVM;
  onUndo: () => void;
  onKeepClimbing: () => void;
};

/** A project sent: the attempts it took over every session, as a chain ending at today. */
export function ProjectSentPanel({
  name,
  story,
  onUndo,
  onKeepClimbing,
}: ProjectSentPanelProps): React.ReactElement {
  return (
    <ClimbDock tone="gold">
      <View
        style={{ flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between" }}
      >
        <Text
          accessibilityRole="header"
          style={{
            fontFamily: fonts.display,
            fontSize: 44,
            letterSpacing: -1,
            color: colors.gunmetal,
          }}
        >
          {t("tally.sentTitle")}
        </Text>
        <Pressable
          onPress={onUndo}
          accessibilityRole="button"
          style={{ minHeight: 44, justifyContent: "center", paddingLeft: 12 }}
        >
          <Text
            style={{
              fontFamily: fonts.sansSemiBold,
              fontSize: 15,
              textDecorationLine: "underline",
              color: colors.gunmetal,
            }}
          >
            {t("tally.undo")}
          </Text>
        </Pressable>
      </View>
      <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.gunmetal }}>
        {`${name} · ${story.attemptsLabel}`}
      </Text>
      <ProjectChain bars={story.bars} size="large" />
      <Pressable
        onPress={onKeepClimbing}
        accessibilityRole="button"
        style={press({
          height: 54,
          borderRadius: 14,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: colors.azureInk,
        })}
      >
        <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 17, color: colors.white }}>
          {t("tally.keepClimbing")}
        </Text>
      </Pressable>
    </ClimbDock>
  );
}
