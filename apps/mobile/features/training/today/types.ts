import type { LoggedItem, Occurrence } from "@sendtally/features/training";

/** Something done today, against the plan or on its own. */
export type DoneToday = { occurrence: Occurrence | null; item: LoggedItem };

export type Hero =
  | { kind: "next"; first: Occurrence; rest: Occurrence[]; done: DoneToday[] }
  | { kind: "done"; done: DoneToday[] }
  | { kind: "rest"; next: Occurrence | null };
