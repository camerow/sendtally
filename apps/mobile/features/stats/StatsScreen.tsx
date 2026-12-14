import React from "react";
import { ScrollView, View } from "react-native";
import type { TrendRange } from "@sendtally/features/trends";
import { DarkBand } from "../../components/DarkBand";
import { RangeChips } from "../../components/RangeChips";
import { ClimbingInsights } from "../climbs/ClimbingInsights";
import { HangDataProvider } from "../training/data/HangDataProvider";
import { StatsCards } from "../training/insights/StatsCards";
import type { StatsSegment } from "./statsSegment";
import { useStatsYears } from "./useStatsYears";

/**
 * One half's numbers over a range, as the Stats segment of the Climb or Train tab. Climbing leads
 * with its range, which stays under the tab's header while what it ranges over scrolls.
 */
export function StatsScreen({ side }: { side: StatsSegment }): React.ReactElement {
  const [range, setRange] = React.useState<TrendRange>(side === "training" ? "7d" : "all");
  const years = useStatsYears();
  const control = <RangeChips shown={range} onPick={setRange} years={years} />;
  if (side === "climbing")
    return (
      <View style={{ flex: 1 }}>
        <DarkBand style={{ paddingBottom: 14 }}>{control}</DarkBand>
        <ScrollView testID="climbing-stats-body" contentContainerStyle={{ paddingBottom: 32 }}>
          <ClimbingInsights range={range} />
        </ScrollView>
      </View>
    );
  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
      <HangDataProvider>
        <StatsCards range={range} control={control} />
      </HangDataProvider>
    </ScrollView>
  );
}
