import React from "react";
import { Pressable, Text, View } from "react-native";
import { colors } from "@sendtally/design/tokens";
import { t } from "@sendtally/features/i18n";
import {
  canReschedule,
  type Occurrence,
  KIND_LOOK,
  occurrenceMeta,
  occurrenceTag,
  plannedItems,
  useBulkSelect,
} from "@sendtally/features/training";
import type { LibraryWorkout } from "@sendtally/features/workouts";
import { Lock } from "../../../components/Lock";
import { pressRow } from "../../../lib/press";
import { DetailMenu } from "../components/DetailMenu";
import { Label } from "../components/Label";
import { dayRows } from "../plan-days/dayRows";
import { useDayChanges } from "../plan-days/useDayChanges";
import { logLibraryWorkout } from "../library-detail/startLibraryWorkout";
import { openMembershipPage } from "../locks";
import { type } from "../type";
import { openOccurrence } from "./openOccurrence";
import { PickTick } from "./PickTick";
import { DayMark } from "./DayMark";
import { KindCircle } from "./KindCircle";

export type OccurrenceRowProps = {
  occurrence: Occurrence;
  workout: LibraryWorkout;
  /** Members only: its name muted, the lock in place of ···, and a press opens Membership. */
  locked?: boolean;
};

/**
 * A planned workout on a day that is not today's to start: still to come, or missed, crossed
 * on its kind's mark, which the card and its ··· open the sheet to log, reschedule or skip.
 */
export function OccurrenceRow({
  occurrence,
  workout,
  locked = false,
}: OccurrenceRowProps): React.ReactElement {
  const { status } = occurrence;
  const missed = status === "missed";
  const changes = useDayChanges();
  const [menu, setMenu] = React.useState(false);
  const bulk = useBulkSelect();
  const pickable = bulk.active && !locked && canReschedule(occurrence);
  const planned = plannedItems(occurrence);
  const tag = occurrenceTag(t("hang.planned"), occurrence);
  const meta = occurrenceMeta(occurrence);
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingHorizontal: 14,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: colors.lineOnLightStrong,
        overflow: "hidden",
      }}
    >
      {missed ? (
        <KindCircle kind={workout.kind} badge="missed" />
      ) : (
        <DayMark kind={workout.kind} filled={false} />
      )}
      <Pressable
        onPress={() =>
          pickable
            ? bulk.toggle(occurrence)
            : locked
              ? openMembershipPage("plan_day")
              : missed
                ? setMenu(true)
                : openOccurrence(occurrence)
        }
        accessibilityRole="button"
        accessibilityLabel={
          locked
            ? t("common.membersOnly", { label: workout.name })
            : missed
              ? `${t("hang.missed")}: ${workout.name}`
              : undefined
        }
        style={pressRow({ flex: 1, gap: 3, paddingVertical: missed ? 12 : 10 })}
      >
        {!missed && (
          <Label small color={KIND_LOOK[workout.kind].ink}>
            {tag}
          </Label>
        )}
        <Text
          style={[
            type.bodyBold,
            { fontSize: 15, color: locked ? colors.textMuted : colors.gunmetal },
          ]}
        >
          {workout.name}
        </Text>
        {meta !== "" && (
          <Text style={[type.mono, { fontSize: 12, color: colors.textSecondary }]}>{meta}</Text>
        )}
      </Pressable>
      {locked && <Lock />}
      {pickable && (
        <PickTick
          name={workout.name}
          picked={bulk.isPicked(occurrence)}
          onPress={() => bulk.toggle(occurrence)}
        />
      )}
      {!locked && !bulk.active && (status === "planned" || missed) && (
        <DetailMenu
          open={menu}
          onOpenChange={setMenu}
          rows={dayRows(
            (kind) => changes.open(kind, occurrence, workout.name),
            missed ? () => logLibraryWorkout(workout, occurrence.date, planned) : undefined,
            changes.remove(occurrence),
            bulk.available ? () => bulk.start([occurrence]) : undefined
          )}
        />
      )}
      {changes.sheets}
    </View>
  );
}
