import React from "react";
import { View } from "react-native";
import { clock, type SessionItem, type WeightUnit } from "@sendtally/core/hang";
import { t } from "@sendtally/features/i18n";
import {
  itemTitle,
  supersetRoundsTitle,
  targetText,
  type TargetKind,
} from "@sendtally/features/workouts";
import { useSessionTarget } from "../sets/sessionTarget";
import { ExerciseLine } from "./ExerciseLine";

export type BodyPreviewProps = {
  /** This session's items, as Start runs them. */
  items: readonly SessionItem[];
  unit: WeightUnit;
  /** What an exercise's target is counted in: the workout's kind, or its climbing measure. */
  kindOf: (exercise: string) => TargetKind;
  eachSide: (exercise: string) => boolean;
  /** Opens an exercise's page, when it has one. */
  openExercise?: (name: string) => (() => void) | undefined;
};

/** Item indexes as blocks: one exercise, or a superset's neighbouring members. */
const blocksOf = (items: readonly SessionItem[]): number[][] =>
  items.reduce<number[][]>((blocks, item, i) => {
    const last = blocks[blocks.length - 1];
    const prev = last?.[last.length - 1];
    if (last !== undefined && prev !== undefined && item.group !== undefined)
      if (items[prev]?.group?.id === item.group.id) return [...blocks.slice(0, -1), [...last, i]];
    return [...blocks, [i]];
  }, []);

const restOf = (seconds: number | undefined): string | undefined =>
  seconds === undefined || seconds <= 0
    ? undefined
    : t("activities.restPreview", { time: clock(seconds) });

/** This session's exercises as flat rows: each name, the work it asks, resolved, and its rest. */
export function BodyPreview({
  items,
  unit,
  kindOf,
  eachSide,
  openExercise,
}: BodyPreviewProps): React.ReactElement {
  const sessionRpe = useSessionTarget();
  const work = (item: SessionItem, round = false): string[] => {
    const target = targetText(item.dose, kindOf(item.exercise), unit, {
      eachSide: eachSide(item.exercise),
      round,
      sessionRpe,
    });
    return [target.work, target.rpe].filter((l): l is string => l !== undefined && l !== "");
  };
  return (
    <View>
      {blocksOf(items).map((block) => {
        const first = block[0] ?? 0;
        const item = items[first];
        if (item === undefined) return null;
        const group = block.length > 1 ? item.group : undefined;
        if (group !== undefined) {
          const members = block.flatMap((m) => {
            const member = items[m];
            return member === undefined ? [] : [member];
          });
          return (
            <ExerciseLine
              key={first}
              name={members.map((m) => itemTitle(m)).join(" & ")}
              lines={[
                supersetRoundsTitle(group.rounds),
                ...members.map((m) => `${itemTitle(m)}: ${work(m, true).join(" · ")}`),
              ]}
              trailing={restOf(group.restRoundS)}
            />
          );
        }
        if (item.checklist !== undefined)
          return <ExerciseLine key={first} name={itemTitle(item)} lines={item.checklist.lines} />;
        const open = openExercise?.(item.exercise);
        return (
          <ExerciseLine
            key={first}
            name={itemTitle(item)}
            lines={work(item)}
            trailing={item.dose.sets > 1 ? restOf(item.dose.setRestS) : undefined}
            {...(open !== undefined && { onPress: open })}
          />
        );
      })}
    </View>
  );
}
