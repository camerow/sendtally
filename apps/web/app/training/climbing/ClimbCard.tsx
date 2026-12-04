import React from "react";
import type { SessionItem, WeightUnit } from "@sendtally/core/hang";
import { t } from "@sendtally/features/i18n";
import { setClimbOf, wallLeft, type ClimbDraft, type Tally } from "@sendtally/features/log-session";
import { useDisplayScales } from "@sendtally/features/settings";
import {
  exerciseName,
  targetText,
  type ClimbPlan,
  type ClimbRow as ClimbSet,
} from "@sendtally/features/workouts";
import type { MoreMenuItem } from "../../components/MoreMenu";
import type { About } from "../components/AboutButton";
import { ExerciseBlock } from "../components/ExerciseBlock";
import { ExerciseHead } from "../components/ExerciseHead";
import { onControl } from "../components/SetRow";
import { useSessionTarget } from "../components/sessionTarget";
import { RestPreview } from "../players/RestPreview";
import { climbGradeText } from "./ClimbGrade";
import { ClimbHeadings } from "./ClimbHeadings";
import { ClimbRow } from "./ClimbRow";
import { GradePicker } from "./GradePicker";
import { ClockToggle } from "./ClockToggle";
import { SetWallTime } from "./SetWallTime";

export type ClimbCardProps = {
  item: SessionItem;
  plan: ClimbPlan;
  rows: readonly ClimbSet[];
  unit: WeightUnit;
  /** The workout tally: every climb's row changes on it, whichever card it is on. */
  tally: Tally;
  /** The grade picker is on this card, under its picked set. */
  picking: boolean;
  /** A press on the card outside its controls moves the grade picker to it. */
  onPress: () => void;
  onPressSet: (set: number) => void;
  onAddSet: () => void;
  /** A climb taken out, for its Undo, with its grade as the climber reads it. */
  onRemoved: (climb: ClimbDraft, grade: string) => void;
  /** The rest a set's end started, under it while it runs. */
  restUnder: (set: number) => React.ReactNode;
  about?: About | undefined;
  /** Where its history opens. */
  history?: string | undefined;
  onFold: () => void;
  menu: readonly MoreMenuItem[];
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
  onPress,
  onPressSet,
  onAddSet,
  onRemoved,
  restUnder,
  about,
  history,
  onFold,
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
  const clear = tally.clearSelection;
  React.useEffect(() => {
    if (selected === null) return;
    const onClick = (e: MouseEvent): void => {
      if (e.target instanceof Element && !onControl(e.target) && !e.target.closest(".set-item"))
        clear();
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [selected, clear]);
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
          {...(history !== undefined && { history })}
          onFold={onFold}
          menu={menu}
        />
      }
      add={{
        label: t("activities.addSet"),
        accessibilityLabel: t("activities.addSetTo", { exercise: name }),
        onPress: onAddSet,
      }}
    >
      {rows.map((row, i) => {
        const rest =
          restUnder(row.set - 1) ||
          (i < rows.length - 1 && restS > 0 && <RestPreview seconds={restS} />);
        return (
          <React.Fragment key={row.set}>
            <div className="climb-set-line">
              <button
                type="button"
                className="climb-set-head"
                aria-label={t("workouts.climbInSet", { set: row.set })}
                onClick={() => onPressSet(row.set)}
              >
                <span className="train-label">{t("tally.setLabel", { set: row.set })}</span>
                {row.state === "done" && row.onS === null && (
                  <span className="climb-set-done">{t("common.done")}</span>
                )}
              </button>
              {row.onS !== null && (
                <SetWallTime
                  set={row.set}
                  value={row.onS}
                  targetS={plan.onS}
                  onChange={(onS) => onWallTime(row.set, onS)}
                />
              )}
              {ex !== undefined && row.state === "current" && left !== null && (
                <ClockToggle
                  label={t("tally.setLabel", { set: row.set })}
                  left={left}
                  running={ex.setStartedAt !== undefined}
                  onToggle={tally.toggleWall}
                />
              )}
            </div>
            <div>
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
              {picking && row.picked && <GradePicker tally={tally} />}
            </div>
            {rest}
          </React.Fragment>
        );
      })}
    </ExerciseBlock>
  );
}
