import { useLocalSearchParams, useNavigation } from "expo-router";
import React from "react";
import { ScrollView, View } from "react-native";
import {
  addDays,
  daysBetween,
  isCalendarDate,
  weekStart,
  weekday,
  type CalendarDate,
} from "@sendtally/core/hang";
import { colors } from "@sendtally/design/tokens";
import { longDate } from "@sendtally/features/hang";
import { t } from "@sendtally/features/i18n";
import {
  applyBulkMove,
  blockGroups,
  blockMembers,
  trainingWeek,
  useBulkSelect,
  useTrainingLog,
} from "@sendtally/features/training";
import { shortDate } from "@sendtally/features/hang";
import { Fab } from "../../../components/Fab";
import { SetupStack } from "../../../components/SetupStack";
import { Toast } from "../../../components/Toast";
import { ImportResultToast } from "../../import/ImportResultToast";
import { useApi } from "../../../lib/api";
import { openBlock } from "../blocks/openBlock";
import { Button } from "../components/Button";
import { Label } from "../components/Label";
import { BulkMoveSheet } from "../plan-days/BulkMoveSheet";
import { usePlanActions } from "../plan/usePlanActions";
import { useHangData } from "../data/HangDataContext";
import { openMembershipPage, useLocks } from "../locks";
import { AddWorkoutsSheet, type Scheduled } from "../planning/AddWorkoutsSheet";
import { BlockRow } from "../train/BlockRow";
import { DaySection } from "./DaySection";
import { openLogged } from "./openLogged";
import { usePlanSetupCards } from "./setup/usePlanSetupCards";
import { WeekStrip } from "./WeekStrip";

const weekOffset = (today: CalendarDate, date: CalendarDate): number =>
  daysBetween(weekStart(today), weekStart(date)) / 7;

/** Room left between the stuck strip and the day scrolled up under it. */
const UNDER_STRIP = 12;

/** Clear of the Schedule button. */
const BOTTOM = 96;

/**
 * The training-mode home: this week's training, logged and planned, day by day, opening on
 * Today with the week strip stuck above it.
 */
