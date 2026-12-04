import React from "react";
import type { SetClimb, SetDone } from "@sendtally/core/hang";
import { withClimbSent, withClimbTries } from "@sendtally/features/activities";
import { t } from "@sendtally/features/i18n";
import type { GradePickerModel } from "@sendtally/features/workouts";
import { ClimbHeadings } from "./ClimbHeadings";
import { ClimbRow } from "./ClimbRow";
import { GradePicker } from "./GradePicker";
import { SetWallTime } from "./SetWallTime";

/** A climb of a logged set, by where it sits. */
export type ClimbAt = { set: number; index: number };

export type ClimbSetsEditProps = {
  sets: readonly SetDone[];
  /** The set the grade picker is under, when it is on this exercise. */
  picking: number | null;
  picker: GradePickerModel;
  selected: ClimbAt | null;
  onSelect: (at: ClimbAt) => void;
  onPressSet: (set: number) => void;
  onChange: (at: ClimbAt, climb: SetClimb) => void;
  onRemove: (at: ClimbAt) => void;
  /** A timed set's planned time on the wall, read after its own. */
  targetS?: number | undefined;
  /** A timed set's time on the wall, typed in its line. */
  onWallTime: (set: number, onS: number) => void;
};

/** A logged climbing exercise's sets as the run draws them: a timed set's time in its line, a row per climb, the grades under one set. */
export function ClimbSetsEdit({
  sets,
  picking,
  picker,
  selected,
  onSelect,
  onPressSet,
  onChange,
  onRemove,
  targetS,
  onWallTime,
}: ClimbSetsEditProps): React.ReactElement {
  const headed = sets.findIndex((s) => (s.climbs?.length ?? 0) > 0);
  return (
    <>
      {sets.map((set, s) => (
        <div key={s}>
          <div className="climb-set-line">
            <button
              type="button"
              className="climb-set-head"
              aria-label={t("workouts.climbInSet", { set: s + 1 })}
              onClick={() => onPressSet(s)}
            >
              <span className="train-label">{t("tally.setLabel", { set: s + 1 })}</span>
            </button>
            {set.onS !== undefined && (
              <SetWallTime
                set={s + 1}
                value={set.onS}
                targetS={targetS}
                onChange={(onS) => onWallTime(s, onS)}
              />
            )}
          </div>
          {s === headed && <ClimbHeadings />}
          {(set.climbs ?? []).map((climb, index) => (
            <ClimbRow
              key={index}
              position={index + 1}
              climb={climb}
              selected={selected?.set === s && selected.index === index}
              onSelect={() => onSelect({ set: s, index })}
              onRemove={() => onRemove({ set: s, index })}
              onTries={(tries) => onChange({ set: s, index }, withClimbTries(climb, tries))}
              onFlip={() => onChange({ set: s, index }, withClimbSent(climb))}
            />
          ))}
          {picking === s && <GradePicker tally={picker} />}
        </div>
      ))}
    </>
  );
}
