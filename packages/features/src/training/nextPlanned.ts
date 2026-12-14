import { addDays, toLocalDate, type CalendarDate } from "@sendtally/core/hang";
import { formatDate, t } from "../i18n";
import { loggedSessions, type TrainingLog } from "./days";
import { nextOccurrence } from "./plan";

/** Each planned workout's next day from `today`, within the next fortnight. */
export function nextPlannedDays(
  log: TrainingLog,
  today: CalendarDate,
  horizonDays = 14
): Map<string, CalendarDate> {
  const logged = loggedSessions(log);
  const next = new Map<string, CalendarDate>();
  for (const m of log.plan.memberships) {
    const o = nextOccurrence(log.plan, m, log.workout, logged, today, horizonDays);
    const known = next.get(m.workoutId);
    if (o !== null && (known === undefined || o.date < known)) next.set(m.workoutId, o.date);
  }
  return next;
}

/** "Today", a weekday within the week ahead, or "25 Sep" further out. */
export function soonLabel(date: CalendarDate, today: CalendarDate): string {
  if (date === today) return t("training.today");
  const local = toLocalDate(date);
  return date < addDays(today, 7)
    ? formatDate(local, { weekday: "short" })
    : formatDate(local, { day: "numeric", month: "short" });
}
