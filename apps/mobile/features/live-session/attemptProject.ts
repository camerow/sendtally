import { router } from "expo-router";
import { running, startLive } from "./startLive";

/**
 * Attempt on a project: joins the climbing session already going with the climb picked, or
 * starts one, once a workout running is dealt with.
 */
export function attemptProject(climbId: string, go: typeof router.push = router.push): void {
  const open = (): void => go({ pathname: "/session/live", params: { climb: climbId } });
  if (running()?.climbing === true) open();
  else startLive(open);
}
