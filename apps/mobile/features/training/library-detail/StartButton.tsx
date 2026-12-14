import { router } from "expo-router";
import React from "react";
import type { StyleProp, ViewStyle } from "react-native";
import type { CalendarDate } from "@sendtally/core/hang";
import { eachSideOf, tallyMeasuresOf } from "@sendtally/features/exercises";
import { useGrips } from "@sendtally/features/hang";
import { t } from "@sendtally/features/i18n";
import { useExercises } from "@sendtally/features/statistics";
import type { LibraryWorkout } from "@sendtally/features/workouts";
import { useApi } from "../../../lib/api";
import { Button, type ButtonVariant } from "../components/Button";
import { startLibraryWorkout, type PlannedItems } from "./startLibraryWorkout";
import { usePlannedItems } from "./usePlannedItems";

export type StartButtonProps = {
  workout: LibraryWorkout;
  date: CalendarDate;
  /** What the plan prescribes; else the workout's next session as written. */
  planned?: PlannedItems;
  /** On the workout's own page, the run takes its place. */
  ownPage?: boolean;
  height: number;
  style?: StyleProp<ViewStyle>;
  /** Primary by default; a link where Start trails a row. */
  variant?: ButtonVariant;
};

/** Start, which opens the workout's player; a climbing workout with no exercises opens the live tally. */
export function StartButton({
  workout,
  date,
  planned,
  ownPage = false,
  height,
  style,
  variant = "primary",
}: StartButtonProps): React.ReactElement {
  const api = useApi();
  const exercises = useExercises(api).state;
  const { isGrip } = useGrips(api);
  const mine = exercises.status === "ready" ? exercises.data : [];
  const eachSide = eachSideOf(mine);
  const tally = tallyMeasuresOf(mine, workout.kind, isGrip);
  const run = usePlannedItems(workout, planned);
  return (
    <Button
      label={t("hang.start")}
      onPress={() =>
        startLibraryWorkout(
          workout,
          date,
          run,
          eachSide,
          tally,
          isGrip,
          ownPage ? router.replace : router.push
        )
      }
      variant={variant}
      height={height}
      {...(variant === "primary" && { icon: "play" as const })}
      style={style}
    />
  );
}
