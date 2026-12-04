import { blockEnd, isDated, weekday, type CalendarDate } from "@sendtally/core/hang";
import { shortDate, weekdayShort } from "../hang/format";
import { t } from "../i18n";
import { blockName } from "./blockName";
import { moveOf, plannedOn } from "./moves";
import type { Occurrence } from "./plan";
import type { PlanActions } from "./usePlanActions";

/** Why a run picked to reschedule stays where it is. */
export type StayReason = "taken" | "block";

export type BulkMove = {
  /** The runs that land on the day, in the order they were picked. */
  moving: Occurrence[];
  staying: { occurrence: Occurrence; why: StayReason }[];
};

/** A run's identity across renders: its plan and the day it was planned on. */
export const runKey = (o: Occurrence): string => `${o.membership.id}:${plannedOn(o)}`;

/** Whether a run can be picked to reschedule: still to do, or missed. */
export const canReschedule = (o: Occurrence): boolean =>
  o.status === "planned" || o.status === "missed";

/**
 * Sorts the picked runs into those that can land on `to` and those that stay: a run stays when
 * the day is past its block's end, or the day already holds its workout, counting the runs
 * placed before it. A run already on the day is neither, as it has nowhere to go.
 */
export function bulkMove(
  picked: readonly Occurrence[],
  to: CalendarDate,
  plansOn: (d: CalendarDate) => readonly Occurrence[]
): BulkMove {
  const there = new Set(
    plansOn(to)
      .filter((p) => p.status !== "moved")
      .map((p) => p.membership.workoutId)
  );
  const moving: Occurrence[] = [];
  const staying: BulkMove["staying"] = [];
  for (const o of picked) {
    if (o.date === to) continue;
    const dated = o.block !== null && isDated(o.block) ? o.block : null;
    if (dated !== null && (to < dated.start || to >= blockEnd(dated)))
      staying.push({ occurrence: o, why: "block" });
    else if (there.has(o.membership.workoutId)) staying.push({ occurrence: o, why: "taken" });
    else {
      there.add(o.membership.workoutId);
      moving.push(o);
    }
  }
  return { moving, staying };
}

export type BulkDayRow = {
  occurrence: Occurrence;
  /** "Planned" for what the day holds, the day it comes from for what lands, empty for a run that stays. */
  note: string;
  quiet: boolean;
  /** Why a picked run cannot land on the day, under the row it collides with or its own. */
  warning: string | null;
};

/**
 * The day box under the calendar: what the day holds, what lands, then the runs that stay put.
 * A run kept off by its workout warns under the day's row of that workout; one that has no such
 * row, or is kept off by its block's end, gets a row of its own.
 */
export function bulkDayRows(
  plan: BulkMove,
  there: readonly Occurrence[],
  to: CalendarDate
): BulkDayRow[] {
  const taken = t("plan.staysTaken", { day: shortDate(to) });
  const warned = new Set<string>();
  const own: BulkDayRow[] = [];
  for (const { occurrence: o, why } of plan.staying) {
    const holder =
      why === "taken"
        ? there.find(
            (p) => p.membership.workoutId === o.membership.workoutId && !warned.has(runKey(p))
          )
        : undefined;
    if (holder !== undefined) warned.add(runKey(holder));
    else
      own.push({
        occurrence: o,
        note: "",
        quiet: true,
        warning:
          why === "taken"
            ? taken
            : t("plan.staysBlock", { block: o.block === null ? "" : blockName(o.block) }),
      });
  }
  return [
    ...there.map((o) => ({
      occurrence: o,
      note: t("hang.planned"),
      quiet: true,
      warning: warned.has(runKey(o)) ? taken : null,
    })),
    ...plan.moving.map((o) => ({
      occurrence: o,
      note: t("plan.fromDay", { day: weekdayShort(weekday(o.date)) }),
      quiet: false,
      warning: null,
    })),
    ...own,
  ];
}

/**
 * Reschedules the runs to `to` and returns what puts each back as it was: its earlier move,
 * or the day as planned.
 */
export function applyBulkMove(
  actions: Pick<PlanActions, "savePlanChange" | "undoPlanChange">,
  moving: readonly Occurrence[],
  to: CalendarDate
): () => void {
  moving.forEach((o) => void actions.savePlanChange(moveOf(o, to)));
  return () =>
    moving.forEach((o) =>
      o.change === null
        ? void actions.undoPlanChange(o.membership.id, plannedOn(o))
        : void actions.savePlanChange(o.change)
    );
}
