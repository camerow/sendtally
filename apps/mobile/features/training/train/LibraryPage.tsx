import React from "react";
import { t } from "@sendtally/features/i18n";
import { ScreenFrame } from "../../../components/ScreenFrame";
import { Title } from "../components/Title";
import { HangDataProvider } from "../data/HangDataProvider";
import { WorkoutLibrary } from "../library/WorkoutLibrary";
import { BlocksList } from "./BlocksList";
import { ExerciseShelves } from "./ExerciseShelves";

export type LibraryPart = "blocks" | "workouts" | "exercises";

const title = (part: LibraryPart): string =>
  part === "blocks"
    ? t("plan.trainingBlocks")
    : part === "workouts"
      ? t("workouts.workoutLibrary")
      : t("workouts.exerciseLibrary");

/** The list behind one Library card, back to Train. */
export function LibraryPage({ part }: { part: LibraryPart }): React.ReactElement {
  return (
    <ScreenFrame backLabel={t("training.train")}>
      <Title size={34}>{title(part)}</Title>
      {part === "workouts" ? (
        <WorkoutLibrary />
      ) : (
        <HangDataProvider>
          {part === "blocks" ? <BlocksList /> : <ExerciseShelves />}
        </HangDataProvider>
      )}
    </ScreenFrame>
  );
}
