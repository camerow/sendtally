import { router } from "expo-router";
import type { CalendarDate } from "@sendtally/core/hang";
import type { TallyMeasure } from "@sendtally/features/exercises";
import { planLinkParams } from "@sendtally/features/training";
import {
  activityKindOf,
  timerParams,
  workoutStart,
  type LibraryWorkout,
  type PlannedItems,
} from "@sendtally/features/workouts";
import { activityFormPath, runPath } from "../data/workoutRunParams";
import { startIntervals } from "../intervals/intervalsParams";
import { startLive } from "../../live-session/startLive";
import { startLiveSession } from "../../live-session/startLiveSession";
import { startWorkout } from "../timer/startWorkout";

export type { PlannedItems };

/**
 * Runs a workout in the player its items call for (see `workoutStart`). From the workout's own
 * page `go` is `router.replace`, so leaving the run lands where that page was opened from.
 */
export function startLibraryWorkout(
  w: LibraryWorkout,
  date: CalendarDate,
  planned: PlannedItems,
  eachSide: (exercise: string) => boolean,
  tally?: (exercise: string) => TallyMeasure | null,
  isGrip?: (exercise: string) => boolean,
  go: typeof router.push = router.push
): void {
  const { link, session } = planned;
  const start = workoutStart(w, date, planned, eachSide, tally, isGrip);
  switch (start.open) {
    case "timer":
      return startWorkout(w.name, w.id, start.gripId, session, link, go);
    case "liveSession":
      return startLiveSession(link.membershipId === null ? undefined : link, w.name, go);
    case "intervals":
      return startIntervals(start.run, go);
    case "sets": {
      const { run } = start;
      return startLive(() => go(runPath(run)));
    }
  }
}

/**
 * Logs a workout without running it: its review, with every set ticked at the planned dose. A
 * climbing workout with nothing in it, which runs as the live session, logs its climbs in the
 * session form, on its planned day and linked to its plan.
 * A hangboard workout logs on `gripId` when given, its first item's grip otherwise.
 */
export function logLibraryWorkout(
  w: LibraryWorkout,
  date: CalendarDate,
  { link, session, items }: PlannedItems,
  gripId?: string
): void {
  const kind = activityKindOf(w.kind);
  if (kind === "climbing" && items.length === 0) {
    router.push({
      pathname: "/session/new",
      params: { ...planLinkParams(link), name: w.name, date },
    });
    return;
  }
  if (kind === null) {
    const grip = gripId ?? items[0]?.exercise ?? "";
    router.push({ pathname: "/workout/done", params: timerParams(w.id, grip, session, link) });
    return;
  }
  router.push(
    activityFormPath({
      kind,
      title: w.name,
      date,
      workoutId: w.id,
      link,
      session,
      minutes: w.minutes,
    })
  );
}
