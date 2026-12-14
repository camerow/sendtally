import React from "react";
import { Text, View } from "react-native";
import type { CalendarDate } from "@sendtally/core/hang";
import { colors } from "@sendtally/design/tokens";
import { shortDate } from "@sendtally/features/hang";
import { t } from "@sendtally/features/i18n";
import {
  bulkDayRows,
  bulkMove,
  canReschedule,
  daysLeftFor,
  occurrenceLine,
  trainingDay,
  useTrainingLog,
  type Occurrence,
} from "@sendtally/features/training";
import { useApi } from "../../../lib/api";
import { Button } from "../components/Button";
import { SheetHeader } from "../components/SheetHeader";
import { useHangData } from "../data/HangDataContext";
import { HangSheet } from "../data/HangSheet";
import { type } from "../type";
import { AlsoHas } from "./AlsoHas";
import { DayChips } from "./DayChips";

export type BulkMoveSheetProps = {
  picked: readonly Occurrence[];
  onMove: (moving: readonly Occurrence[], to: CalendarDate) => void;
  onClose: () => void;
};

/**
 * Reschedules the rest of a day together, to one day left in the week: the runs that go, what
 * the day picked already holds, and any run that has to stay, with why.
 */
export function BulkMoveSheet({ picked, onMove, onClose }: BulkMoveSheetProps): React.ReactElement {
  const { today } = useHangData();
  const { log } = useTrainingLog(useApi());
  const plansOn = (d: CalendarDate): Occurrence[] => trainingDay(log, d, today).plans;
  const first = picked[0];
  const days = first === undefined ? [] : daysLeftFor(first, today);
  const can = (d: CalendarDate): boolean => bulkMove(picked, d, plansOn).moving.length > 0;
  const [to, setTo] = React.useState<CalendarDate | null>(() => days.find(can) ?? null);
  const plan = to === null ? null : bulkMove(picked, to, plansOn);
  const there = to === null ? [] : plansOn(to).filter(canReschedule);
  const warnings =
    plan === null || to === null
      ? []
      : bulkDayRows(plan, there, to).filter((r) => r.warning !== null);
  return (
    <HangSheet visible onClose={onClose} closeLabel={t("common.cancel")}>
      <View style={{ gap: 16, paddingBottom: 12 }}>
        <SheetHeader
          kicker={t("plan.workoutCount", { count: picked.length })}
          title={t("plan.rescheduleRest")}
          action={t("common.cancel")}
          onAction={onClose}
        />
        <View>
          {picked.map((o) => (
            <View
              key={`${o.membership.id}:${o.date}`}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 12,
                minHeight: 36,
                borderTopWidth: 1,
                borderTopColor: colors.lineOnLight,
              }}
            >
              <Text
                numberOfLines={1}
                style={[type.bodyBold, { flex: 1, fontSize: 15, color: colors.gunmetal }]}
              >
                {o.workout?.name ?? ""}
              </Text>
              <Text style={[type.body, { fontSize: 13, color: colors.textSecondary }]}>
                {occurrenceLine(o)}
              </Text>
            </View>
          ))}
        </View>
        {days.some(can) ? (
          <>
            <DayChips
              days={days}
              selected={to}
              today={today}
              onPick={setTo}
              can={can}
              busy={(d) => plansOn(d).some(canReschedule)}
            />
            {to !== null && <AlsoHas day={to} plans={there} />}
            {warnings.map((r) => (
              <Text
                key={`${r.occurrence.membership.id}:${r.occurrence.date}`}
                style={[type.body, { fontSize: 13, lineHeight: 18, color: colors.amberInk }]}
              >
                {`${r.occurrence.workout?.name ?? ""}: ${r.warning ?? ""}`}
              </Text>
            ))}
            <Button
              label={
                to === null || plan === null
                  ? t("plan.move")
                  : t("plan.rescheduleNTo", { n: plan.moving.length, day: shortDate(to) })
              }
              disabled={plan === null || plan.moving.length === 0}
              onPress={() => {
                if (plan === null || to === null) return;
                onMove(plan.moving, to);
                onClose();
              }}
              variant="primary"
              height={54}
            />
          </>
        ) : (
          <Text style={[type.body, { fontSize: 15, lineHeight: 21, color: colors.gunmetal }]}>
            {t("plan.noDaysLeftAll")}
          </Text>
        )}
      </View>
    </HangSheet>
  );
}
