import React from "react";
import { View } from "react-native";
import type { Occurrence } from "@sendtally/features/training";
import { DayMark } from "./DayMark";

export type DayMarksProps = { plans: readonly Occurrence[] };

/** A mark per workout a day holds, as the plan calendar shows it; moved and skipped runs leave none. */
export function DayMarks({ plans }: DayMarksProps): React.ReactElement {
  return (
    <View
      style={{
        maxWidth: 40,
        flexDirection: "row",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
        gap: 3,
      }}
    >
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
    </View>
  );
}
