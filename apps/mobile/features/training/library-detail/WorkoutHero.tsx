import React from "react";
import { Text, View } from "react-native";
import { colors, fonts } from "@sendtally/design/tokens";
import { t } from "@sendtally/features/i18n";
import { Label } from "../components/Label";
import { Title } from "../components/Title";

export type WorkoutHeroProps = {
  /** "Strength · 50 min": the kind and how long. */
  kicker: string;
  name: string;
  targetRpe: number | null;
  description: string;
  /** Under the description, such as the block it is in. */
  children?: React.ReactNode;
};

/** The top of a workout's or exercise's page, on the dark band: what it is and what it aims for. */
export function WorkoutHero({
  kicker,
  name,
  targetRpe,
  description,
  children,
}: WorkoutHeroProps): React.ReactElement {
  return (
    <View style={{ gap: 8 }}>
      <Label color={colors.textOnDarkSecondary}>{kicker}</Label>
      <Title size={40} color={colors.white}>
        {name}
      </Title>
      {targetRpe !== null && (
        <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 18, color: colors.gold }}>
          {t("common.targetRpe", { n: targetRpe })}
        </Text>
      )}
      {description !== "" && (
        <Text
          numberOfLines={4}
          style={{
            fontFamily: fonts.sans,
            fontSize: 15,
            lineHeight: 21,
            color: colors.textOnDarkSecondary,
          }}
        >
          {description}
        </Text>
      )}
      {children}
    </View>
  );
}
