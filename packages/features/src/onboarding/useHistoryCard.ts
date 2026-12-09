import { useQueryClient } from "@tanstack/react-query";
import React from "react";
import type { SendtallyApi } from "@sendtally/api-client";
import { useClimbs, workoutClimbSessions } from "../climbs";
import { queries } from "../query";
import { useDisplayScales } from "../settings/GradeScalesProvider";
import { historyCard, type HistoryCardVM } from "./historyCard";

/** The card from the whole log, as Stats reads it; refetched after every save, so it grows with each climb. */
export function useHistoryCard(api: SendtallyApi): HistoryCardVM | null {
  const { state } = useClimbs(api);
  const scales = useDisplayScales();
  return React.useMemo(() => {
    if (state.status !== "ready") return null;
    const { sessions, activities, climbs } = state.data;
    return historyCard([...sessions, ...workoutClimbSessions(activities)], climbs, scales);
  }, [state, scales]);
}

/** Starts loading the card a step early, so the step that draws it opens with it instead of growing it in. */
export function usePrefetchHistoryCard(api: SendtallyApi): void {
  const client = useQueryClient();
  React.useEffect(() => {
    void client.prefetchQuery(queries.climbs(api));
    void client.prefetchQuery(queries.sessionsWithClimbs(api));
  }, [client, api]);
}
