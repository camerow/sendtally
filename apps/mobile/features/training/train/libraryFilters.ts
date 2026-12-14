import { WORKOUT_KINDS, type WorkoutKind } from "@sendtally/core/hang";
import type { PickerSource } from "@sendtally/features/exercises";
import { kindLabel } from "@sendtally/features/activities";
import { t } from "@sendtally/features/i18n";

/** All, the user's own, or one category. */
export type LibraryFilterValue = "all" | "yours" | WorkoutKind;

export const libraryFilters = (): { value: LibraryFilterValue; label: string }[] => [
  { value: "all", label: t("workouts.allCategories") },
  { value: "yours", label: t("workouts.yours") },
  ...WORKOUT_KINDS.map((k) => ({ value: k, label: kindLabel(k) })),
];

/** Whether an item of `kind`, made by the user or not, passes the filter. */
export const passes = (filter: LibraryFilterValue, kind: WorkoutKind, yours: boolean): boolean =>
  filter === "all" || (filter === "yours" ? yours : filter === kind);

/** An exercise the user made: their own, not one taken from the built-ins. */
export const madeByUser = (source: PickerSource): boolean =>
  "exercise" in source && source.exercise.builtIn === null;
