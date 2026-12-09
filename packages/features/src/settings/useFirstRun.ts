import { useQuery, type FetchStatus, type QueryClient } from "@tanstack/react-query";
import type { ConnectionStatus, SendtallyApi } from "@sendtally/api-client";
import { NO_PROGRESS } from "../onboarding/wizardState";
import { queries } from "../query";
import { DEFAULT_GRADE_SCALES } from "./transforms";

/**
 * Whether first run shows: the cached or fetched status says so. Null only while the very first
 * fetch of an account with nothing cached is in flight; a failed or paused fetch reads as not
 * showing, as does a server without the field, so the app never waits on it.
 */
export function firstRunShows(
  data: Pick<ConnectionStatus, "firstRun"> | undefined,
  fetchStatus: FetchStatus
): boolean | null {
  if (data !== undefined) return data.firstRun === true;
  return fetchStatus === "fetching" ? null : false;
}

/** First run's gate, for the app shell. */
export function useFirstRun(api: SendtallyApi): boolean | null {
  const { data, fetchStatus } = useQuery(queries.status(api));
  return firstRunShows(data, fetchStatus);
}

/** What the server answers for an account it has never seen. */
export const NEW_ACCOUNT_STATUS: ConnectionStatus = {
  gradeScales: DEFAULT_GRADE_SCALES,
  role: "user",
  trainingReminders: { enabled: false, time: "08:00", promptSeen: false },
  firstRun: true,
  onboarding: { path: null, left: false, progress: NO_PROGRESS },
  strava: null,
};

/**
 * A just-created account opens first run from the status it is bound to have, instead of waiting
 * on the fetch; the copy is marked stale, so the gate still fetches the real one behind it.
 */
export function seedNewAccountStatus(client: QueryClient, api: SendtallyApi): void {
  client.setQueryData(queries.status(api).queryKey, NEW_ACCOUNT_STATUS, { updatedAt: 0 });
}
