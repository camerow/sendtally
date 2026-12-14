import React from "react";
import { Pressable, Text, View } from "react-native";
import type { SessionItem, WeightUnit } from "@sendtally/core/hang";
import { colors } from "@sendtally/design/tokens";
import { t } from "@sendtally/features/i18n";
import { setClimbOf, wallLeft, type ClimbDraft, type Tally } from "@sendtally/features/log-session";
import { useDisplayScales } from "@sendtally/features/settings";
import {
  exerciseName,
  targetText,
  type ClimbPlan,
  type ClimbRow as ClimbSet,
} from "@sendtally/features/workouts";
import type { About } from "../components/AboutButton";
import { Label } from "../components/Label";
import type { DetailMenuRow } from "../components/types";
import { RestPreview } from "../rest/RestPreview";
import { ExerciseBlock } from "../sets/ExerciseBlock";
import { ExerciseHead } from "../sets/ExerciseHead";
import { type } from "../type";
import { climbGradeText } from "./ClimbGrade";
import { ClimbHeadings } from "./ClimbHeadings";
import { ClimbRow } from "./ClimbRow";
import { GradePicker } from "./GradePicker";
import { SetWallTime } from "./SetWallTime";
import { ClockToggle } from "./ClockToggle";
import { useSessionTarget } from "../sets/sessionTarget";

export type ClimbCardProps = {
  item: SessionItem;
  plan: ClimbPlan;
  rows: readonly ClimbSet[];
  unit: WeightUnit;
  /** The workout tally: every climb's row changes on it, whichever card it is on. */
  tally: Tally;
  /** The grade picker is on this card, under its picked set. */
  picking: boolean;
  /** The run's dock holds the grade picker, so the card draws none. */
  pickerInDock?: boolean;
  /** A press on the card outside its inputs moves the grade picker to it. */
  onPress: () => void;
  onPressSet: (set: number) => void;
  onAddSet: () => void;
  /** A climb taken out, for its Undo, with its grade as the climber reads it. */
  onRemoved: (climb: ClimbDraft, grade: string) => void;
  /** The rest a set's end started, under it while it runs. */
  restUnder: (set: number) => React.ReactNode;
  about?: About | undefined;
  onHistory?: (() => void) | undefined;
  onFold: () => void;
  /** Skip for now, on its head. */
  onSkip?: (() => void) | undefined;
  menu: readonly DetailMenuRow[];
  onEdit: (key: string) => void;
  /** A timed set's time on the wall, typed in its line. */
  onWallTime: (set: number, onS: number) => void;
};

/** A climbing exercise: a row per climb in every set, the grades under the set they go to. */
export function ClimbCard({
  item,
  plan,
  rows,
  unit,
  tally,
  picking,
  pickerInDock = false,
  onPress,
  onPressSet,
  onAddSet,
  onRemoved,
  restUnder,
  about,
  onHistory,
  onFold,
  onSkip,
  menu,
  onEdit,
  onWallTime,
}: ClimbCardProps): React.ReactElement {
  const sessionRpe = useSessionTarget();
  const restS = item.dose.setRestS ?? 0;
  const ex = picking ? tally.draft?.exercise : undefined;
  const left = ex === undefined ? null : wallLeft(ex, tally.now);
  const selected = tally.selection?.kind === "row" ? tally.selection.key : null;
  const scales = useDisplayScales();
  const headed = rows.find((r) => r.climbs.length > 0)?.set;
  const name = exerciseName(item.exercise);
  return (
    <ExerciseBlock
      onPress={onPress}
      head={
        <ExerciseHead
          name={name}
          target={targetText(item.dose, plan.onS === undefined ? "climbs" : "wallTime", unit, {
            sessionRpe,
          })}
          about={about}
          {...(onHistory !== undefined && { onHistory })}
          onFold={onFold}
          onSkip={onSkip}
          menu={menu}
        />
      }
      add={{
        label: t("activities.addSet"),
        accessibilityLabel: t("activities.addSetTo", { exercise: name }),
        onPress: onAddSet,
      }}
    >
      {rows.flatMap((row, i) => {
        const clock =
          ex !== undefined && row.state === "current" && left !== null ? (
            <ClockToggle
              label={t("tally.setLabel", { set: row.set })}
              left={left}
              running={ex.setStartedAt !== undefined}
              onToggle={tally.toggleWall}
            />
          ) : null;
        const rest =
          restUnder(row.set - 1) ||
          (i < rows.length - 1 && restS > 0 && <RestPreview seconds={restS} />);
        return [
          <View
            key={`label${row.set}`}
            style={{ minHeight: 40, paddingTop: 6, flexDirection: "row", alignItems: "center" }}
          >
            <Pressable
              onPress={() => onPressSet(row.set)}
              accessibilityRole="button"
              accessibilityLabel={t("workouts.climbInSet", { set: row.set })}
              style={{
                flex: 1,
                minHeight: 34,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <Label small color={colors.textSecondary}>
                {t("tally.setLabel", { set: row.set })}
              </Label>
              {row.state === "done" && row.onS === null && (
                <Text style={[type.body, { fontSize: 13, color: colors.textMuted }]}>
                  {t("common.done")}
                </Text>
              )}
            </Pressable>
            {row.onS !== null && (
              <SetWallTime
                set={row.set}
                value={row.onS}
                targetS={plan.onS}
                onChange={(onS) => onWallTime(row.set, onS)}
              />
            )}
            {clock}
          </View>,
          <View key={`climbs${row.set}`}>
            {row.set === headed && <ClimbHeadings />}
            {row.climbs.map((c, n) => (
              <ClimbRow
                key={c.key}
                position={n + 1}
                climb={setClimbOf(c)}
                selected={selected === c.key}
                onSelect={() => tally.toggleRow(c.key)}
                onRemove={() => {
                  tally.remove(c.key);
                  onRemoved(c, climbGradeText(c, scales));
                }}
                onTries={(tries) => tally.setTries(c.key, tries)}
                onFlip={() => tally.flip(c.key)}
                onEdit={() => onEdit(c.key)}
              />
            ))}
            {picking && !pickerInDock && row.picked && <GradePicker tally={tally} />}
          </View>,
          rest === false || rest === null || rest === undefined ? null : (
            <React.Fragment key={`rest${row.set}`}>{rest}</React.Fragment>
          ),
        ];
      })}
    </ExerciseBlock>
  );
}
