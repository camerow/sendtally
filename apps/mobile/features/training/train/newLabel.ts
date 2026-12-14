import { t } from "@sendtally/features/i18n";
import type { LibraryPart } from "./types";

export const newLabel = (part: LibraryPart): string =>
  part === "blocks"
    ? t("plan.newBlock")
    : part === "workouts"
      ? t("workouts.newWorkout")
      : t("workouts.newExercise");
