import React from "react";
import { weekday, type CalendarDate } from "@sendtally/core/hang";
import { shortDate, weekdayShort } from "@sendtally/features/hang";
import { t } from "@sendtally/features/i18n";
import {
  bulkMove,
  canReschedule,
  stayText,
  trainingDay,
  useTrainingLog,
  type Occurrence,
} from "@sendtally/features/training";
import { Icon } from "../../components/Icon";
import { Sheet } from "../../components/Sheet";
import { useAppApi } from "../../lib/useAppApi";
import { MonthCalendar } from "../components/MonthCalendar";
import { useHangData } from "../data/HangDataContext";
import { useLibrary, workoutIn } from "../library/useLibrary";
import { DayMark } from "./DayMark";

export type BulkMoveSheetProps = {
  picked: readonly Occurrence[];
  onMove: (moving: readonly Occurrence[], to: CalendarDate) => void;
  onClose: () => void;
};

/**
 * Reschedules the picked runs to one day from today on: the day as it will read, what is there
 * and what lands, and a line for each run that stays where it is.
 */
export function BulkMoveSheet({ picked, onMove, onClose }: BulkMoveSheetProps): React.ReactElement {
  const { today } = useHangData();
  const { log } = useTrainingLog(useAppApi());
  const workoutOf = workoutIn(useLibrary());
  const plansOn = (d: CalendarDate): Occurrence[] => trainingDay(log, d, today).plans;
  const [to, setTo] = React.useState<CalendarDate>(today);
  const plan = bulkMove(picked, to, plansOn);
  const there = plansOn(to).filter(canReschedule);
  const row = (o: Occurrence, note: string, quiet: boolean): React.ReactElement | null => {
    const w = workoutOf(o.membership.workoutId);
    if (w === undefined) return null;
    return (
      <li key={`${o.membership.id}:${o.date}`} className="bulk-move-row">
        <span className="bulk-move-mark">
          <DayMark kind={w.kind} filled={false} />
        </span>
        <span className={quiet ? "bulk-move-name bulk-move-name--quiet" : "bulk-move-name"}>
          {w.name}
        </span>
        <span className="bulk-move-note">{note}</span>
      </li>
    );
  };
  return (
    <Sheet
      open
      kicker={t("plan.workoutCount", { count: picked.length })}
      title={t("plan.moveTitle")}
      onClose={onClose}
      action={{
        label: t("plan.rescheduleNTo", { n: plan.moving.length, day: shortDate(to) }),
        disabled: plan.moving.length === 0,
        onPress: () => {
          onMove(plan.moving, to);
          onClose();
        },
      }}
    >
      <MonthCalendar selected={to} picked={[to]} min={today} today={today} onPick={setTo} />
      {(there.length > 0 || plan.moving.length > 0) && (
        <div className="bulk-move-day">
          <span className="plan-label">{shortDate(to)}</span>
          <ul className="bulk-move-list">
            {there.map((o) => row(o, t("hang.planned"), true))}
            {plan.moving.map((o) =>
              row(o, t("plan.fromDay", { day: weekdayShort(weekday(o.date)) }), false)
            )}
          </ul>
        </div>
      )}
      {plan.staying.map((s) => (
        <p key={`${s.occurrence.membership.id}:${s.occurrence.date}`} className="bulk-move-stays">
          <Icon name="info" size={16} strokeWidth={2} />
          <span>{stayText(s, workoutOf(s.occurrence.membership.workoutId)?.name ?? "", to)}</span>
        </p>
      ))}
      <p className="sheet-copy">{t("plan.bulkMoveCopy")}</p>
    </Sheet>
  );
}
