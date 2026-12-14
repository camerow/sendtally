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
  const control = <RangeChips shown={range} onPick={setRange} years={years} />;
  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
      {side === "climbing" ? (
        <ClimbingInsights range={range} control={control} />
      ) : (
        <HangDataProvider>
          <StatsCards range={range} control={control} />
        </HangDataProvider>
      )}
    </ScrollView>
  );
}
