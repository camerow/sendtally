import React from "react";
import { ScrollView } from "react-native";
import type { TrendRange } from "@sendtally/features/trends";
import { RangeChips } from "../../components/RangeChips";
import { ClimbingInsights } from "../climbs/ClimbingInsights";
import { HangDataProvider } from "../training/data/HangDataProvider";
import { StatsCards } from "../training/insights/StatsCards";
import type { StatsSegment } from "./statsSegment";
import { useStatsYears } from "./useStatsYears";

/** One half's numbers over a range, as the Stats segment of the Climb or Train tab. */
export function StatsScreen({ side }: { side: StatsSegment }): React.ReactElement {
  const [range, setRange] = React.useState<TrendRange>(side === "training" ? "7d" : "all");
  const years = useStatsYears();
  return (
    <ScrollView
      contentContainerStyle={{ gap: 14, paddingHorizontal: 18, paddingTop: 14, paddingBottom: 32 }}
    >
      <RangeChips shown={range} onPick={setRange} years={years} />
      {side === "climbing" ? (
        <ClimbingInsights range={range} />
      ) : (
        <HangDataProvider>
          <StatsCards range={range} />
        </HangDataProvider>
      )}
    </ScrollView>
  );
}
