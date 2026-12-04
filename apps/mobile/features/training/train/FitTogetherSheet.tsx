import React from "react";
import { Text, View } from "react-native";
import { colors } from "@sendtally/design/tokens";
import { t } from "@sendtally/features/i18n";
import { Sheet } from "../../../components/Sheet";
import { HangIcon } from "../components/HangIcon";
import { Title } from "../components/Title";
import { type } from "../type";
import { LibraryCard } from "./LibraryCard";

function GoesInto({ label }: { label: string }): React.ReactElement {
  return (
    <View
      style={{ flexDirection: "row", alignItems: "center", gap: 10, height: 34, paddingLeft: 41 }}
    >
      <HangIcon name="up" color={colors.gunmetal} size={16} strokeWidth={2} />
      <Text style={[type.mono, { fontSize: 11.5, color: colors.textSecondary }]}>{label}</Text>
    </View>
  );
}

/** What a block, a workout and an exercise are, and how each goes into the one above it. */
export function FitTogetherSheet({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}): React.ReactElement {
  return (
    <Sheet visible={visible} onClose={onClose} closeLabel={t("plan.done")}>
      <View style={{ paddingHorizontal: 16, paddingTop: 4, paddingBottom: 8 }}>
        <Title size={22} style={{ paddingBottom: 14 }}>
          {t("workouts.fitTitle")}
        </Title>
        <LibraryCard part="blocks" lines={[t("workouts.fitBlocks")]} />
        <GoesInto label={t("workouts.fitIntoBlock")} />
        <LibraryCard part="workouts" lines={[t("workouts.fitWorkouts")]} />
        <GoesInto label={t("workouts.fitIntoWorkout")} />
        <LibraryCard part="exercises" lines={[t("workouts.fitExercises")]} />
      </View>
    </Sheet>
  );
}
