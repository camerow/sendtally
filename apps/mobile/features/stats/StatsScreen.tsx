import React from "react";
import { ScrollView } from "react-native";
import { queries, useQuery } from "@sendtally/features/query";
import { statsYears, type TrendRange } from "@sendtally/features/trends";
import { useApi } from "../../lib/api";
import { RangeChips } from "../../components/RangeChips";
import { ClimbingInsights } from "../climbs/ClimbingInsights";
import { HangDataProvider } from "../training/data/HangDataProvider";
import { TrainingInsights } from "../training/insights/TrainingInsights";
import type { StatsSegment } from "./statsSegment";

/** One half's numbers over a range, as the Stats segment of the Climb or Train tab. */
export function StatsScreen({ side }: { side: StatsSegment }): React.ReactElement {
  const [range, setRange] = React.useState<TrendRange>("all");
  const { state } = useQuery(queries.sessionsWithClimbs(useApi()));
  const years = React.useMemo(
    () => (state.status === "ready" ? statsYears(state.data) : []),
    [state]
  );
  return (
    <ScrollView
      contentContainerStyle={{ gap: 14, paddingHorizontal: 18, paddingTop: 14, paddingBottom: 32 }}
    >
      <RangeChips shown={range} onPick={setRange} years={years} />
      {side === "climbing" ? (
        <ClimbingInsights range={range} />
      ) : (
        <HangDataProvider>
          <TrainingInsights range={range} />
        </HangDataProvider>
      )}
    </ScrollView>
  );
}
