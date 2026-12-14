import { router } from "expo-router";
import React from "react";
import { Alert, Text, View } from "react-native";
import type { Exercise } from "@sendtally/api-client";
import { colors, fonts } from "@sendtally/design/tokens";
import { kindLabel, setText, useWeightUnit } from "@sendtally/features/activities";
import { shortDate } from "@sendtally/features/hang";
import {
  builtInExercise,
  exerciseDescription,
  exerciseLabel,
  useExerciseActions,
} from "@sendtally/features/exercises";
import { t } from "@sendtally/features/i18n";
import { deleteCopy } from "@sendtally/features/training";
import {
  exerciseKey,
  exerciseSummary,
  useExerciseSeries,
  useExercises,
  workoutsUsing,
} from "@sendtally/features/statistics";
import { LinkRow } from "../../../components/LinkRow";
import { ScreenFrame } from "../../../components/ScreenFrame";
import { Toast } from "../../../components/Toast";
import { useApi } from "../../../lib/api";
import { AddToSheet } from "../components/AddToSheet";
import { DashedPanel } from "../components/DashedPanel";
import { DetailActions } from "../components/DetailActions";
import { deleteRow } from "../components/deleteRow";
import { Button } from "../components/Button";
import { Label } from "../components/Label";
import { useHangData } from "../data/HangDataContext";
import { ExerciseLine } from "../library-detail/ExerciseLine";
import { Title } from "../components/Title";
import { LoadState } from "../data/LoadState";
import { LockedPage } from "../components/LockedPage";
import { useCreateGate, useLocks } from "../locks";
import { pickedOf } from "../exercise-picker/usePick";
import { useLibrary } from "../library/useLibrary";
import { BuiltInExerciseScreen } from "./BuiltInExerciseScreen";
import { MergeExerciseSheet } from "./MergeExerciseSheet";
import { openExerciseHistory } from "./openExerciseHistory";
import { useAddToWorkout } from "./useAddToWorkout";
import { useExerciseInPlan } from "./useExerciseInPlan";
import { useMergeExercise } from "./useMergeExercise";

const failed = (): void => Alert.alert(t("workouts.saveFailed"));

export type ExerciseScreenProps = { id: string };

type DetailProps = { exercise: Exercise; all: readonly Exercise[] };

