import { Redirect, useLocalSearchParams } from "expo-router";
import React from "react";
import { useStatsSegment } from "../../features/stats/statsSegment";

/** The old Stats tab: the Stats segment of Climb or Train, by the half asked for. */
export default function Stats(): React.ReactElement {
  const { segment } = useLocalSearchParams<{ segment?: string }>();
  const [stored] = useStatsSegment();
  const side = segment === "climbing" || segment === "training" ? segment : stored;
  return (
    <Redirect
      href={{
        pathname: side === "training" ? "/(tabs)/train" : "/(tabs)/climb",
        params: { view: "stats" },
      }}
    />
  );
}
