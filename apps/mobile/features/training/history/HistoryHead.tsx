import React from "react";
import { View } from "react-native";
import { colors } from "@sendtally/design/tokens";
import { t } from "@sendtally/features/i18n";
import { Label } from "../components/Label";
import { Title } from "../components/Title";

/** A history page's head: History over the name of what it is the history of. */
export function HistoryHead({ name }: { name: string }): React.ReactElement {
  return (
    <View style={{ gap: 2 }}>
      <Label color={colors.textSecondary}>{t("common.history")}</Label>
      <Title size={34}>{name}</Title>
    </View>
  );
}