function Detail({ exercise, all }: DetailProps): React.ReactElement {
  const api = useApi();
  const series = useExerciseSeries(api);
  const library = useLibrary().state;
  const locks = useLocks();
  const unit = useWeightUnit(api);
  const { today } = useHangData();
  const [merging, setMerging] = React.useState(false);
  const merge = useMergeExercise();
  const actions = useExerciseActions(api, failed);
  const name = exerciseLabel(exercise);
  const logged =
    series.status === "ready"
      ? series.data.find((s) => s.key === exerciseKey(exercise.name))
      : undefined;
  const usedIn =
    library.status === "ready" ? workoutsUsing(library.data.workouts, exercise.name) : [];
  const addTo = useAddToWorkout({
    name,
    pick: async () => pickedOf({ exercise }),
    fingers: false,
    usedIn,
  });

  const inPlan = useExerciseInPlan({ kind: exercise.kind, name, source: { exercise } });
  const gate = useCreateGate("exercise");
  const toast = addTo.toast ?? inPlan.block.toast;
  const inUse = usedIn.length > 0 || logged !== undefined;
  const mergeRow = {
    icon: "merge",
    title: t("workouts.mergeExercise"),
    onPress: () => setMerging(true),
  } as const;
  const remove = deleteRow(
    deleteCopy("exercise", name, inUse),
    () => void actions.remove(exercise.id)
  );
  const menu = exercise.archived
    ? [mergeRow]
    : [
        ...[addTo.row, inPlan.block.row].filter((r) => r !== null).map(gate),
        inPlan.schedule,
        mergeRow,
        remove,
      ];

  const summary = logged === undefined ? null : exerciseSummary(logged, today);
  const latest = logged?.sessions.at(-1);
  const bestSet =
    summary?.best === null || summary?.best === undefined || unit === null
      ? null
      : setText(summary.best.best, unit);
  const kicker = kindLabel(exercise.kind);
  return (
    <ScreenFrame
      overlay={toast && <Toast {...toast} />}
      action={
        <DetailActions
          onHistory={openExerciseHistory([exercise], exercise.name)}
          onEdit={() =>
            router.push({
              pathname: "/exercise/edit",
              params: { id: exercise.id, kind: exercise.kind },
            })
          }
          menu={menu}
        />
      }
      band={
        <View style={{ gap: 8 }}>
          <Label color={colors.textOnDarkSecondary}>{kicker}</Label>
          <Title size={40} color={colors.white}>
            {name}
          </Title>
          {bestSet !== null && logged?.untracked !== true && (
            <Text style={{ fontFamily: fonts.sansSemiBold, fontSize: 18, color: colors.gold }}>
              {t("workouts.bestValue", { value: bestSet })}
            </Text>
          )}
          {exerciseDescription(exercise) !== "" && (
            <Text
              numberOfLines={4}
              style={{
                fontFamily: fonts.sans,
                fontSize: 15,
                lineHeight: 21,
                color: colors.textOnDarkSecondary,
              }}
            >
              {exerciseDescription(exercise)}
            </Text>
          )}
        </View>
      }
    >
      {latest === undefined || unit === null ? (
        <DashedPanel body={t("workouts.exerciseNothingLogged")} />
      ) : (
        <View style={{ gap: 4 }}>
          <Text style={sectionHead}>{t("workouts.lastSession")}</Text>
          <ExerciseLine
            name={setText(latest.best, unit)}
            lines={[]}
            trailing={shortDate(latest.date)}
            onPress={() =>
              router.push({ pathname: "/activity/[id]", params: { id: latest.activityId } })
            }
          />
        </View>
      )}
      {usedIn.length > 0 && (
        <View style={{ gap: 4 }}>
          <Text style={sectionHead}>{t("workouts.inTheseWorkouts")}</Text>
          {usedIn.map((w) => (
            <LinkRow
              key={w.id}
              label={w.name}
              locked={locks.workout(w)}
              onPress={() => router.push({ pathname: "/workout/[id]", params: { id: w.id } })}
            />
          ))}
        </View>
      )}
      {addTo.row !== null && !exercise.archived && (
        <Button
          label={t("workouts.addToAWorkout")}
          onPress={gate(addTo.row).onPress}
          variant="link"
          icon="plus"
          height={44}
          style={{ alignSelf: "flex-start", paddingHorizontal: 0 }}
        />
      )}
      {addTo.sheet && <AddToSheet {...addTo.sheet} />}
      {inPlan.block.sheet && <AddToSheet {...inPlan.block.sheet} />}
      {merging && (
        <MergeExerciseSheet
          exercise={exercise}
          others={all.filter((e) => e.id !== exercise.id)}
          onPick={(into) => merge(exercise, into)}
          onClose={() => setMerging(false)}
        />
      )}
    </ScreenFrame>
  );
}

/**
 * One exercise: its best-set trend, its last sessions and the workouts that use it. A built-in id
 * opens the user's own copy once they have one, else the built-in itself.
 */
export function ExerciseScreen({ id }: ExerciseScreenProps): React.ReactElement | null {
  const exercises = useExercises(useApi());
  const locks = useLocks();
  if (exercises.state.status !== "ready")
    return <LoadState state={exercises.state} onRetry={() => void exercises.reload()} framed />;
  const all = exercises.state.data;
  const exercise = all.find((e) => e.id === id || (e.builtIn === id && !e.archived));
  if (exercise !== undefined)
    return locks.exercise({ exercise }) ? (
      <LockedPage source="exercise" />
    ) : (
      <Detail exercise={exercise} all={all} />
    );
  const builtIn = builtInExercise(id);
  return builtIn === undefined ? null : <BuiltInExerciseScreen builtIn={builtIn} />;
}

const sectionHead = {
  fontFamily: fonts.sansSemiBold,
  fontSize: 16,
  color: colors.gunmetal,
  paddingTop: 4,
} as const;
