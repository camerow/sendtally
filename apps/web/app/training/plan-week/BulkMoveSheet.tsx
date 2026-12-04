import React from "react";
import { type CalendarDate } from "@sendtally/core/hang";
import { shortDate } from "@sendtally/features/hang";
import { t } from "@sendtally/features/i18n";
import {
  bulkMove,
  canReschedule,
  bulkDayRows,
  trainingDay,
  useTrainingLog,
  type BulkDayRow,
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
 * and what lands, and each run that stays put, warned in its row.
 */
export function BulkMoveSheet({ picked, onMove, onClose }: BulkMoveSheetProps): React.ReactElement {
  const { today } = useHangData();
  const { log } = useTrainingLog(useAppApi());
  const workoutOf = workoutIn(useLibrary());
  const plansOn = (d: CalendarDate): Occurrence[] => trainingDay(log, d, today).plans;
  const [to, setTo] = React.useState<CalendarDate>(today);
  const plan = bulkMove(picked, to, plansOn);
  const rows = bulkDayRows(plan, plansOn(to).filter(canReschedule), to);
  const row = ({ occurrence: o, note, quiet, warning }: BulkDayRow): React.ReactElement | null => {
    const w = workoutOf(o.membership.workoutId);
    if (w === undefined) return null;
    return (
      <li key={`${o.membership.id}:${o.date}`}>
        <div className="bulk-move-row">
          <span className="bulk-move-mark">
            <DayMark kind={w.kind} filled={false} />
          </span>
          <span className={quiet ? "bulk-move-name bulk-move-name--quiet" : "bulk-move-name"}>
            {w.name}
          </span>
          {note !== "" && <span className="bulk-move-note">{note}</span>}
        </div>
        {warning !== null && (
          <p className="bulk-move-stays">
            <Icon name="info" size={14} strokeWidth={2} />
            <span>{warning}</span>
          </p>
        )}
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
      <MonthCalendar
        selected={to}
        picked={[to]}
        min={today}
        today={today}
        plansOn={plansOn}
        onPick={setTo}
      />
      {rows.length > 0 && (
        <div className="bulk-move-day">
          <span className="plan-label">{shortDate(to)}</span>
          <ul className="bulk-move-list">{rows.map(row)}</ul>
        </div>
      )}
      <p className="sheet-copy">{t("plan.bulkMoveCopy")}</p>
    </Sheet>
  );
}
