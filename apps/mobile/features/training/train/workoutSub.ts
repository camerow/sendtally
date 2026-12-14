import { kindLabel } from "@sendtally/features/activities";
import { durationLabel } from "@sendtally/features/sessions";
import { workoutMinutes, type LibraryWorkout } from "@sendtally/features/workouts";

/** "Strength · 50 min": a workout's category and how long it runs. */
export function workoutSub(w: LibraryWorkout): string {
  const minutes = workoutMinutes(w);
  return [kindLabel(w.kind), ...(minutes === null ? [] : [durationLabel(minutes)])].join(" · ");
}
