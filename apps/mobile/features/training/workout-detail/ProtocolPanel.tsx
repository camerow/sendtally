import { router } from "expo-router";
import React from "react";
import { clock, type HangWorkout } from "@sendtally/core/hang";
import { hangLoadText } from "@sendtally/features/hang";
import { t } from "@sendtally/features/i18n";
import { targetText } from "@sendtally/features/workouts";
import { useHangData } from "../data/HangDataContext";
import { ExerciseLine } from "../library-detail/ExerciseLine";

export type ProtocolPanelProps = { workout: HangWorkout; gripId: string };

/** A hangboard workout's grip on its page as one flat row: the session's work, the edge and load, and its set rest. */
export function ProtocolPanel({ workout, gripId }: ProtocolPanelProps): React.ReactElement {
  const { model } = useHangData();
  const unit = model.settings.units;
  const hang = workout.kind === "hang";
  const setup = model.setup(workout, gripId);
  const work = hang
    ? targetText(
        { sets: workout.sets, reps: workout.reps, onS: workout.hangS, offS: workout.restS },
        "hangboard",
        unit
      ).work
    : targetText({ sets: workout.sets, reps: workout.reps }, "strength", unit).work;
  const where = [
    ...(hang ? [t("hang.edgeMm", { n: setup.edgeMm })] : []),
    hangLoadText(setup.loadKg, unit),
  ].join(" · ");
  return (
    <ExerciseLine
      name={model.gripName(gripId)}
      lines={[work, where]}
      trailing={workout.sets > 1 ? `${t("plan.colSetRest")} ${clock(workout.setRestS)}` : undefined}
      onPress={() => router.push({ pathname: "/grip/[id]", params: { id: gripId } })}
    />
  );
}
