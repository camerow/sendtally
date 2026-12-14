import type { CalendarDate } from "@sendtally/core/hang";
import { shortDate } from "@sendtally/features/hang";
import { t } from "@sendtally/features/i18n";
import { occurrenceLine, type Occurrence } from "@sendtally/features/training";

/** "Today · Strength · 20 min", "Missed Wed, Dec 9 · Strength · 15 min": a run's day and what it is. */
export function runWhen(o: Occurrence, today: CalendarDate): string {
  const day =
    o.status === "missed"
      ? t("plan.missedOn", { day: shortDate(o.date) })
      : o.date === today
        ? t("training.today")
        : shortDate(o.date);
  return [day, occurrenceLine(o)].filter((p) => p !== "").join(" · ");
}
