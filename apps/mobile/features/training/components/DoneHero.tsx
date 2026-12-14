import React from "react";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts } from "@sendtally/design/tokens";
import { t } from "@sendtally/features/i18n";
import { ON_DARK_LINE, ON_DARK_MUTED } from "@sendtally/features/workouts";
import { BackButton } from "../../../components/BackButton";
import { DarkBand } from "../../../components/DarkBand";
import { DarkBar } from "../../../components/FloatingBar";
import { press } from "../../../lib/press";

export type DoneHeroProps = {
  /** "{title}, done." */
  title: string;
  /** Date, start and length: "Fri, Dec 11 · 6:14 PM · 47 min". */
  meta: string;
  /** Back to the run, or back a screen. */
  back?: { label: string; onPress: () => void };
  /** Opens the start and length to edit, beside the meta line. */
  onEdit?: () => void;
  /** The headline number, "5 × 17.5 kg". */
  headline?: string | null;
  /** Editing: the title alone with the date beside it, the band short. */
  compact?: boolean;
  /** Top right, such as the finished workout's actions. */
  action?: React.ReactNode;
  /** Under a rule, such as the block's progress. */
  children?: React.ReactNode;
};

/** The dark band on top of a finished workout, in its review and on its summary. */
export function DoneHero({
  title,
  meta,
  back,
  onEdit,
  headline,
  compact = false,
  action,
  children,
}: DoneHeroProps): React.ReactElement {
  const { top } = useSafeAreaInsets();
  return (
    <DarkBand style={{ gap: 10, paddingTop: top + 12, paddingBottom: compact ? 16 : 20 }}>
      {!compact && (back !== undefined || action !== undefined) && (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            minHeight: 40,
          }}
        >
          {back !== undefined ? (
            <DarkBar.Provider value>
              <BackButton label={back.label} onPress={back.onPress} />
            </DarkBar.Provider>
          ) : (
            <View />
          )}
          {action}
        </View>
      )}
      {compact ? (
        <View
          style={{
            flexDirection: "row",
            alignItems: "baseline",
            justifyContent: "space-between",
            gap: 10,
          }}
        >
          <Text
            accessibilityRole="header"
            style={{
              flexShrink: 1,
              fontFamily: fonts.displayHeavy,
              fontSize: 24,
              color: colors.white,
            }}
          >
            {title}
          </Text>
          <Text style={{ fontFamily: fonts.sans, fontSize: 13, color: ON_DARK_MUTED }}>{meta}</Text>
        </View>
      ) : (
        <>
          <View
            style={{ flexDirection: "row", alignItems: "center", flexWrap: "wrap", columnGap: 10 }}
          >
            <Text
              style={{
                fontFamily: fonts.mono,
                fontSize: 11,
                letterSpacing: 0.88,
                textTransform: "uppercase",
                color: ON_DARK_MUTED,
              }}
            >
              {meta}
            </Text>
            {onEdit !== undefined && (
              <Pressable
                onPress={onEdit}
                accessibilityRole="button"
                hitSlop={10}
                style={press({ minHeight: 24, justifyContent: "center" })}
              >
                <Text
                  style={{
                    fontFamily: fonts.sansSemiBold,
                    fontSize: 13,
                    color: colors.white,
                    textDecorationLine: "underline",
                  }}
                >
                  {t("common.edit")}
                </Text>
              </Pressable>
            )}
          </View>
          <Text
            accessibilityRole="header"
            style={{
              fontFamily: fonts.displayHeavy,
              fontSize: 30,
              lineHeight: 36,
              color: colors.white,
            }}
          >
            {title}
          </Text>
          {headline != null && headline !== "" && (
            <Text
              style={{
                fontFamily: fonts.displayHeavy,
                fontSize: 40,
                lineHeight: 46,
                color: colors.white,
              }}
            >
              {headline}
            </Text>
          )}
          {children !== undefined && (
            <View style={{ borderTopWidth: 1, borderTopColor: ON_DARK_LINE, paddingTop: 12 }}>
              {children}
            </View>
          )}
        </>
      )}
    </DarkBand>
  );
}
