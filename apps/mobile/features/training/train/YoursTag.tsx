import React from "react";
import { colors } from "@sendtally/design/tokens";
import { t } from "@sendtally/features/i18n";
import { Label } from "../components/Label";

/** Marks a workout or exercise the user made. */
export function YoursTag(): React.ReactElement {
  return (
    <Label
      small
      color={colors.textSecondary}
      style={{
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 4,
        borderWidth: 1,
        borderColor: colors.lineOnLightStrong,
      }}
    >
      {t("workouts.yours")}
    </Label>
  );
}
