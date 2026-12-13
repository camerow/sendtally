import React from "react";
import { Text, View } from "react-native";
import { type CalendarDate } from "@sendtally/core/hang";
import { colors } from "@sendtally/design/tokens";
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
import { useApi } from "../../../lib/api";
import { Button } from "../components/Button";
import { HangIcon } from "../components/HangIcon";
import { Label } from "../components/Label";
import { MonthCalendar } from "../components/MonthCalendar";
import { SheetHeader } from "../components/SheetHeader";
import { useHangData } from "../data/HangDataContext";
import { HangSheet } from "../data/HangSheet";
import { useLibrary } from "../library/useLibrary";
import { DayMark } from "../today/DayMark";
import { type } from "../type";

const STAY_INK = colors.amberInk;
const STAY_MARK = colors.amber;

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
  const { log } = useTrainingLog(useApi());
  const library = useLibrary().state;
  const workout = (id: string) =>
    library.status === "ready" ? library.data.workout(id) : undefined;
  const plansOn = (d: CalendarDate) => trainingDay(log, d, today).plans;
  const [to, setTo] = React.useState<CalendarDate>(today);
  const plan = bulkMove(picked, to, plansOn);
  const rows = bulkDayRows(plan, plansOn(to).filter(canReschedule), to);
  const row = ({ occurrence: o, note, quiet, warning }: BulkDayRow): React.ReactElement | null => {
    const w = workout(o.membership.workoutId);
    if (w === undefined) return null;
    return (
      <View key={`${o.membership.id}:${o.date}`} style={{ gap: 2 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12, minHeight: 32 }}>
          <View style={{ width: 20, alignItems: "center" }}>
            <DayMark kind={w.kind} filled={false} />
          </View>
          <Text
            numberOfLines={1}
            style={[
              type.bodyBold,
              { flex: 1, fontSize: 15, color: quiet ? colors.textSecondary : colors.gunmetal },
            ]}
          >
            {w.name}
          </Text>
          {note !== "" && (
            <Text style={[type.mono, { fontSize: 12, color: colors.textSecondary }]}>{note}</Text>
          )}
        </View>
        {warning !== null && (
          <View style={{ flexDirection: "row", gap: 6, alignItems: "flex-start", paddingLeft: 32 }}>
            <View style={{ paddingTop: 2 }}>
              <HangIcon name="info" color={STAY_MARK} size={14} strokeWidth={2} />
            </View>
            <Text style={[type.body, { flex: 1, fontSize: 13, lineHeight: 18, color: STAY_INK }]}>
              {warning}
            </Text>
          </View>
        )}
      </View>
    );
  };
  return (
    <HangSheet visible onClose={onClose} closeLabel={t("common.cancel")}>
      <View style={{ gap: 16, paddingBottom: 12 }}>
        <SheetHeader
          kicker={t("plan.workoutCount", { count: picked.length })}
          title={t("plan.moveTitle")}
          action={t("common.cancel")}
          onAction={onClose}
        />
        <MonthCalendar
          selected={to}
          picked={[to]}
          min={today}
          today={today}
          shaded={() => false}
          plansOn={plansOn}
          onPick={setTo}
        />
        {rows.length > 0 && (
          <View
            style={{ gap: 6, padding: 14, borderRadius: 14, backgroundColor: colors.surfaceSoft }}
          >
            <Label color={colors.gunmetal}>{shortDate(to)}</Label>
            {rows.map(row)}
          </View>
        )}
        <Text style={[type.body, { fontSize: 13, lineHeight: 19, color: colors.textSecondary }]}>
          {t("plan.bulkMoveCopy")}
        </Text>
        <Button
          label={t("plan.rescheduleNTo", { n: plan.moving.length, day: shortDate(to) })}
          disabled={plan.moving.length === 0}
          onPress={() => {
            onMove(plan.moving, to);
            onClose();
          }}
          variant="primary"
          height={54}
        />
      </View>
    </HangSheet>
  );
}
