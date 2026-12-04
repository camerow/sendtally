import { Redirect, useLocalSearchParams } from "expo-router";
import React from "react";
import { StatsPartPage } from "../../features/training/insights/StatsPartPage";
import { statsPartOf, statsRangeOf } from "../../features/training/insights/statsRoute";

export default function TrainStatsRoute(): React.ReactElement {
  const { part, range } = useLocalSearchParams<{ part?: string; range?: string }>();
  const shown = statsPartOf(part);
  if (shown === null) return <Redirect href="/(tabs)/train?view=stats" />;
  return <StatsPartPage part={shown} from={statsRangeOf(range)} />;
}