export function TodayScreen(): React.ReactElement {
  const navigation = useNavigation();
  const asked = useLocalSearchParams<{ date?: string; at?: string; imported?: string }>();
  const { today } = useHangData();
  const { log } = useTrainingLog(useApi());
  const setupCards = usePlanSetupCards();
  const [offset, setOffset] = React.useState(0);
  const [selected, setSelected] = React.useState<CalendarDate>(today);
  const [adding, setAdding] = React.useState(false);
  const [scheduled, setScheduled] = React.useState<Scheduled | null>(null);
  const bulk = useBulkSelect();
  const actions = usePlanActions();
  const [moving, setMoving] = React.useState(false);
  const [moved, setMoved] = React.useState<{ message: string; undo: () => void } | null>(null);
  const scroll = React.useRef<ScrollView>(null);
  const tops = React.useRef(new Map<CalendarDate, number>());
  const [strip, setStrip] = React.useState(0);
  const [stripTop, setStripTop] = React.useState(0);
  const [stuck, setStuck] = React.useState(false);
  const [viewport, setViewport] = React.useState(0);
  // The day to hold under the strip as the list lays out, until a drag takes over.
  const target = React.useRef<CalendarDate | null>(today);

  const scrollTo = (date: CalendarDate, animated: boolean): void => {
    const y = tops.current.get(date);
    if (y !== undefined)
      scroll.current?.scrollTo({ y: Math.max(0, y - strip - UNDER_STRIP), animated });
  };
  const show = (date: CalendarDate): void => {
    setOffset(weekOffset(today, date));
    setSelected(date);
    target.current = date;
    scrollTo(date, true);
  };

  const request = asked.date !== undefined && isCalendarDate(asked.date) ? asked.date : null;
  const [seen, setSeen] = React.useState<string | null>(null);
  const requestKey = request === null ? null : `${request}:${asked.at ?? ""}`;
  if (requestKey !== seen) {
    setSeen(requestKey);
    if (request !== null) {
      setOffset(weekOffset(today, request));
      setSelected(request);
    }
  }

  const showRef = React.useRef(show);
  React.useEffect(() => {
    showRef.current = show;
  });
  React.useEffect(
    () => navigation.addListener("tabPress" as never, () => showRef.current(today)),
    [navigation, today]
  );
  React.useEffect(() => {
    if (request !== null) showRef.current(request);
  }, [request, requestKey]);

  const setupShown = setupCards.length > 0 && request === null;
  React.useEffect(() => {
    if (!setupShown) return;
    target.current = null;
    scroll.current?.scrollTo({ y: 0, animated: false });
  }, [setupShown]);

  const monday = addDays(weekStart(today), offset * 7);
  const days = trainingWeek(log, monday, today);
  const running = blockGroups(log.plan.blocks, today).current;
  const blockLocked = useLocks().block;

  const changeWeek = (next: number): void => {
    setOffset(next);
    setSelected(addDays(addDays(weekStart(today), next * 7), weekday(selected)));
    target.current = null;
  };
  const weekStrip = (
    <WeekStrip
      offset={offset}
      days={days}
      selected={selected}
      onSelect={(date) => {
        setSelected(date);
        target.current = date;
        scrollTo(date, true);
      }}
      onOffset={changeWeek}
    />
  );
  const pressableCopyOverStuckStrip = stuck && (
    <View
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        paddingHorizontal: 18,
        backgroundColor: colors.white,
      }}
    >
      {weekStrip}
    </View>
  );
  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        ref={scroll}
        stickyHeaderIndices={[2]}
        scrollEventThrottle={16}
        onScroll={(e) => setStuck(e.nativeEvent.contentOffset.y > stripTop)}
        onLayout={(e) => setViewport(e.nativeEvent.layout.height)}
        onContentSizeChange={() => {
          if (target.current !== null) scrollTo(target.current, false);
        }}
        onScrollBeginDrag={() => {
          target.current = null;
        }}
        contentContainerStyle={{
          gap: 16,
          paddingHorizontal: 18,
          paddingTop: 4,
          paddingBottom: BOTTOM,
        }}
      >
        <View style={{ marginHorizontal: -18 }}>
          <SetupStack cards={setupCards} total={4} />
        </View>
        <Label color={colors.gunmetal}>{longDate(today)}</Label>
        <View
          onLayout={(e) => {
            setStrip(e.nativeEvent.layout.height);
            setStripTop(e.nativeEvent.layout.y);
          }}
          pointerEvents={stuck ? "none" : "auto"}
          accessibilityElementsHidden={stuck}
          importantForAccessibility={stuck ? "no-hide-descendants" : "auto"}
          style={{ backgroundColor: colors.white }}
        >
          {weekStrip}
        </View>
        {running.length > 0 && (
          <View>
            <Label color={colors.textSecondary}>
              {t("plan.blocksInProgress", { count: running.length })}
            </Label>
            {running.map((b) => (
              <BlockRow
                back={t("plan.tab")}
                key={b.id}
                id={b.id}
                name={b.name}
                meta={t("plan.workoutCount", { count: blockMembers(log.plan, b).length })}
                {...(blockLocked && {
                  locked: true,
                  onPress: () => openMembershipPage("block"),
                })}
              />
            ))}
          </View>
        )}
        {days.map((d, i) => (
          <View
            key={d.date}
            // Room under Sunday, so any day of the week can scroll up under the strip.
            style={
              i === days.length - 1
                ? { minHeight: viewport - strip - UNDER_STRIP - BOTTOM }
                : undefined
            }
            onLayout={(e) => {
              tops.current.set(d.date, e.nativeEvent.layout.y);
              if (target.current === d.date) scrollTo(d.date, false);
            }}
          >
            <DaySection day={d} onOpen={openLogged} quiet />
          </View>
        ))}
      </ScrollView>
      {pressableCopyOverStuckStrip}
      {bulk.active ? (
        <View
          style={{
            paddingHorizontal: 18,
            paddingTop: 12,
            paddingBottom: 16,
            borderTopWidth: 1,
            borderTopColor: colors.lineOnLight,
            backgroundColor: colors.white,
          }}
        >
          <Button
            label={t("plan.rescheduleN", { n: bulk.picked.length })}
            disabled={bulk.picked.length === 0}
            onPress={() => setMoving(true)}
            variant="primary"
            height={54}
          />
        </View>
      ) : (
        scheduled === null &&
        moved === null &&
        asked.imported === undefined && (
          <Fab label={t("plan.schedule")} onPress={() => setAdding(true)} />
        )
      )}
      {moving && (
        <BulkMoveSheet
          picked={bulk.picked}
          onClose={() => setMoving(false)}
          onMove={(runs, to) => {
            const undo = applyBulkMove(actions, runs, to);
            bulk.cancel();
            setMoved({
              message: t("plan.rescheduledTo", { count: runs.length, day: shortDate(to) }),
              undo,
            });
            show(to);
          }}
        />
      )}
      {moved !== null && (
        <Toast
          message={moved.message}
          action={{ label: t("common.undo"), onPress: moved.undo }}
          onHide={() => setMoved(null)}
        />
      )}
      <AddWorkoutsSheet
        flow={{ date: selected, blockId: null }}
        visible={adding}
        onClose={() => setAdding(false)}
        onScheduled={(made) => {
          setScheduled(made);
          show(made.start);
        }}
      />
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
      {scheduled === null && moved === null && <ImportResultToast />}
    </View>
  );
}
