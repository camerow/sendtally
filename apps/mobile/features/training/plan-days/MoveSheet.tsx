import React from "react";
import { Text, View } from "react-native";
import type { CalendarDate } from "@sendtally/core/hang";
import { colors } from "@sendtally/design/tokens";
import { shortDate } from "@sendtally/features/hang";
import { t } from "@sendtally/features/i18n";
import {
  applyBulkMove,
  canMoveTo,
  daysLeftFor,
  trainingDay,
  useTrainingLog,
  type Occurrence,
} from "@sendtally/features/training";
import { useApi } from "../../../lib/api";
import { Button } from "../components/Button";
import { SheetHeader } from "../components/SheetHeader";
import { useHangData } from "../data/HangDataContext";
import { HangSheet } from "../data/HangSheet";
import { usePlanActions } from "../plan/usePlanActions";
import { type } from "../type";
import { AlsoHas } from "./AlsoHas";
import { DayChips } from "./DayChips";
import { runWhen } from "./runWhen";

export type MoveSheetProps = {
  occurrence: Occurrence;
  name: string;
  onClose: () => void;
  /** Skip it this week, in place of a move. */
  onSkip?: () => void;
  /** After the move, with what puts it back. */
  onMoved?: (to: CalendarDate, undo: () => void) => void;
};

const open = (o: Occurrence): boolean => o.status === "planned" || o.status === "missed";

/** Reschedules one planned run to a day left in its week, showing what that day already holds. */
export function MoveSheet({
  occurrence: o,
  name,
  onClose,
  onSkip,
  onMoved,
}: MoveSheetProps): React.ReactElement {
  const { today } = useHangData();
  const { log } = useTrainingLog(useApi());
  const actions = usePlanActions();
  const plansOn = (d: CalendarDate): Occurrence[] => trainingDay(log, d, today).plans;
  const days = daysLeftFor(o, today);
  const can = (d: CalendarDate): boolean => canMoveTo(o, d, today, plansOn);
  const [to, setTo] = React.useState<CalendarDate | null>(() => days.find(can) ?? null);
  const none = !days.some(can);
  return (
    <HangSheet visible onClose={onClose} closeLabel={t("common.cancel")}>
      <View style={{ gap: 16, paddingBottom: 12 }}>
        <SheetHeader
          kicker={runWhen(o, today)}
          title={t("plan.rescheduleName", { name })}
          action={t("common.cancel")}
          onAction={onClose}
        />
        {none ? (
          <Text style={[type.body, { fontSize: 15, lineHeight: 21, color: colors.gunmetal }]}>
            {t("plan.noDaysLeft")}
          </Text>
        ) : (
          <>
            <DayChips
              days={days}
              selected={to}
              today={today}
              onPick={setTo}
              can={can}
              busy={(d) => plansOn(d).some(open)}
            />
            {to !== null && <AlsoHas day={to} plans={plansOn(to).filter(open)} />}
            <Button
              label={to === null ? t("plan.move") : t("plan.moveTo", { day: shortDate(to) })}
              disabled={to === null}
              onPress={() => {
                if (to === null) return;
                const undo = applyBulkMove(actions, [o], to);
                onClose();
                onMoved?.(to, undo);
              }}
              variant="primary"
              height={54}
            />
          </>
        )}
        {onSkip !== undefined && (
          <Button
            label={t("plan.skipThisWeek")}
            onPress={onSkip}
            variant={none ? "outline" : "plain"}
            height={none ? 54 : 48}
          />
        )}
      </View>
    </HangSheet>
  );
}
