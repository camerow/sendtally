import React from "react";
import { Pressable, Text, View } from "react-native";
import { colors } from "@sendtally/design/tokens";
import { t } from "@sendtally/features/i18n";
import { Sheet } from "../../../components/Sheet";
import { pressRow } from "../../../lib/press";
import { Button } from "../components/Button";
import { IconButton } from "../components/IconButton";
import { type } from "../type";

export type RunOptionsSheetProps = {
  visible: boolean;
  onClose: () => void;
  /** Ends the run now, leaving out the sets not ticked. */
  onFinishEarly: () => void;
  /** Throws the run away, once confirmed. */
  onDiscard: () => void;
};

/** The run's Workout options: Finish early, then Discard workout as the destructive outline button. */
export function RunOptionsSheet({
  visible,
  onClose,
  onFinishEarly,
  onDiscard,
}: RunOptionsSheetProps): React.ReactElement {
  return (
    <Sheet visible={visible} onClose={onClose} closeLabel={t("common.close")}>
      <View accessibilityViewIsModal style={{ gap: 6, paddingHorizontal: 18, paddingTop: 2 }}>
        <View
          style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}
        >
          <Text
            accessibilityRole="header"
            style={[type.bodyBold, { fontSize: 18, color: colors.gunmetal }]}
          >
            {t("workouts.runOptions")}
          </Text>
          <IconButton
            icon="x"
            label={t("common.close")}
            onPress={onClose}
            color={colors.gunmetal}
            size={40}
            iconSize={18}
          />
        </View>
        <Pressable
          onPress={() => {
            onClose();
            onFinishEarly();
          }}
          accessibilityRole="button"
          accessibilityLabel={`${t("workouts.finishEarly")}, ${t("workouts.finishEarlyBody")}`}
          style={pressRow({ minHeight: 56, justifyContent: "center", gap: 2 })}
        >
          <Text style={[type.bodyBold, { fontSize: 16, color: colors.gunmetal }]}>
            {t("workouts.finishEarly")}
          </Text>
          <Text style={[type.body, { fontSize: 13, color: colors.textSecondary }]}>
            {t("workouts.finishEarlyBody")}
          </Text>
        </Pressable>
        <Button
          label={t("workouts.discardWorkout")}
          onPress={() => {
            onClose();
            onDiscard();
          }}
          variant="dangerOutline"
          height={52}
          style={{ marginTop: 6 }}
        />
      </View>
    </Sheet>
  );
}
