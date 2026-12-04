import { router } from "expo-router";
import React from "react";
import { View } from "react-native";
import { exerciseShelves } from "@sendtally/features/exercises";
import { t } from "@sendtally/features/i18n";
import { useExercises } from "@sendtally/features/statistics";
import {
  blockGroups,
  blockKicker,
  blockName,
  ongoingMembers,
  useTrainingLog,
} from "@sendtally/features/training";
import { useApi } from "../../../lib/api";
import { useHangData } from "../data/HangDataContext";
import { useLibrary } from "../library/useLibrary";
import { LibraryCard } from "./LibraryCard";

/** Train > Library: blocks, workouts and exercises as three cards, each opening its own list. */
export function LibraryCards(): React.ReactElement {
  const api = useApi();
  const { today, model } = useHangData();
  const { plan } = useTrainingLog(api).log;
  const library = useLibrary().state;
  const exercises = useExercises(api).state;
  const { current, upcoming } = blockGroups(plan.blocks, today);
  const running = current[0];
  const ongoing = ongoingMembers(plan, today).length;
  const workouts = library.status === "ready" ? library.data.workouts : [];
  const exerciseCount =
    exercises.status === "ready"
      ? exerciseShelves({ exercises: exercises.data, grips: model.grips, workouts }).reduce(
          (n, shelf) => n + shelf.entries.length,
          0
        )
      : null;
  const blockLines = [
    ...(running === undefined ? [] : [blockName(running), blockKicker(running, today)]),
    ...(running === undefined && upcoming[0] !== undefined ? [blockName(upcoming[0])] : []),
    ...(ongoing > 0 ? [`${t("plan.ongoing")}: ${t("plan.workoutCount", { count: ongoing })}`] : []),
  ];
  return (
    <View style={{ gap: 12 }}>
      <LibraryCard
        title={t("plan.trainingBlocks")}
        lines={blockLines.length > 0 ? blockLines : [t("plan.empty")]}
        onPress={() => router.push("/train/blocks")}
      />
      <LibraryCard
        title={t("workouts.workoutLibrary")}
        lines={
          library.status === "ready" ? [t("plan.workoutCount", { count: workouts.length })] : []
        }
        onPress={() => router.push("/train/workouts")}
      />
      <LibraryCard
        title={t("workouts.exerciseLibrary")}
        lines={
          exerciseCount === null ? [] : [t("activities.exerciseCount", { count: exerciseCount })]
        }
        onPress={() => router.push("/train/exercises")}
      />
    </View>
  );
}
