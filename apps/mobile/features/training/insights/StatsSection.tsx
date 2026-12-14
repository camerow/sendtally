import React from "react";
import { View } from "react-native";
import { colors } from "@sendtally/design/tokens";
import { t } from "@sendtally/features/i18n";
import { Label } from "../components/Label";

/** The body under a stats hero: the range control under its label, then what it ranges over. */
export function StatsSection({
  control,
  children,
}: {
  control: React.ReactNode;
  children?: React.ReactNode;
}): React.ReactElement {
  return (
    <View style={{ gap: 12, paddingHorizontal: 18, paddingTop: 14 }}>
      <View style={{ gap: 6 }}>
        <Label color={colors.textSecondary}>{t("statistics.range")}</Label>
        {control}
      </View>
      {children}
    </View>
  );
}
