import { t } from "@sendtally/features/i18n";
import type { DetailMenuRow } from "../components/types";

/**
 * Reschedule and Skip, as a ··· sheet or the day sheet lists them; a missed day leads with Log
 * it, to record it on the day it was planned. The week list adds Reschedule several, which
 * picks runs to move together. A one-off can also be removed, last.
 */
export const dayRows = (
  open: (kind: "move" | "skip") => void,
  logIt?: () => void,
  remove?: () => void,
  several?: () => void
): DetailMenuRow[] => [
  ...(logIt === undefined
    ? []
    : [
        {
          icon: "check" as const,
          title: t("workouts.logIt"),
          onPress: logIt,
        },
      ]),
  { icon: "today", title: t("plan.move"), onPress: () => open("move") },
  ...(several === undefined
    ? []
    : [{ icon: "check" as const, title: t("plan.rescheduleSeveral"), onPress: several }]),
  { icon: "x", title: t("plan.skip"), onPress: () => open("skip") },
  ...(remove === undefined
    ? []
    : [
        {
          icon: "trash" as const,
          title: t("plan.removeAction"),
          onPress: remove,
          danger: true,
        },
      ]),
];
