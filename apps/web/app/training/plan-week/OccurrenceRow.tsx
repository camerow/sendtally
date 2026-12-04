import React from "react";
import { Link } from "react-router";
import { t } from "@sendtally/features/i18n";
import {
  canReschedule,
  KIND_LOOK,
  occurrenceMeta,
  occurrenceTag,
  type Occurrence,
  useBulkSelect,
} from "@sendtally/features/training";
import type { LibraryWorkout } from "@sendtally/features/workouts";
import { Lock } from "../../components/Lock";
import { MoreMenu } from "../../components/MoreMenu";
import { membershipPagePath } from "../locks";
import { DayMark } from "./DayMark";
import { KindCircle } from "./KindCircle";
import { occurrenceLogLink, occurrencePath } from "./planLinks";
import { PickTick } from "./PickTick";
import { useDayChanges } from "./useDayChanges";

/**
 * A planned workout on a day that is not today's to start: still to come, or missed, crossed on
 * its kind's mark, with ··· to log it, reschedule or skip. Locked, the lock takes the ···'s place.
 */
export function OccurrenceRow({
  occurrence: o,
  workout,
  locked = false,
}: {
  occurrence: Occurrence;
  workout: LibraryWorkout;
  locked?: boolean;
}): React.ReactElement {
  const changes = useDayChanges();
  const bulk = useBulkSelect();
  const pickable = bulk.active && !locked && canReschedule(o);
  const missed = o.status === "missed";
  const meta = occurrenceMeta(o);
  return (
    <div className="plan-row plan-row--day">
      {missed ? (
        <KindCircle kind={workout.kind} badge="missed" />
      ) : (
        <DayMark kind={workout.kind} filled={false} />
      )}
      <Link
        to={locked ? membershipPagePath("plan_day") : occurrencePath(o)}
        onClick={(e) => {
          if (!pickable) return;
          e.preventDefault();
          bulk.toggle(o);
        }}
        className={
          locked
            ? "plan-row-text plan-row-text--link plan-row-text--locked"
            : "plan-row-text plan-row-text--link"
        }
        aria-label={
          locked
            ? t("common.membersOnly", { label: workout.name })
            : missed
              ? `${t("hang.missed")}: ${workout.name}`
              : undefined
        }
      >
        {!missed && (
          <span className="plan-label-small" style={{ color: KIND_LOOK[workout.kind].ink }}>
            {occurrenceTag(t("hang.planned"), o)}
          </span>
        )}
        <span className="plan-row-name">{workout.name}</span>
        {meta !== "" && <span className="plan-row-meta">{meta}</span>}
      </Link>
      {locked && <Lock />}
      {pickable && (
        <PickTick name={workout.name} picked={bulk.isPicked(o)} onPress={() => bulk.toggle(o)} />
      )}
      {!locked && !bulk.active && (o.status === "planned" || missed) && (
        <MoreMenu
          label={t("summary.more")}
          items={changes.items(o, workout.name, missed ? occurrenceLogLink(workout, o) : null)}
        />
      )}
      {changes.sheets}
    </div>
  );
}
