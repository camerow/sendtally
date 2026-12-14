import { useLocalSearchParams } from "expo-router";
import React from "react";
import { ClimbingGrades } from "../../features/climbs/ClimbingGrades";
import { statsRangeOf } from "../../features/training/insights/statsRoute";

export default function ClimbingGradesRoute(): React.ReactElement {
  const { range, discipline } = useLocalSearchParams<{ range?: string; discipline?: string }>();
  return (
    <ClimbingGrades
      from={statsRangeOf(range)}
      discipline={discipline === "route" ? "route" : discipline === "boulder" ? "boulder" : null}
    />
  );
}
