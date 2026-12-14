import React from "react";
import { View } from "react-native";
import { colors } from "@sendtally/design/tokens";
import { t } from "@sendtally/features/i18n";
import { colors } from "@sendtally/design/tokens";
import { DarkBar, FLOATING, FloatingBar } from "../../../components/FloatingBar";
import { Button } from "./Button";
import { DetailMenu } from "./DetailMenu";
import type { DetailMenuRow } from "./types";

export type DetailActionsProps = {
  /** Opens the thing's history view. */
  onHistory?: () => void;
  /** Opens the thing's editor; Edit unless a label says otherwise. */
  onEdit?: () => void;
  editLabel?: string;
  menu?: readonly DetailMenuRow[];
  /** On a dark hero: outlined in light ink. */
  dark?: boolean;
};

/** A detail screen's bar, right of Back: History, Edit when it can change, then ··· when it has more. */
export function DetailActions({
  onHistory,
  onEdit,
  editLabel,
  menu = [],
  dark = false,
}: DetailActionsProps): React.ReactElement {
  const floating = React.useContext(FloatingBar);
  const dark = React.useContext(DarkBar);
  const button = (label: string, onPress: () => void, icon?: "history"): React.ReactElement => (
    <Button
      label={label}
      onPress={onPress}
      variant={dark ? "outlineDark" : floating ? "plain" : "outline"}
      height={40}
      {...(icon !== undefined && { icon })}
      style={[floating && [FLOATING, { borderRadius: 20 }], dark && { borderRadius: 20 }]}
    />
  );
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: floating ? 8 : 4 }}>
      {onHistory !== undefined && button(t("common.history"), onHistory, "history")}
      {onEdit !== undefined && button(editLabel ?? t("common.edit"), onEdit)}
      {menu.length > 0 && (
        <View style={floating && [FLOATING, { borderRadius: 22 }]}>
          <DetailMenu
            rows={menu}
            {...(dark && {
              button: { label: t("summary.more"), color: colors.white, iconSize: 22 },
            })}
          />
        </View>
      )}
    </View>
  );
}
