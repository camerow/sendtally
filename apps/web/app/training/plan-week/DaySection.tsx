import React from "react";
import { dayTitle } from "@sendtally/features/hang";
import { t } from "@sendtally/features/i18n";
import {
  dayEntries,
  loggedKind,
  loggedRowText,
  type TrainingDay,
  loggedKey,
  useBulkSelect,
} from "@sendtally/features/training";
import { useDisplayScales } from "@sendtally/features/settings";
import { Icon } from "../../components/Icon";
import { DashedPanel } from "../components/DashedPanel";
import { useHangData } from "../data/HangDataContext";
import { useLibrary, workoutIn } from "../library/useLibrary";
import { useLocks } from "../locks";
import { LoggedRow } from "./LoggedRow";
import { OccurrenceCard } from "./OccurrenceCard";
import { OccurrenceRow } from "./OccurrenceRow";
import { loggedPath } from "./planLinks";
import { SkippedRow } from "./SkippedRow";

/**
 * A day in plan order, as the week list shows it: each plan as it stands, a done one as what
 * did it, then what else was logged. Today is a title; any other day a quiet date line, and
 * an empty day, Today too, nothing more.
 */
export function DaySection({
  day,
  heading = true,
}: {
  day: TrainingDay;
  /** Off where the page's own title already names the day. */
  heading?: boolean;
}): React.ReactElement {
  const { model } = useHangData();
  const scales = useDisplayScales();
  const workoutOf = workoutIn(useLibrary());
  const locks = useLocks();
  const bulk = useBulkSelect();
  const empty = day.logged.length === 0 && day.plans.length === 0;
  const missed = day.plans.filter((o) => {
    const w = workoutOf(o.membership.workoutId);
    return o.status === "missed" && w !== undefined && !locks.day(o.membership, w);
  });
  const head = day.isToday ? (
    <h2 className="plan-day-title">{t("training.today")}</h2>
  ) : (
    <div className="plan-day-line plan-day-line--row">
      <h2 className="plan-label plan-label--muted">{dayTitle(day.date)}</h2>
      {bulk.available && !bulk.active && missed.length > 0 && (
        <button type="button" className="plan-missed-move" onClick={() => bulk.start(missed)}>
          <Icon name="today" size={15} strokeWidth={2} />
          {t("plan.rescheduleN", { n: missed.length })}
        </button>
      )}
    </div>
  );
  if (heading && empty) return head;
  return (
    <div className="plan-day">
      {heading && head}
      {dayEntries(day).map((e) => {
        if (e.kind !== "plan") {
          const { item } = e;
          return (
            <LoggedRow
              key={
                e.kind === "done"
                  ? `${e.occurrence.membership.id}:${loggedKey(item)}`
                  : loggedKey(item)
              }
              kind={loggedKind(item)}
              text={loggedRowText(item, model, scales)}
              to={loggedPath(item)}
            />
          );
        }
        const o = e.occurrence;
        const w = workoutOf(o.membership.workoutId);
        if (w === undefined) return null;
        const locked = locks.day(o.membership, w);
        if (o.status === "skipped")
          return <SkippedRow key={o.membership.id} occurrence={o} workout={w} locked={locked} />;
        return day.isToday && o.status === "planned" && !bulk.active ? (
          <OccurrenceCard key={o.membership.id} occurrence={o} workout={w} locked={locked} />
        ) : (
          <OccurrenceRow key={o.membership.id} occurrence={o} workout={w} locked={locked} />
        );
      })}
      {empty && (
        <DashedPanel
          title={t("hang.restDay")}
          body={day.isPast ? t("hang.restDayPast") : t("hang.restDayFuture")}
        />
      )}
    </div>
  );
}
