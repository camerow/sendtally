import { router } from "expo-router";
import React from "react";
import { t } from "@sendtally/features/i18n";
import { ExerciseCategorySheet } from "../exercises/ExerciseCategorySheet";
import { openExerciseEditor } from "../exercises/openExerciseEditor";
import { openMembershipPage, useLocks } from "../locks";
import { useNewBlock } from "../planning/useNewBlock";
import type { LibraryPart } from "./types";

export type LibraryCreate = {
  /** Makes a new one of the part; past the trial, opens Membership. */
  create: (part: LibraryPart) => void;
  locked: boolean;
  /** The category sheet a new exercise asks first. */
  sheet: React.ReactElement | null;
};

/** Making a new block, workout or exercise from the library. */
export function useLibraryCreate(): LibraryCreate {
  const [asking, setAsking] = React.useState(false);
  const newBlock = useNewBlock(t("statistics.training"));
  const locked = useLocks().create;
  const create = (part: LibraryPart): void => {
    if (locked) openMembershipPage("create");
    else if (part === "blocks") newBlock();
    else if (part === "workouts") router.push("/workout/edit");
    else setAsking(true);
  };
  return {
    create,
    locked,
    sheet: asking ? (
      <ExerciseCategorySheet onPick={openExerciseEditor} onClose={() => setAsking(false)} />
    ) : null,
  };
}
