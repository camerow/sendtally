/** The parts of training stats, each a card on Train > Stats and a page behind it. */
export const STATS_PARTS = ["workload", "load", "sessions", "trained", "exercises"] as const;

export type StatsPart = (typeof STATS_PARTS)[number];
