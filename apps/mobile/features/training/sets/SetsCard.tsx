import React from "react";
import type { ItemDone, SessionItem, SetDone, WeightUnit } from "@sendtally/core/hang";
import { formatNumber, t } from "@sendtally/features/i18n";
import { exerciseName, setKey, targetText, type SetAt } from "@sendtally/features/workouts";
import { hangSetText, setRpeText, setRowText } from "@sendtally/features/activities";
import { useLoggedAs } from "./useLoggedAs";
import { useFieldOrder } from "../../../components/useFieldOrder";
import type { About } from "../components/AboutButton";
import type { DetailMenuRow } from "../components/types";
import { ExerciseBlock } from "./ExerciseBlock";
import { ExerciseHead } from "./ExerciseHead";
import { RpeField } from "./RpeField";
import { SetDoneFields } from "./SetDoneFields";
import { SetHeadings } from "./SetHeadings";
import { SetRow } from "./SetRow";
import { useSessionTarget } from "./sessionTarget";

export type SetsCardProps = {
  item: SessionItem;
  done: ItemDone;
  lifting: boolean;
  /** Done each side: its target reads "a side". */
  eachSide?: boolean;
  ticked: ReadonlySet<string>;
  /** The set in the run's dock, which reads bolder; null when the dock is on another exercise. */
  current: number | null;
  selected: SetAt | null;
  unit: WeightUnit;
  onChange: (set: number, value: SetDone) => void;
  onToggle: (set: number) => void;
  /** A set running on its timer, in place of its row. */
  holdRow: (set: number) => React.ReactNode;
  /** The exercise's description behind an info button beside its name; none without one. */
  about?: About | undefined;
  onHistory?: () => void;
  onSelect: (set: number) => void;
  onRemoveSet: (set: number) => void;
  onAddSet: () => void;
  /** Its title folds it. */
  onFold: () => void;
  /** Skip for now, on its head. */
  onSkip?: (() => void) | undefined;
  /** Its ··· menu: skip, move, remove. */
  menu: readonly DetailMenuRow[];
  /** The rest after it, "Rest 3:00", in its head. */
  rest?: string;
  /** A grip: hangs × load rows, its edge under its target, and its timer button. */
  grip?: GripCardProps;
};

export type GripCardProps = {
  name: string;
  edgeMm: number;
  /** The load a set shows until it has its own. */
  loadKg: number;
  /** Start timer or Resume timer; none once every set is ticked. */
  timer: { label: string; onPress: () => void } | null;
};

/** One exercise of the run: its target once in the head, then a row per set on the set grid. */
export function SetsCard({
  item,
  done,
  lifting,
  eachSide = false,
  ticked,
  current,
  selected,
  unit,
  onChange,
  onToggle,
  holdRow,
  about,
  onHistory,
  onSelect,
  onRemoveSet,
  onAddSet,
  onFold,
  onSkip,
  menu,
  rest,
  grip,
}: SetsCardProps): React.ReactElement {
  const sessionRpe = useSessionTarget();
  const name = grip?.name ?? exerciseName(item.exercise);
  const { targetRpe } = item.dose;
  const rated = targetRpe !== undefined || grip !== undefined;
  const target = targetText(item.dose, grip === undefined ? "strength" : "hangboard", unit, {
    eachSide,
    sessionRpe,
  });
  const edge = grip === undefined ? undefined : t("hang.edgeLine", { n: grip.edgeMm });
  const tickedSets = done.sets.flatMap((_, i) =>
    ticked.has(setKey({ item: done.item, set: i })) ? [String(i)] : []
  );
  const rpeOrder = useFieldOrder(tickedSets);
  const picked = selected?.item === done.item ? selected.set : null;
  const textOf = (set: SetDone): string =>
    grip === undefined ? setRowText(set, unit) : hangSetText(set, unit, grip.loadKg);
  const pickedSet = picked === null ? undefined : done.sets[picked];
  const pickedText =
    pickedSet === undefined || !ticked.has(setKey({ item: done.item, set: picked ?? 0 }))
      ? null
      : [
          textOf(pickedSet),
          pickedSet.rpe === undefined ? null : `RPE ${formatNumber(pickedSet.rpe)}`,
        ]
          .filter((p) => p !== null)
          .join(", ");
  const loggedAs = useLoggedAs(picked === null ? null : String(picked), pickedText);
  const note = loggedAs === null ? undefined : t("workouts.loggedAt", { value: loggedAs });
  return (
    <ExerciseBlock
      head={
        <ExerciseHead
          name={name}
          target={
            edge === undefined
              ? target
              : { ...target, rpe: [edge, target.rpe].filter((l) => l).join(" · ") }
          }
          about={about}
          {...(onHistory !== undefined && current === null && { onHistory })}
          onFold={onFold}
          onSkip={onSkip}
          menu={menu}
          progress={done.sets.length === 0 ? 0 : tickedSets.length / done.sets.length}
          {...(rest !== undefined && { rest })}
        />
      }
      add={{
        label: t("activities.addSet"),
        accessibilityLabel: t("activities.addSetTo", { exercise: name }),
        onPress: onAddSet,
      }}
      {...(grip !== undefined && grip.timer !== null && { action: grip.timer })}
    >
      {rated && <SetHeadings position={t("activities.colSet")} fields="" rpe tick={false} />}
      {done.sets.map((set, i) => {
        const on = ticked.has(setKey({ item: done.item, set: i }));
        const label = t("activities.setOf", { exercise: name, n: i + 1 });
        const isPicked = picked === i;
        return (
          <React.Fragment key={i}>
            {holdRow(i) || (
              <SetRow
                position={String(i + 1)}
                label={label}
                ticked={on}
                onToggle={() => onToggle(i)}
                state={on ? "done" : current === i ? "current" : "plan"}
                text={textOf(set)}
                rpeText={setRpeText(set)}
                {...(!isPicked && { trailing: null })}
                selected={isPicked}
                onSelect={() => onSelect(i)}
                onRemove={() => onRemoveSet(i)}
                removeLabel={t("activities.removeSet", { n: i + 1 })}
                testID={`set-row-${done.item}-${i}`}
                {...(rated && {
                  rpe: on ? (
                    <RpeField
                      set={set}
                      target={targetRpe}
                      slot={rpeOrder.slot(String(i))}
                      label={label}
                      {...(isPicked && note !== undefined && { note })}
                      onChange={(value) => onChange(i, value)}
                    />
                  ) : null,
                })}
              >
                <SetDoneFields
                  set={set}
                  lifting={lifting}
                  unit={unit}
                  label={label}
                  {...(grip !== undefined && {
                    hangs: true,
                    defaultLoadKg: grip.loadKg,
                    todo: !on && set.reps === item.dose.reps,
                    ...(!on &&
                      set.reps !== undefined &&
                      set.reps < (item.dose.reps ?? 1) && { hangsOf: item.dose.reps ?? 1 }),
                  })}
                  {...(isPicked && on && note !== undefined && { note })}
                  onChange={(value) => onChange(i, value)}
                />
              </SetRow>
            )}
          </React.Fragment>
        );
      })}
    </ExerciseBlock>
  );
}
