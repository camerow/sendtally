import { useIsFocused } from "expo-router/react-navigation";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, fonts } from "@sendtally/design/tokens";
import { t } from "@sendtally/features/i18n";
import { goBack } from "../lib/goBack";
import { press } from "../lib/press";
import { Icon } from "./Icon";
import { KeyboardAvoider } from "./KeyboardAvoider";

export type HeroFrameProps = {
  /** On the dark band, under its bar. */
  hero: React.ReactNode;
  /** Where back goes, as "Log" or "Projects". */
  backLabel?: string;
  onBack?: () => void;
  /** Right of the bar, drawn on dark. */
  action?: React.ReactNode;
  children?: React.ReactNode;
  /** Pinned under the scrolling body. */
  footer?: React.ReactNode;
  overlay?: React.ReactNode;
};

/** A detail screen whose top is a dark hero band, with back and its actions in the band's bar. */
export function HeroFrame({
  hero,
  backLabel,
  onBack = () => goBack(),
  action,
  children,
  footer,
  overlay,
}: HeroFrameProps): React.ReactElement {
  const { top } = useSafeAreaInsets();
  const focused = useIsFocused();
  return (
    <SafeAreaView edges={["bottom"]} style={{ flex: 1, backgroundColor: colors.white }}>
      {focused && <StatusBar style="light" />}
      <KeyboardAvoider>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ flexGrow: 1, paddingBottom: 24 }}
        >
          <View
            style={{
              gap: 10,
              paddingTop: top + 4,
              paddingHorizontal: 18,
              paddingBottom: 18,
              backgroundColor: colors.gunmetal,
            }}
          >
            <View
              style={{
                minHeight: 44,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <Pressable
                onPress={onBack}
                accessibilityRole="button"
                accessibilityLabel={backLabel ?? t("common.back")}
                style={press({ minHeight: 44, flexDirection: "row", alignItems: "center", gap: 6 })}
              >
                <View style={{ transform: [{ rotate: "180deg" }] }}>
                  <Icon name="chevron" size={16} strokeWidth={2.2} color={colors.white} />
                </View>
                <Text style={{ fontFamily: fonts.sansMedium, fontSize: 16, color: colors.white }}>
                  {backLabel ?? t("common.back")}
                </Text>
              </Pressable>
              {action}
            </View>
            {hero}
          </View>
          <View style={{ gap: 18, paddingTop: 14, paddingHorizontal: 18 }}>{children}</View>
        </ScrollView>
        {footer !== undefined && (
          <View
            style={{
              paddingTop: 12,
              paddingHorizontal: 18,
              paddingBottom: 10,
              borderTopWidth: 1,
              borderTopColor: colors.lineOnLight,
            }}
          >
            {footer}
          </View>
        )}
      </KeyboardAvoider>
      {overlay}
    </SafeAreaView>
  );
}
