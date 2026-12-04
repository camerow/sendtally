import { t } from "@sendtally/features/i18n";
import type { StatsPart } from "./types";

export const statsPartTitle = (part: StatsPart): string =>
  part === "workload"
    ? t("statistics.workloadTitle")
    : part === "load"
      ? t("statistics.loadTitle")
      : part === "sessions"
        ? t("common.sessions")
        : part === "trained"
          ? t("statistics.whatYouTrained")
          : t("plan.tabExercises");
