import React from "react";
import { Pressable, Text, View } from "react-native";
import { weekday } from "@sendtally/core/hang";
import { colors } from "@sendtally/design/tokens";
import { shortDate, weekdayLong } from "@sendtally/features/hang";
import { t } from "@sendtally/features/i18n";
import {
  dayEntries,
  isOneOff,
  loggedRowText,
  loggedKey,
  occurrenceLine,
  plannedOn,
  runKey,
  type LoggedItem,
  type Occurrence,
  type TrainingDay,
} from "@sendtally/features/training";
import { useDisplayScales } from "@sendtally/features/settings";
import { Icon } from "../../../components/Icon";
import { pressRow } from "../../../lib/press";
import { Button } from "../components/Button";
import { SheetHeader } from "../components/SheetHeader";
import { useHangData } from "../data/HangDataContext";
import { HangSheet } from "../data/HangSheet";
import { useLibrary } from "../library/useLibrary";
import { openMembershipPage, useLocks } from "../locks";
import { usePlanActions } from "../plan/usePlanActions";
import { type } from "../type";
import { DayEditRow } from "./DayEditRow";

export type DayEditSheetProps = {
  day: TrainingDay;
  onClose: () => void;
  onReschedule: (o: Occurrence, name: string) => void;
  /** The rest of the day together, in the bulk reschedule sheet. */
  onRescheduleRest: (runs: readonly Occurrence[]) => void;
  onAdd: () => void;
  onOpenLogged: (item: LoggedItem) => void;
};

const undone = (o: Occurrence): boolean => o.status === "planned" || o.status === "missed";

/**
 * One day's workouts, where they are rescheduled, added and removed: press a row to select it,
 * then Remove at its lead or Reschedule at its trailing edge.
 */
export function DayEditSheet({
  day,
  onClose,
  onReschedule,
  onRescheduleRest,
  onAdd,
  onOpenLogged,
}: DayEditSheetProps): React.ReactElement {
  const { model } = useHangData();
  const scales = useDisplayScales();
  const library = useLibrary().state;
  const locks = useLocks();
  const actions = usePlanActions();
  const [selected, setSelected] = React.useState<string | null>(null);
  const workout = (id: string) =>
    library.status === "ready" ? library.data.workout(id) : undefined;
  const entries = dayEntries(day);
  const isLockedRun = (o: Occurrence): boolean => {
    const w = workout(o.membership.workoutId);
    return w !== undefined && locks.day(o.membership, w);
  };
  const open = day.plans.filter((o) => o.status === "planned" && !isLockedRun(o));
  const remove = (o: Occurrence): void => {
    setSelected(null);
    if (isOneOff(o.membership)) void actions.deleteMembership(o.membership.id);
    else
      void actions.savePlanChange({
        membershipId: o.membership.id,
        plannedOn: plannedOn(o),
        kind: "skip",
        movedTo: null,
        reason: null,
        note: null,
      });
  };
  return (
    <HangSheet
      visible
      onClose={onClose}
      closeLabel={t("common.close")}
      footer={
        selected === null && day.isToday && open.length >= 2 ? (
          <View style={{ paddingHorizontal: 18, paddingBottom: 8 }}>
            <Button
              label={t("plan.rescheduleRest")}
              onPress={() => {
                onClose();
                onRescheduleRest(open);
              }}
              variant="outline"
              height={52}
            />
          </View>
        ) : undefined
      }
    >
      <View style={{ paddingBottom: 12 }}>
        <SheetHeader
          kicker={day.isToday ? t("training.today") : weekdayLong(weekday(day.date))}
          title={shortDate(day.date)}
          action={t("common.close")}
          onAction={onClose}
        />
        <View style={{ marginTop: 12 }}>
          {entries.map((e) => {
            if (e.kind !== "plan") {
              const text = loggedRowText(e.item, model, scales);
              return (
                <DayEditRow
                  key={
                    e.kind === "done"
                      ? `${e.occurrence.membership.id}:${loggedKey(e.item)}`
                      : loggedKey(e.item)
                  }
                  name={e.kind === "done" ? (e.occurrence.workout?.name ?? text.name) : text.name}
                  meta={e.kind === "done" ? occurrenceLine(e.occurrence) : text.meta}
                  done
                  onPress={() => {
                    onClose();
                    onOpenLogged(e.item);
                  }}
                />
              );
            }
            const o = e.occurrence;
            const w = workout(o.membership.workoutId);
            if (w === undefined) return null;
            const key = runKey(o);
            if (isLockedRun(o))
              return (
                <DayEditRow
                  key={key}
                  name={w.name}
                  meta={occurrenceLine(o)}
                  locked
                  onPress={() => openMembershipPage("plan_day")}
                />
              );
            const on = selected === key;
            if (!undone(o))
              return (
                <DayEditRow
                  key={key}
                  name={w.name}
                  meta={t("plan.skipped")}
                  quiet
                  selected={on}
                  onPress={() => setSelected(on ? null : key)}
                  action={{
                    label: t("plan.undoSkip"),
                    onPress: () => {
                      setSelected(null);
                      void actions.undoPlanChange(o.membership.id, plannedOn(o));
                    },
                  }}
                />
              );
            return (
              <DayEditRow
                key={key}
                name={w.name}
                meta={o.status === "missed" ? t("hang.missed") : occurrenceLine(o)}
                selected={on}
                onPress={() => setSelected(on ? null : key)}
                onRemove={() => remove(o)}
                action={{
                  label: t("plan.move"),
                  accessibilityLabel: t("plan.rescheduleName", { name: w.name }),
                  onPress: () => {
                    setSelected(null);
                    onClose();
                    onReschedule(o, w.name);
                  },
                }}
              />
            );
          })}
          {!day.isPast && (
            <Pressable
              onPress={() => {
                onClose();
                onAdd();
              }}
              accessibilityRole="button"
              style={pressRow({
                flexDirection: "row",
                alignItems: "center",
                minHeight: 56,
                borderTopWidth: 1,
                borderTopColor: colors.lineOnLight,
              })}
            >
              <View style={{ width: 46 }}>
                <Icon name="plus" size={18} strokeWidth={2} color={colors.azureInk} />
              </View>
              <Text style={[type.bodyBold, { fontSize: 15, color: colors.azureInk }]}>
                {t("plan.addWorkout")}
              </Text>
            </Pressable>
          )}
        </View>
      </View>
    </HangSheet>
  );
}
