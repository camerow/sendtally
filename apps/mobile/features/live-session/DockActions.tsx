import React from "react";
import { Pressable, Text, View } from "react-native";
import { t } from "@sendtally/features/i18n";
import { colors, fonts } from "@sendtally/design/tokens";
import { Icon } from "../../components/Icon";
import { press } from "../../lib/press";

export type DockActionsProps = {
  grade: string;
  /** "2 attempts so far", or none yet for a grade just picked. */
  caption: string;
  onAttempt: () => void;
  onSent: () => void;
  /** Absent for a grade with no climb yet, which has nothing to name. */
  onName?: () => void;
  onMoveOn: () => void;
};

const secondary = {
  flex: 1,
  height: 44,
  borderRadius: 12,
  borderWidth: 1,
  borderColor: colors.lineOnLightStrong,
  backgroundColor: colors.white,
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "center",
  gap: 6,
} as const;

/** The climb on now: its grade and attempts so far, Attempt and Sent, then Name and Move on. */
export function DockActions({
  grade,
  caption,
  onAttempt,
  onSent,
  onName,
  onMoveOn,
}: DockActionsProps): React.ReactElement {
  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <View
          style={{
            paddingHorizontal: 12,
            paddingTop: 6,
            paddingBottom: 4,
            borderRadius: 14,
            backgroundColor: colors.gold,
          }}
        >
          <Text style={{ fontFamily: fonts.display, fontSize: 40, color: colors.gunmetal }}>
            {grade}
          </Text>
        </View>
        <Text style={{ flex: 1, fontFamily: fonts.display, fontSize: 24, color: colors.gunmetal }}>
          {caption}
        </Text>
      </View>
      <View style={{ flexDirection: "row", gap: 10 }}>
        <Pressable
          onPress={onAttempt}
          accessibilityRole="button"
          style={press({
            flex: 1,
            height: 64,
            borderRadius: 18,
            borderWidth: 1.5,
            borderColor: colors.lineOnLightStrong,
            backgroundColor: colors.white,
            alignItems: "center",
            justifyContent: "center",
          })}
        >
          <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 17, color: colors.gunmetal }}>
            {t("tally.attempt")}
          </Text>
        </Pressable>
        <Pressable
          onPress={onSent}
          accessibilityRole="button"
          accessibilityLabel={t("common.sent")}
          style={press({
            flex: 1.4,
            height: 64,
            borderRadius: 18,
            backgroundColor: colors.azureInk,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
          })}
        >
          <Icon name="check" size={22} strokeWidth={2.6} color={colors.white} />
          <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 17, color: colors.white }}>
            {t("common.sent")}
          </Text>
        </Pressable>
      </View>
      <View style={{ flexDirection: "row", gap: 10 }}>
        {onName !== undefined && (
          <Pressable onPress={onName} accessibilityRole="button" style={press(secondary)}>
            <Icon name="pencil" size={16} strokeWidth={1.75} color={colors.gunmetal} />
            <Text
              style={{ fontFamily: fonts.sansSemiBold, fontSize: 14.5, color: colors.gunmetal }}
            >
              {t("tally.name")}
            </Text>
          </Pressable>
        )}
        <Pressable onPress={onMoveOn} accessibilityRole="button" style={press(secondary)}>
          <Icon name="chevron" size={16} strokeWidth={2} color={colors.gunmetal} />
          <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 14.5, color: colors.gunmetal }}>
            {t("tally.moveOn")}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}
