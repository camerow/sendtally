import React from "react";
import type { SendtallyApi } from "@sendtally/api-client";
import { queries, useQuery } from "../query";
import { isClimbHolder } from "../sessions/meta";
import { libraryOf } from "../workouts/library";
import { useWorkouts } from "../workouts/useWorkouts";
import type { TrainingLog } from "./days";
import { usePlan } from "./usePlan";

export type TrainingLogQuery = {
  log: TrainingLog;
  /** Everything it reads has loaded; until then what has not is empty. */
  ready: boolean;
  /** Something failed to load, or to refresh, and what shows is what this phone had. */
  failed: boolean;
  reload: () => void;
};

const EMPTY_PLAN = {
  blocks: [],
  memberships: [],
  weekChanges: [],
  planChanges: [],
  membershipDays: [],
};

/** The log and the plan as the training screens read them, with every workout to look up. */
export function useTrainingLog(api: SendtallyApi): TrainingLogQuery {
  const sessionsQuery = useQuery(queries.sessions(api));
  const hangQuery = useQuery(queries.hang(api));
  const planQuery = usePlan(api);
  const mineQuery = useWorkouts(api);
  const all = [sessionsQuery, hangQuery, planQuery, mineQuery];
  const sessions = sessionsQuery.state;
  const hang = hangQuery.state;
  const plan = planQuery.state;
  const mine = mineQuery.state;
  const failed = all.some((q) => q.refreshFailed || q.state.status === "error");
  const [r1, r2, r3, r4] = [
    sessionsQuery.reload,
    hangQuery.reload,
    planQuery.reload,
    mineQuery.reload,
  ];
  return React.useMemo((): TrainingLogQuery => {
    const byId = new Map(libraryOf(mine.status === "ready" ? mine.data : []).map((w) => [w.id, w]));
    return {
      log: {
        climbs:
          sessions.status === "ready"
            ? sessions.data.sessions.filter((s) => !isClimbHolder(s))
            : [],
        activities: sessions.status === "ready" ? sessions.data.activities : [],
        hangs: hang.status === "ready" ? hang.data.sessions : [],
        plan: plan.status === "ready" ? plan.data : EMPTY_PLAN,
        workout: (id) => byId.get(id),
      },
      ready: [sessions, hang, plan, mine].every((s) => s.status === "ready"),
      failed,
      reload: () => [r1, r2, r3, r4].forEach((r) => void r()),
    };
  }, [sessions, hang, plan, mine, failed, r1, r2, r3, r4]);
}
