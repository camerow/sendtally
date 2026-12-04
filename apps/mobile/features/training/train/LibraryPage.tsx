import React from "react";
import { t } from "@sendtally/features/i18n";
import { ScreenFrame } from "../../../components/ScreenFrame";
import { Title } from "../components/Title";
import { HangDataProvider } from "../data/HangDataProvider";
import { WorkoutLibrary } from "../library/WorkoutLibrary";
import { BlocksList } from "./BlocksList";
import { ExerciseShelves } from "./ExerciseShelves";
import { libraryTitle } from "./libraryTitle";
import type { LibraryPart } from "./types";

/** The list behind one Library card, back to Train. */
export function LibraryPage({ part }: { part: LibraryPart }): React.ReactElement {
  return (
    <ScreenFrame backLabel={t("statistics.training")}>
      <Title size={34}>{libraryTitle(part)}</Title>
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
