import React from "react";
import type { Occurrence } from "@sendtally/features/training";
import { DayMark } from "./DayMark";

export type DayMarksProps = { plans: readonly Occurrence[] };

/** A mark per workout a day holds, as the plan calendar shows it; moved and skipped runs leave none. */
export function DayMarks({ plans }: DayMarksProps): React.ReactElement {
  return (
    <span className="calendar-day-marks">
      {plans.map((o) =>
        o.workout === undefined || o.status === "moved" || o.status === "skipped" ? null : (
          <DayMark
            key={o.membership.id}
            kind={o.workout.kind}
            filled={o.status === "done"}
            missed={o.status === "missed"}
          />
        )
      )}
    </span>
  );
}
