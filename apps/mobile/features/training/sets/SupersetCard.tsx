import React from "react";
import {
  letterOf,
  type ItemDone,
  type SessionItem,
  type SetDone,
  type WeightUnit,
} from "@sendtally/core/hang";
import { colors } from "@sendtally/design/tokens";
import { formatNumber, t } from "@sendtally/features/i18n";
import {
  exerciseName,
  memberSetLabel,
  roundOn,
  setKey,
  supersetRoundTitle,
  targetText,
  type RunGroup,
  type SetAt,
} from "@sendtally/features/workouts";
import { useFieldOrder } from "../../../components/useFieldOrder";
import { Label } from "../components/Label";
import type { DetailMenuRow } from "../components/types";
import { ExerciseBlock } from "./ExerciseBlock";
import { ExerciseHead } from "./ExerciseHead";
import { RpeField } from "./RpeField";
import { SetDoneFields } from "./SetDoneFields";
import { SetRow } from "./SetRow";
import { SupersetMembers } from "./SupersetMembers";
import { useSessionTarget } from "./sessionTarget";
import { useLoggedAs } from "./useLoggedAs";
import { setRpeText, setRowText } from "@sendtally/features/activities";

export type SupersetCardProps = {
  group: RunGroup;
  /** The run's items, sets as many as each has now. */
  items: readonly SessionItem[];
  done: readonly ItemDone[];
  lifting: (item: number) => boolean;
  ticked: ReadonlySet<string>;
  /** The set in the run's dock, which reads bolder; null when the dock is elsewhere. */
  current: SetAt | null;
  selected: SetAt | null;
  unit: WeightUnit;
  onChange: (at: SetAt, value: SetDone) => void;
  onToggle: (at: SetAt) => void;
  holdRow: (at: SetAt) => React.ReactNode;
  onSelect: (at: SetAt) => void;
  onRemoveSet: (at: SetAt) => void;
  /** One more round, for every member. */
  onAddRound: () => void;
  onFold: () => void;
  /** Skip for now, on its head. */
  onSkip?: (() => void) | undefined;
  menu: readonly DetailMenuRow[];
  /** The rest after it, "Rest 1:30", in its head. */
  rest?: string;
  /** Opens a member's exercise history; undefined where it has no screen of its own. */
  onHistory: (item: number) => (() => void) | undefined;
};

/**
 * A superset as one card, round by round: A1, B1, C1, then A2. Every set is live in any order; a
 * rest between members shows only when the superset has one, and the rest after a round between.
 */
export function SupersetCard({
  group,
  items,
  done,
  lifting,
  ticked,
  current,
  selected,
  unit,
  onChange,
  onToggle,
  holdRow,
  onSelect,
  onRemoveSet,
  onAddRound,
  onFold,
  onSkip,
  menu,
  rest: restAfter,
  onHistory,
}: SupersetCardProps): React.ReactElement {
  const sessionRpe = useSessionTarget();
  const setsOf = (m: number): number => done.find((d) => d.item === m)?.sets.length ?? 0;
  const rounds = Math.max(...group.members.map(setsOf));
  const title = supersetRoundTitle(roundOn(items, ticked, group), rounds);
  const nameOf = (m: number): string => exerciseName(items[m]?.exercise ?? "");
  const rpeOrder = useFieldOrder(
    group.members.flatMap((item) =>
      Array.from({ length: setsOf(item) }, (_, set) => setKey({ item, set })).filter((k) =>
        ticked.has(k)
      )
    )
  );
  const all = group.members.reduce((n, m) => n + setsOf(m), 0);
  const tickedCount = group.members.reduce(
    (n, item) =>
      n +
      Array.from({ length: setsOf(item) }, (_, set) => setKey({ item, set })).filter((k) =>
        ticked.has(k)
      ).length,
    0
  );
  const loggedAs = useLoggedAs(
    selected === null ? null : setKey(selected),
    selected === null || !ticked.has(setKey(selected))
      ? null
      : (() => {
          const v = done.find((d) => d.item === selected.item)?.sets[selected.set];
          return v === undefined
            ? null
            : [setRowText(v, unit), v.rpe === undefined ? null : `RPE ${formatNumber(v.rpe)}`]
                .filter((p) => p !== null)
                .join(", ");
        })()
  );
  const note = loggedAs === null ? undefined : t("workouts.loggedAt", { value: loggedAs });
  return (
    <ExerciseBlock
      head={
        <>
          <ExerciseHead
            name={title}
            onFold={onFold}
            onSkip={onSkip}
            menu={menu}
            progress={all === 0 ? 0 : tickedCount / all}
            {...(restAfter !== undefined && { rest: restAfter })}
          />
          <SupersetMembers
            members={group.members.map((item, letter) => {
              const history = onHistory(item);
              return {
                letter: letterOf(letter),
                name: nameOf(item),
                target: targetText(items[item]?.dose ?? { sets: 0 }, "strength", unit, {
                  round: true,
                  sessionRpe,
                }),
                ...(history !== undefined && { onHistory: history }),
              };
            })}
          />
        </>
      }
      add={{ label: t("workouts.addRound"), onPress: onAddRound }}
    >
      {Array.from({ length: rounds }, (_, set) => (
        <React.Fragment key={set}>
          <Label small color={colors.textSecondary} style={{ paddingTop: set === 0 ? 0 : 6 }}>
            {t("workouts.roundN", { n: set + 1 })}
          </Label>
          {group.members.map((item, letter) => {
            const at = { item, set };
            const value = done.find((d) => d.item === item)?.sets[set];
            if (value === undefined) return null;
            const name = nameOf(item);
            const on = ticked.has(setKey(at));
            const label = t("activities.setOf", { exercise: name, n: set + 1 });
            const targetRpe = items[item]?.dose.targetRpe;
            const isPicked = selected?.item === item && selected.set === set;
            return (
              <React.Fragment key={item}>
                {holdRow(at) || (
                  <SetRow
                    position={memberSetLabel(letter, set)}
                    name={name}
                    label={label}
                    ticked={on}
                    onToggle={() => onToggle(at)}
                    state={
                      on
                        ? "done"
                        : current?.item === item && current.set === set
                          ? "current"
                          : "plan"
                    }
                    text={setRowText(value, unit)}
                    rpeText={setRpeText(value)}
                    {...(!isPicked && { trailing: null })}
                    selected={isPicked}
                    onSelect={() => onSelect(at)}
                    onRemove={() => onRemoveSet(at)}
                    removeLabel={t("activities.removeSet", { n: set + 1 })}
                    testID={`set-row-${item}-${set}`}
                    {...(targetRpe !== undefined && {
                      rpe: on ? (
                        <RpeField
                          set={value}
                          target={targetRpe}
                          slot={rpeOrder.slot(setKey(at))}
                          label={label}
                          {...(isPicked && note !== undefined && { note })}
                          onChange={(v) => onChange(at, v)}
                        />
                      ) : null,
                    })}
                  >
                    <SetDoneFields
                      set={value}
                      lifting={lifting(item)}
                      unit={unit}
                      label={label}
                      {...(isPicked && on && note !== undefined && { note })}
                      onChange={(v) => onChange(at, v)}
                    />
                  </SetRow>
                )}
              </React.Fragment>
            );
          })}
        </React.Fragment>
      ))}
    </ExerciseBlock>
  );
}
