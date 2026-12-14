import { router } from "expo-router";
import React from "react";
import { View } from "react-native";
import { eachSideOf, tallyMeasuresOf } from "@sendtally/features/exercises";
import { hangWorkoutOf, useGrips } from "@sendtally/features/hang";
import { t } from "@sendtally/features/i18n";
import { useExercises } from "@sendtally/features/statistics";
import {
  trainingDay,
  useTrainingLog,
  type Occurrence,
  plannedItems,
  blockName,
} from "@sendtally/features/training";
import { kindLabel } from "@sendtally/features/activities";
import { shortDate } from "@sendtally/features/hang";
import { focusBeside } from "@sendtally/features/training";
import { workoutMinutes, type LibraryWorkout } from "@sendtally/features/workouts";
import { BandLink } from "../../../components/BandLink";
import { openBlock } from "../blocks/openBlock";
import type { DetailMenuRow } from "../components/types";
import { logLibraryWorkout } from "./startLibraryWorkout";
import { WorkoutHero } from "./WorkoutHero";
import { ScreenFrame } from "../../../components/ScreenFrame";
import { Toast } from "../../../components/Toast";
import { useApi } from "../../../lib/api";
import { useLiveRun } from "../../live-session/liveRun";
import { AddToSheet } from "../components/AddToSheet";
import { Button } from "../components/Button";
import { DetailActions } from "../components/DetailActions";
import { useHangData } from "../data/HangDataContext";
import { LoadState } from "../data/LoadState";
import { openExerciseHistory } from "../exercises/openExerciseHistory";
import { useLibrary, useNextSession } from "../library/useLibrary";
import type { AddFlow } from "@sendtally/features/training";
import { AddButton } from "../planning/AddButton";
import { useDayChanges } from "../plan-days/useDayChanges";
import { PlanList } from "../plans/PlanList";
import { startWorkout } from "../timer/startWorkout";
import { ProtocolPanel } from "../workout-detail/ProtocolPanel";
import { BodyPreview } from "./BodyPreview";
import { StartButton } from "./StartButton";
import { usePlannedItems } from "./usePlannedItems";
import { useWorkoutDetailActions } from "./useWorkoutDetailActions";
import { LockedPage } from "../components/LockedPage";
import { useLocks } from "../locks";
import { SessionTargetContext } from "../sets/sessionTarget";

/** A planned run a workout opens as: the day it lands on and the plan it is in. */
export type RunOf = { date: string; membershipId: string };

type DetailProps = {
  workout: LibraryWorkout;
  grip: string | undefined;
  adding: AddFlow | null;
  run: Occurrence | undefined;
};

