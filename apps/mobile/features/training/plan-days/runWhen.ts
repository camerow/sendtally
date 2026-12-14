import type { CalendarDate } from "@sendtally/core/hang";
import { shortDate } from "@sendtally/features/hang";
import { t } from "@sendtally/features/i18n";
import { occurrenceLine, type Occurrence } from "@sendtally/features/training";

/**
 * "Today · Strength · 20 min", "Missed Wed, Dec 9 · Strength · 15 min": a run's day and what it is.
 * Each part holds together, so a narrow line breaks between parts and never inside "90 min".
 */
export function runWhen(o: Occurrence, today: CalendarDate): string {
  const day =
    o.status === "missed"
      ? t("plan.missedOn", { day: shortDate(o.date) })
      : o.date === today
        ? t("training.today")
        : shortDate(o.date);
  return [day, ...occurrenceLine(o).split(" · ")]
    .filter((p) => p !== "")
    .map((p) => p.replace(/ /g, "\u00a0"))
    .join(" · ");
}
