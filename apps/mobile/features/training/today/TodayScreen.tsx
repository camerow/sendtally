import { router, useLocalSearchParams, useNavigation } from "expo-router";
import React from "react";
import { ScrollView, View } from "react-native";
import {
  addDays,
  blockWeekOn,
  daysBetween,
  isCalendarDate,
  weekStart,
  weekday,
  type CalendarDate,
} from "@sendtally/core/hang";
import { shortDate, weekdayShort, weekTitle } from "@sendtally/features/hang";
import { t } from "@sendtally/features/i18n";
import {
  applyBulkMove,
  blockGroups,
  trainingDay,
  trainingWeek,
  useTrainingLog,
  type Occurrence,
} from "@sendtally/features/training";
import { SetupStack } from "../../../components/SetupStack";
import { StatusBanner } from "../../../components/StatusBanner";
import { Toast } from "../../../components/Toast";
import { useApi } from "../../../lib/api";
import { useOnline } from "../../../lib/useOnline";
import { ImportResultToast } from "../../import/ImportResultToast";
import { useLiveRun } from "../../live-session/liveRun";
import { openBlock } from "../blocks/openBlock";
import { useHangData } from "../data/HangDataContext";
import { useLibrary } from "../library/useLibrary";
import { openMembershipPage, useLocks } from "../locks";
import { BulkMoveSheet } from "../plan-days/BulkMoveSheet";
import { DayEditSheet } from "../plan-days/DayEditSheet";
import { useDayChanges } from "../plan-days/useDayChanges";
import { usePlanActions } from "../plan/usePlanActions";
import { AddWorkoutsSheet, type Scheduled } from "../planning/AddWorkoutsSheet";
import { ComingUp } from "./ComingUp";
import { heroOf } from "./heroOf";
import { HeroMenu } from "./HeroMenu";
import { openLogged } from "./openLogged";
import { openOccurrence } from "./openOccurrence";
import { usePlanSetupCards } from "./setup/usePlanSetupCards";
import { stripDays } from "./stripDays";
import { WeekCard } from "./WeekCard";
import { WeekEmpty } from "./WeekEmpty";
import { WeekHero } from "./WeekHero";

const weekOffset = (today: CalendarDate, date: CalendarDate): number =>
  daysBetween(weekStart(today), weekStart(date)) / 7;

const COMING = 6;

type Note = { message: string; undo?: () => void };

/**
 * The Week tab: today in the hero with the one press that starts it, the week at a glance, and
 * what comes up next. A day of the strip opens its sheet, the one place a day is edited.
 */
