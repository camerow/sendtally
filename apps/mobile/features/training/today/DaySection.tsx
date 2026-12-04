import React from "react";
import { Pressable, Text, View } from "react-native";
import { colors } from "@sendtally/design/tokens";
import { dayTitle } from "@sendtally/features/hang";
import { t } from "@sendtally/features/i18n";
import {
  dayEntries,
  loggedKind,
  type LoggedItem,
  type TrainingDay,
  loggedRowText,
  loggedKey,
  useBulkSelect,
} from "@sendtally/features/training";
import { DashedPanel } from "../components/DashedPanel";
import { HangIcon } from "../components/HangIcon";
import { press } from "../../../lib/press";
import { type } from "../type";
import { Label } from "../components/Label";
import { Title } from "../components/Title";
import { useHangData } from "../data/HangDataContext";
import { useLibrary } from "../library/useLibrary";
import { useLocks } from "../locks";
import { LoggedRow } from "./LoggedRow";
import { OccurrenceCard } from "./OccurrenceCard";
import { OccurrenceRow } from "./OccurrenceRow";
import { SkippedRow } from "./SkippedRow";
import { useDisplayScales } from "@sendtally/features/settings";

export type DaySectionProps = {
  day: TrainingDay;
  onOpen: (item: LoggedItem) => void;
  /** Off where the screen's hero already names the day. */
  heading?: boolean;
  /** As the week list shows a day: a date line but on Today, and an empty day as nothing more. */
  quiet?: boolean;
};

/** Amber, as a missed day needs the user: a tint behind ink dark enough to read on it. */
const MISSED_TINT = "rgba(194,124,14,0.14)";
const MISSED_INK = "#7A4E07";

/** A day in plan order: each plan as it stands, a done one as the session that did it, then what else was logged. */
export function DaySection({
  day,
  onOpen,
  heading = true,
  quiet = false,
}: DaySectionProps): React.ReactElement {
  const { model } = useHangData();
  const scales = useDisplayScales();
  const library = useLibrary().state;
  const locks = useLocks();
  const workout = (id: string) =>
    library.status === "ready" ? library.data.workout(id) : undefined;
  const bulk = useBulkSelect();
  const empty = day.logged.length === 0 && day.plans.length === 0;
  const title = day.isToday ? t("training.today") : dayTitle(day.date);
  const missed = day.plans.filter((o) => {
    const w = workout(o.membership.workoutId);
    return o.status === "missed" && w !== undefined && !locks.day(o.membership, w);
  });
  // The week list keeps display size for Today; every other day reads as a quiet date line.
  const head =
    quiet && !day.isToday ? (
      <View
        style={{
          paddingTop: 12,
          marginBottom: -4,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          minHeight: 32,
        }}
      >
        <Label color={colors.textSecondary}>{title}</Label>
        {bulk.available && !bulk.active && missed.length > 0 && (
          <Pressable
            onPress={() => bulk.start(missed)}
            accessibilityRole="button"
            style={press({
              height: 32,
              paddingHorizontal: 12,
              borderRadius: 10,
              flexDirection: "row",
              alignItems: "center",
              gap: 6,
              backgroundColor: MISSED_TINT,
            })}
          >
            <HangIcon name="schedule" color={MISSED_INK} size={15} strokeWidth={2} />
            <Text style={[type.bodyBold, { fontSize: 13, color: MISSED_INK }]}>
              {t("plan.rescheduleN", { n: missed.length })}
            </Text>
          </Pressable>
        )}
      </View>
    ) : (
      <View style={{ paddingTop: 4 }}>
        <Title size={26}>{title}</Title>
      </View>
    );
  if (empty && quiet) return head;
  return (
    <View style={{ gap: 12 }}>
      {heading && head}
      {dayEntries(day).map((e) => {
        if (e.kind !== "plan") {
          const { item } = e;
          return (
            <LoggedRow
              key={
                e.kind === "done"
                  ? `${e.occurrence.membership.id}:${loggedKey(item)}`
                  : loggedKey(item)
              }
              kind={loggedKind(item)}
              text={loggedRowText(item, model, scales)}
              onPress={() => onOpen(item)}
            />
          );
        }
        const o = e.occurrence;
        const w = workout(o.membership.workoutId);
        if (w === undefined) return null;
        const locked = locks.day(o.membership, w);
        if (o.status === "skipped")
          return <SkippedRow key={o.membership.id} occurrence={o} workout={w} locked={locked} />;
        return day.isToday && o.status === "planned" && !bulk.active ? (
          <OccurrenceCard key={o.membership.id} occurrence={o} workout={w} locked={locked} />
        ) : (
          <OccurrenceRow key={o.membership.id} occurrence={o} workout={w} locked={locked} />
        );
      })}
      {empty && (
        <DashedPanel
          title={t("hang.restDay")}
          body={day.isPast ? t("hang.restDayPast") : t("hang.restDayFuture")}
        />
      )}
    </View>
  );
}
