import React from "react";
import { t } from "@sendtally/features/i18n";
import { elapsedClock } from "@sendtally/features/sessions";
import { NumberField } from "../../components/NumberField";

/** A climbing set's time on the wall stays under four hours. */
const WALL_TIME_MAX = 4 * 3600 - 1;

export type SetWallTimeProps = {
  set: number;
  /** Seconds on the wall. */
  value: number;
  /** The set's planned time, read after the field. */
  targetS?: number | undefined;
  onChange: (seconds: number) => void;
};

/** A timed climbing set's time on the wall, typed in its line in every state, in the run and the review alike. */
export function SetWallTime({
  set,
  value,
  targetS,
  onChange,
}: SetWallTimeProps): React.ReactElement {
  return (
    <span className="lap-moves lap-time climb-set-wall">
      <NumberField
        compact
        label={`${t("tally.setLabel", { set })} · ${t("workouts.dose.time")}`}
        value={value}
        mode={{ kind: "time", min: 0, max: WALL_TIME_MAX }}
        onChange={onChange}
      />
      {targetS !== undefined && (
        <span className="lap-of">{t("activities.holdOf", { time: elapsedClock(targetS) })}</span>
      )}
    </span>
  );
}
