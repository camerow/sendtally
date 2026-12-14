import { dayDisc, dayMarks, type TrainingDay } from "@sendtally/features/training";
import { dayTitle } from "@sendtally/features/hang";
import { t } from "@sendtally/features/i18n";
import type { StripDay } from "../../../components/types";

/** A training week as the strip draws it, today's arc on while a workout runs. */
export const stripDays = (days: readonly TrainingDay[], running: boolean): StripDay[] =>
  days.map((day) => {
    const marks = dayMarks(day);
    return {
      date: day.date,
      disc: dayDisc(day),
      today: day.isToday,
      running: running && day.isToday,
      label: t("training.dayAria", {
        day: dayTitle(day.date),
        logged: marks.filter((m) => m.filled).length,
        planned: marks.filter((m) => !m.filled).length,
      }),
    };
  });