function Detail({ workout, grip, adding, run }: DetailProps): React.ReactElement {
  const api = useApi();
  const { isGrip } = useGrips(api);
  const { model, today } = useHangData();
  const session = useNextSession(workout.id);
  const exercises = useExercises(api).state;
  const mine = exercises.status === "ready" ? exercises.data : [];
  const { bar, addToBlock } = useWorkoutDetailActions(workout, { planned: run !== undefined });
  const hang = workout.kind === "hangboard" ? model.workout(workout.id) : undefined;
  const next = hang === undefined ? undefined : (hangWorkoutOf(workout, session) ?? hang);
  const gripId = grip ?? (hang === undefined ? "" : model.defaultGrip(hang));
  const changes = useDayChanges();
  const planned = run === undefined ? undefined : plannedItems(run);
  const shown = usePlannedItems(workout, planned);
  const minutes = workoutMinutes(workout, shown.session);
  const tally = tallyMeasuresOf(mine, workout.kind, isGrip);
  const kicker = [
    kindLabel(workout.kind),
    ...focusBeside(kindLabel(workout.kind), workout.focus),
    ...(minutes === null ? [] : [t("hang.minutes", { n: minutes })]),
  ].join(" · ");

  const openExercise = (name: string): (() => void) | undefined => openExerciseHistory(mine, name);
  const missed = run?.status === "missed";
  const loggable = shown.items.length > 0 || workout.kind === "climbing";
  const logRow: DetailMenuRow[] = loggable
    ? [
        {
          icon: "check",
          title: t("workouts.logIt"),
          onPress: () =>
            logLibraryWorkout(
              workout,
              run?.date ?? today,
              shown,
              hang === undefined || run !== undefined ? undefined : gripId
            ),
        },
      ]
    : [];
  const menu: DetailMenuRow[] = [
    ...(run === undefined
      ? [
          {
            icon: "today" as const,
            title: t("plan.schedule"),
            onPress: () =>
              router.push({ pathname: "/plan/schedule", params: { workoutId: workout.id } }),
          },
        ]
      : []),
    ...logRow,
    ...(bar.menu ?? []),
  ];
  const start =
    run !== undefined ? (
      <StartButton workout={workout} date={run.date} planned={planned} ownPage height={54} />
    ) : hang === undefined ? (
      <StartButton workout={workout} date={today} ownPage height={54} />
    ) : (
      <Button
        label={t("hang.start")}
        onPress={() =>
          startWorkout(workout.name, workout.id, gripId, session, undefined, router.replace)
        }
        variant="primary"
        height={54}
        icon="play"
      />
    );

  return (
    <ScreenFrame
      overlay={addToBlock.toast && <Toast {...addToBlock.toast} />}
      action={
        adding === null && (
          <DetailActions
            {...bar}
            menu={menu}
            onHistory={() =>
              router.push({ pathname: "/workout/history", params: { id: workout.id } })
            }
          />
        )
      }
      footer={adding === null ? start : <AddButton flow={adding} workoutId={workout.id} />}
      band={
        <WorkoutHero
          kicker={kicker}
          name={workout.name}
          targetRpe={workout.targetRpe}
          description={workout.description}
        >
          {run !== undefined && missed && (
            <BandLink
              label={t("plan.missedOn", { day: shortDate(run.date) })}
              detail={t("plan.move")}
              onPress={() => changes.open("move", run, workout.name)}
            />
          )}
          {run?.block != null && (
            <BandLink
              label={blockName(run.block)}
              {...(run.week !== null && {
                detail: t("plan.blockWeek", { at: run.week, of: run.block.weeks }),
              })}
              onPress={() => openBlock(run.block?.id ?? "")}
            />
          )}
        </WorkoutHero>
      }
    >
      {shown.items.length > 0 && (
        <View>
          {next === undefined ? (
            <SessionTargetContext.Provider value={workout.targetRpe}>
              <BodyPreview
                items={shown.items}
                unit={model.settings.units}
                kindOf={(exercise) => tally(exercise) ?? workout.kind}
                eachSide={eachSideOf(mine)}
                openExercise={openExercise}
              />
            </SessionTargetContext.Provider>
          ) : (
            <ProtocolPanel workout={next} gripId={gripId} />
          )}
        </View>
      )}
      {run === undefined && (
        <PlanList workoutId={workout.id} name={workout.name} kind={workout.kind} />
      )}
      {changes.sheets}
      {addToBlock.sheet && <AddToSheet {...addToBlock.sheet} />}
    </ScreenFrame>
  );
}

export type WorkoutScreenProps = {
  id: string;
  grip?: string;
  /** Opened while adding to the plan: its footer goes on to when, and it cannot be changed here. */
  adding?: AddFlow | null;
  /** Opened from a planned run: its day, and Start and Log it for that run. */
  run?: RunOf | null;
};

/** A workout: what this session holds, how to start it, and where it is planned. */
export function WorkoutScreen({
  id,
  grip,
  adding = null,
  run = null,
}: WorkoutScreenProps): React.ReactElement | null {
  const { state, reload } = useLibrary();
  const { today } = useHangData();
  const { log } = useTrainingLog(useApi());
  const locks = useLocks();
  const running = useLiveRun()?.workoutId === id;
  const planned =
    run === null
      ? undefined
      : trainingDay(log, run.date, today).plans.find((o) => o.membership.id === run.membershipId);
  if (state.status !== "ready")
    return <LoadState state={state} onRetry={() => void reload()} framed />;
  const workout = state.data.workout(id);
  if (workout === undefined) return null;
  if (!running && locks.workout(workout)) return <LockedPage source="workout" />;
  if (!running && planned !== undefined && locks.day(planned.membership, workout))
    return <LockedPage source="plan_day" />;
  return <Detail workout={workout} grip={grip} adding={adding} run={planned} />;
}
