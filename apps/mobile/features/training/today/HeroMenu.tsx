import React from "react";
import { View } from "react-native";
import { colors } from "@sendtally/design/tokens";
import { t } from "@sendtally/features/i18n";
import { plannedItems, type Occurrence } from "@sendtally/features/training";
import type { LibraryWorkout } from "@sendtally/features/workouts";
import { MenuRow } from "../../live-session/MenuRow";
import { Label } from "../components/Label";
import { SheetHeader } from "../components/SheetHeader";
import { HangSheet } from "../data/HangSheet";
import { logLibraryWorkout } from "../library-detail/startLibraryWorkout";
import { usePlannedItems } from "../library-detail/usePlannedItems";

export type HeroMenuProps = {
  /** The workout up next; none once the day is done, leaving Edit today alone. */
  next: { occurrence: Occurrence; workout: LibraryWorkout } | null;
  title: string;
  onSkip: () => void;
  onEditToday: () => void;
  onClose: () => void;
};

function LogAsDone({
  occurrence,
  workout,
  onDone,
}: {
  occurrence: Occurrence;
  workout: LibraryWorkout;
  onDone: () => void;
}): React.ReactElement {
  const run = usePlannedItems(workout, plannedItems(occurrence));
  return (
    <MenuRow
      icon="check"
      title={t("plan.logAsDone")}
      hint={t("plan.logAsDoneHint")}
      onPress={() => {
        onDone();
        logLibraryWorkout(workout, occurrence.date, run);
      }}
    />
  );
}

/** The hero's ···: log the workout up next as done, skip it this week, or edit today. */
export function HeroMenu({
  next,
  title,
  onSkip,
  onEditToday,
  onClose,
}: HeroMenuProps): React.ReactElement {
  return (
    <HangSheet visible onClose={onClose} closeLabel={t("common.close")}>
      <View style={{ gap: 4, paddingBottom: 12 }}>
        <SheetHeader
          kicker={t("training.today")}
          title={title}
          action={t("common.close")}
          onAction={onClose}
        />
        {next !== null && (
          <>
            <LogAsDone occurrence={next.occurrence} workout={next.workout} onDone={onClose} />
            <MenuRow
              icon="x"
              title={t("plan.skipThisWeek")}
              onPress={() => {
                onClose();
                onSkip();
              }}
            />
            <Label color={colors.textSecondary} style={{ marginTop: 12, marginLeft: 14 }}>
              {t("training.today")}
            </Label>
          </>
        )}
        <MenuRow
          icon="today"
          title={t("plan.editToday")}
          hint={t("plan.editTodayHint")}
          onPress={() => {
            onClose();
            onEditToday();
          }}
        />
      </View>
    </HangSheet>
  );
}
