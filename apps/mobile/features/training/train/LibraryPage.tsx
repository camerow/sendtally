import React from "react";
import { t } from "@sendtally/features/i18n";
import { ScreenFrame } from "../../../components/ScreenFrame";
import { Button } from "../components/Button";
import { Title } from "../components/Title";
import { HangDataProvider } from "../data/HangDataProvider";
import { WorkoutLibrary } from "../library/WorkoutLibrary";
import { BlocksList } from "./BlocksList";
import { ExerciseShelves } from "./ExerciseShelves";
import { libraryTitle } from "./libraryTitle";
import { newLabel } from "./newLabel";
import type { LibraryPart } from "./types";
import { useLibraryCreate } from "./useLibraryCreate";

/** The list behind one Library card, with New in the header, back to Train. */
export function LibraryPage({ part }: { part: LibraryPart }): React.ReactElement {
  const { create, locked, sheet } = useLibraryCreate();
  return (
    <ScreenFrame
      backLabel={t("statistics.training")}
      action={
        <Button
          variant="link"
          icon="plus"
          label={newLabel(part)}
          locked={locked}
          onPress={() => create(part)}
        />
      }
    >
      <Title size={34}>{libraryTitle(part)}</Title>
      {part === "workouts" ? (
        <WorkoutLibrary />
      ) : (
        <HangDataProvider>
          {part === "blocks" ? <BlocksList /> : <ExerciseShelves />}
        </HangDataProvider>
      )}
      {sheet}
    </ScreenFrame>
  );
}
