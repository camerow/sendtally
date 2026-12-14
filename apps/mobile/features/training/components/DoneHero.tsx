import React from "react";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts } from "@sendtally/design/tokens";
import { t } from "@sendtally/features/i18n";
import { ON_DARK_LINE, ON_DARK_MUTED } from "@sendtally/features/workouts";
import { Icon } from "../../../components/Icon";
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
    <View
      style={{
        gap: 10,
        paddingTop: top + 12,
        paddingHorizontal: 18,
        paddingBottom: compact ? 16 : 20,
        backgroundColor: colors.gunmetal,
      }}
    >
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
            <Pressable
              onPress={back.onPress}
              accessibilityRole="button"
              accessibilityLabel={back.label}
              hitSlop={8}
              style={press({ flexDirection: "row", alignItems: "center", gap: 6, minHeight: 40 })}
            >
              <View style={{ transform: [{ rotate: "180deg" }] }}>
                <Icon name="chevron" size={14} strokeWidth={2.2} color={colors.white} />
              </View>
              <Text style={{ fontFamily: fonts.sansMedium, fontSize: 15, color: colors.white }}>
                {back.label}
              </Text>
            </Pressable>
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
    </View>
  );
}
