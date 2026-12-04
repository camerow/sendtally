import React from "react";
import { queries, useQuery } from "@sendtally/features/query";
import { statsYears } from "@sendtally/features/trends";
import { useApi } from "../../lib/api";

/** Calendar years with anything logged in them, newest first, for the range chips. */
export function useStatsYears(): number[] {
  const { state } = useQuery(queries.sessionsWithClimbs(useApi()));
  return React.useMemo(() => (state.status === "ready" ? statsYears(state.data) : []), [state]);
}
