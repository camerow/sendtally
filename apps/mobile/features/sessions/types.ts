import type { ClimbLogRowVM } from "@sendtally/features/climbs";
import type { LogItem } from "@sendtally/features/journal";

/** A way into an empty log, drawn as a link. */
export type LogEmptyLink = { key: string; title: string; onPress: () => void };

export type LogRow = LogItem | { type: "climb"; key: string; row: ClimbLogRowVM };
