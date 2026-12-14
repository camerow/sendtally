import { useIsFocused } from "expo-router/react-navigation";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { ScrollView, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "@sendtally/design/tokens";
import { t } from "@sendtally/features/i18n";
import { goBack } from "../lib/goBack";
import { BackButton } from "./BackButton";
import { DarkBand } from "./DarkBand";
import { DarkBar } from "./FloatingBar";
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
          <DarkBand style={{ gap: 10, paddingTop: top + 4 }}>
            <View
              style={{
                minHeight: 44,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <DarkBar.Provider value>
                <BackButton label={backLabel ?? t("common.back")} onPress={onBack} />
              </DarkBar.Provider>
              {action}
            </View>
            {hero}
          </DarkBand>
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
