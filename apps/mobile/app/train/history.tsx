import { useLocalSearchParams } from "expo-router";
import React from "react";
import { HistoryPage } from "../../features/training/insights/HistoryPage";
import { statsRangeOf } from "../../features/training/insights/statsRoute";

export default function TrainHistoryRoute(): React.ReactElement {
  const { range } = useLocalSearchParams<{ range?: string }>();
  return <HistoryPage from={statsRangeOf(range)} />;
}
