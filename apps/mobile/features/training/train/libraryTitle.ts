import { t } from "@sendtally/features/i18n";
import type { LibraryPart } from "./types";

export const libraryTitle = (part: LibraryPart): string =>
  part === "blocks"
    ? t("plan.trainingBlocks")
    : part === "workouts"
      ? t("plan.tabWorkouts")
      : t("workouts.exercises");
