import { router } from "expo-router";
import type { Exercise } from "@sendtally/api-client";
import { exerciseKey } from "@sendtally/features/statistics";

/** Opens an exercise's one history view, by its name, so every exercise has one; none for a blank name. */
export function openExerciseHistory(
  exercises: readonly Pick<Exercise, "id" | "name">[] | null,
  name: string
): (() => void) | undefined {
  if (name.trim() === "") return undefined;
  const found = exercises?.find((e) => exerciseKey(e.name) === exerciseKey(name));
  return () =>
    router.push({
      pathname: "/exercise/history",
      params: found === undefined ? { name } : { id: found.id, name },
    });
}