export function TodayScreen(): React.ReactElement {
  const navigation = useNavigation();
  const asked = useLocalSearchParams<{ date?: string; at?: string; imported?: string }>();
  const { today } = useHangData();
  const { log, ready, failed, reload } = useTrainingLog(useApi());
  const library = useLibrary().state;
  const locks = useLocks();
  const actions = usePlanActions();
  const setupCards = usePlanSetupCards();
  const run = useLiveRun();
  const online = useOnline();
  const [offset, setOffset] = React.useState(0);
  const [dayOpen, setDayOpen] = React.useState<CalendarDate | null>(null);
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [adding, setAdding] = React.useState<CalendarDate | null>(null);
  const [rest, setRest] = React.useState<readonly Occurrence[] | null>(null);
  const [scheduled, setScheduled] = React.useState<Scheduled | null>(null);
  const [note, setNote] = React.useState<Note | null>(null);
  const changes = useDayChanges((name, to, undo) =>
    setNote({ message: t("plan.rescheduledName", { name, day: weekdayShort(weekday(to)) }), undo })
  );

  const request = asked.date !== undefined && isCalendarDate(asked.date) ? asked.date : null;
  const [seen, setSeen] = React.useState<string | null>(null);
  const requestKey = request === null ? null : `${request}:${asked.at ?? ""}`;
  if (requestKey !== seen) {
    setSeen(requestKey);
    if (request !== null) setOffset(weekOffset(today, request));
  }

  React.useEffect(
    () => navigation.addListener("tabPress" as never, () => setOffset(0)),
    [navigation]
  );

  const workout = (id: string) =>
    library.status === "ready" ? library.data.workout(id) : undefined;
  const isLocked = (o: Occurrence): boolean => {
    const w = workout(o.membership.workoutId);
    return w !== undefined && locks.day(o.membership, w);
  };

  const monday = weekStart(today);
  const shown = trainingWeek(log, addDays(monday, offset * 7), today);
  const todayDay = trainingDay(log, today, today);
  const coming = [
    ...trainingWeek(log, monday, today),
    ...trainingWeek(log, addDays(monday, 7), today),
  ]
    .filter((d) => d.date > today)
    .flatMap((d) => d.plans.filter((o) => o.status === "planned"))
    .slice(0, COMING);
  const hero = heroOf(todayDay, coming, isLocked);
  const missed = shown.flatMap((d) => d.plans.filter((o) => o.status === "missed" && !isLocked(o)));
  const blocks = blockGroups(log.plan.blocks, today).current.map((b) => ({
    id: b.id,
    name: b.name,
    week: t("plan.blockWeek", { at: blockWeekOn(b, today) ?? 1, of: b.weeks }),
  }));
  const empty = ready && log.plan.memberships.length === 0 && run === null;
  const opened = dayOpen === null ? null : trainingDay(log, dayOpen, today);
  const first = hero.kind === "next" ? hero.first : null;
  const firstWorkout = first === null ? undefined : workout(first.membership.workoutId);
  const seeAll = (): void => router.setParams({ view: "workouts" });

  const body = empty ? (
    <WeekEmpty today={today} onSeeAll={seeAll} />
  ) : (
    <>
      <WeekHero
        today={today}
        hero={hero}
        run={run}
        onMore={() => setMenuOpen(true)}
        onStartAWorkout={seeAll}
      />
      <View style={{ gap: 16, paddingHorizontal: 18, paddingTop: 16 }}>
        {failed && (
          <StatusBanner
            tone="amber"
            text={t("training.couldntLoadWeekStale")}
            action={{ label: t("common.retry"), onPress: reload }}
          />
        )}
        <WeekCard
          days={stripDays(shown, run !== null)}
          heading={weekTitle(offset)}
          onStep={(by) => setOffset(offset + by)}
          onDay={setDayOpen}
          missed={missed}
          onReschedule={(o) => changes.open("move", o, o.workout?.name ?? "")}
          onOpenMissed={openOccurrence}
          blocks={blocks}
          onBlock={(id) => openBlock(id, t("plan.tab"))}
          offline={!online}
        />
        <ComingUp
          runs={coming}
          isLocked={isLocked}
          onOpen={(o) => (isLocked(o) ? openMembershipPage("plan_day") : openOccurrence(o))}
          onSchedule={() => setAdding(today)}
        />
      </View>
    </>
  );

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        {body}
        {setupCards.length > 0 && (
          <View style={{ paddingTop: 16 }}>
            <SetupStack cards={setupCards} total={4} />
          </View>
        )}
      </ScrollView>
      {menuOpen && (
        <HeroMenu
          title={first?.workout?.name ?? t("activities.doneForToday")}
          next={
            first !== null && firstWorkout !== undefined
              ? { occurrence: first, workout: firstWorkout }
              : null
          }
          onSkip={() => {
            if (first !== null) changes.open("skip", first, first.workout?.name ?? "");
          }}
          onEditToday={() => setDayOpen(today)}
          onClose={() => setMenuOpen(false)}
        />
      )}
      {opened !== null && (
        <DayEditSheet
          day={opened}
          onClose={() => setDayOpen(null)}
          onReschedule={(o, name) => changes.open("move", o, name)}
          onRescheduleRest={setRest}
          onAdd={() => setAdding(opened.date)}
          onOpenLogged={openLogged}
        />
      )}
      {changes.sheets}
      {rest !== null && (
        <BulkMoveSheet
          picked={rest}
          onClose={() => setRest(null)}
          onMove={(runs, to) =>
            setNote({
              message: t("plan.rescheduledTo", { count: runs.length, day: shortDate(to) }),
              undo: applyBulkMove(actions, runs, to),
            })
          }
        />
      )}
      <AddWorkoutsSheet
        flow={{ date: adding ?? today, blockId: null }}
        visible={adding !== null}
        onClose={() => setAdding(null)}
        onScheduled={(made) => {
          setScheduled(made);
          setOffset(weekOffset(today, made.start));
        }}
      />
      {note !== null && (
        <Toast
          message={note.message}
          {...(note.undo !== undefined && {
            action: { label: t("common.undo"), onPress: note.undo },
          })}
          onHide={() => setNote(null)}
        />
      )}
      {scheduled !== null && (
        <Toast
          message={t("plan.scheduledName", { name: scheduled.name })}
          action={{
            label: t("plan.viewTemplate"),
            onPress: () => openBlock(scheduled.id, t("plan.tab")),
          }}
          onHide={() => setScheduled(null)}
        />
      )}
      {scheduled === null && note === null && <ImportResultToast />}
    </View>
  );
}
