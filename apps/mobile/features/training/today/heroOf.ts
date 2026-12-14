import { dayEntries, type Occurrence, type TrainingDay } from "@sendtally/features/training";
import type { DoneToday, Hero } from "./types";

/**
 * What today's hero leads with: the first workout still to do and the rest of the day under it,
 * done for today, or a rest day with what comes next.
 */
export function heroOf(
  today: TrainingDay,
  coming: readonly Occurrence[],
  isLocked: (o: Occurrence) => boolean = () => false
): Hero {
  const entries = dayEntries(today);
  const done = entries.flatMap((e): DoneToday[] =>
    e.kind === "done"
      ? [{ occurrence: e.occurrence, item: e.item }]
      : e.kind === "logged"
        ? [{ occurrence: null, item: e.item }]
        : []
  );
  const planned = entries.flatMap((e) =>
    e.kind === "plan" && e.occurrence.status === "planned" ? [e.occurrence] : []
  );
  const todo = [...planned.filter((o) => !isLocked(o)), ...planned.filter(isLocked)];
  const [first, ...rest] = todo;
  if (first !== undefined) return { kind: "next", first, rest, done };
  if (done.length > 0) return { kind: "done", done };
  return { kind: "rest", next: coming[0] ?? null };
}
