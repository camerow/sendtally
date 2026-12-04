import React from "react";
import { Link, useSearchParams } from "react-router";
import {
  addDays,
  daysBetween,
  isCalendarDate,
  monthStart,
  weekStart,
  weekday,
  type CalendarDate,
} from "@sendtally/core/hang";
import { Button, Logo } from "@sendtally/design";
import { longDate, shortDate } from "@sendtally/features/hang";
import { t } from "@sendtally/features/i18n";
import {
  applyBulkMove,
  blockGroups,
  blockMembers,
  trainingWeek,
  useBulkSelect,
  useTrainingLog,
} from "@sendtally/features/training";
import { AccountButton } from "../../components/AccountButton";
import { PageAction } from "../../components/PageAction";
import { SetupStack } from "../../components/SetupStack";
import { useAppApi } from "../../lib/useAppApi";
import { BlockRow } from "../blocks/BlockRow";
import { useScheduledToast } from "../blocks/useScheduledToast";
import { useHangData } from "../data/HangDataContext";
import { membershipPagePath, useLocks } from "../locks";
import { Icon } from "../../components/Icon";
import { CalendarMonth } from "../plan-calendar/CalendarMonth";
import { CALENDAR_PATH } from "../plan-calendar/paths";
import { useToast } from "../../components/Toast";
import { usePlanActions } from "../data/usePlanActions";
import { AddWorkoutsSheet } from "./AddWorkoutsSheet";
import { BulkMoveSheet } from "./BulkMoveSheet";
import { DaySection } from "./DaySection";
import { usePlanSetupCards } from "./usePlanSetupCards";
import { WeekStrip } from "./WeekStrip";
import { useImportResultToast } from "../../import/useImportResultToast";

const weekOffset = (today: CalendarDate, date: CalendarDate): number =>
  daysBetween(weekStart(today), weekStart(date)) / 7;

/** Room left between the stuck strip and the day scrolled up under it. */
const UNDER_STRIP = 12;

/**
 * The training home: a week of training, logged and planned, day by day, opening on Today
 * (or the day asked for) with the week strip stuck above it.
 */
export function PlanPage(): React.ReactElement {
  const { today } = useHangData();
  const api = useAppApi();
  const { log } = useTrainingLog(api);
  const setupCards = usePlanSetupCards(api);
  const [params] = useSearchParams();
  const asked = params.get("date");
  const start = asked !== null && isCalendarDate(asked) ? asked : today;
  const [offset, setOffset] = React.useState(() => weekOffset(today, start));
  const [selected, setSelected] = React.useState<CalendarDate>(start);
  const [adding, setAdding] = React.useState(false);
  const scheduled = useScheduledToast();
  const bulk = useBulkSelect();
  const actions = usePlanActions();
  const toast = useToast();
  const [moving, setMoving] = React.useState(false);
  useImportResultToast();
  const strip = React.useRef<HTMLDivElement>(null);
  const days = React.useRef(new Map<CalendarDate, HTMLElement>());
  const target = React.useRef<CalendarDate | null>(start);

  const scrollTo = React.useCallback((date: CalendarDate, smooth: boolean): void => {
    const el = days.current.get(date);
    const stuck = strip.current?.getBoundingClientRect().height ?? 0;
    if (el === undefined) return;
    const top = el.getBoundingClientRect().top + window.scrollY - stuck - UNDER_STRIP;
    window.scrollTo({ top: Math.max(0, top), behavior: smooth ? "smooth" : "auto" });
  }, []);

  const monday = addDays(weekStart(today), offset * 7);
  const week = trainingWeek(log, monday, today);
  const running = blockGroups(log.plan.blocks, today).current;
  const blockLocked = useLocks().block;

  // The day to hold under the strip while the list fills in, until the user scrolls.
  const page = React.useRef<HTMLDivElement>(null);
  React.useLayoutEffect(() => {
    const el = page.current;
    if (el === null) return;
    const hold = (): void => {
      // Room under Sunday, so any day of the week can scroll up under the strip.
      const stuck = strip.current?.getBoundingClientRect().height ?? 0;
      el.style.setProperty("--plan-under-strip", `${stuck + UNDER_STRIP}px`);
      if (target.current !== null) scrollTo(target.current, false);
    };
    const release = (): void => {
      target.current = null;
    };
    hold();
    const observer = new ResizeObserver(hold);
    observer.observe(el);
    const events = ["wheel", "touchmove", "keydown"] as const;
    events.forEach((e) => window.addEventListener(e, release, { passive: true }));
    return () => {
      observer.disconnect();
      events.forEach((e) => window.removeEventListener(e, release));
    };
  }, [offset, scrollTo]);

  const setupShown = setupCards.length > 0 && asked === null;
  React.useEffect(() => {
    if (!setupShown) return;
    target.current = null;
    window.scrollTo({ top: 0 });
  }, [setupShown]);

  const [month, setMonth] = React.useState(() => monthStart(start));
  const show = (date: CalendarDate): void => {
    const next = weekOffset(today, date);
    setSelected(date);
    if (next === offset) {
      target.current = null;
      scrollTo(date, true);
    } else {
      setOffset(next);
      target.current = date;
    }
  };

  const select = (date: CalendarDate): void => {
    setSelected(date);
    target.current = null;
    scrollTo(date, true);
  };
  const changeWeek = (next: number): void => {
    setOffset(next);
    const day = addDays(addDays(weekStart(today), next * 7), weekday(selected));
    setSelected(day);
    target.current = day;
  };

  return (
    <div className="plan-layout">
      <div className="plan" ref={page}>
        <div className="sessions-head">
          <span className="sessions-head-mark">
            <Logo variant="mark" size={22} />
          </span>
          <h1 className="sessions-title">
            {bulk.active ? t("plan.rescheduleWhich") : t("plan.tab")}
          </h1>
          <div style={{ flex: 1 }} />
          {bulk.active ? (
            <Button variant="ghostOnLight" size="sm" onClick={bulk.cancel}>
              {t("common.cancel")}
            </Button>
          ) : (
            <>
              <PageAction label={t("plan.schedule")} onPress={() => setAdding(true)} />
              <Link
                to={CALENDAR_PATH}
                className="plan-calendar-link"
                aria-label={t("calendar.open")}
              >
                <Icon name="today" size={22} />
              </Link>
              <AccountButton />
            </>
          )}
        </div>
        <SetupStack cards={setupCards} total={4} />
        <span className="plan-label">{longDate(today)}</span>
        <div className="plan-strip" ref={strip}>
          <WeekStrip
            offset={offset}
            days={week}
            selected={selected}
            onSelect={select}
            onOffset={changeWeek}
          />
        </div>
        {running.length > 0 && (
          <div className="plan-blocks">
            <span className="plan-label plan-label--muted">
              {t("plan.blocksInProgress", { count: running.length })}
            </span>
            {running.map((b) => (
              <BlockRow
                key={b.id}
                id={b.id}
                name={b.name}
                meta={t("plan.workoutCount", { count: blockMembers(log.plan, b).length })}
                {...(blockLocked && { locked: true, to: membershipPagePath("block") })}
              />
            ))}
          </div>
        )}
        {week.map((d, i) => (
          <div
            key={d.date}
            ref={(el) => {
              if (el === null) days.current.delete(d.date);
              else days.current.set(d.date, el);
            }}
            className={
              i === week.length - 1 ? "plan-day-slot plan-day-slot--last" : "plan-day-slot"
            }
          >
            <DaySection day={d} />
          </div>
        ))}
        {bulk.active && (
          <div className="plan-bulk-bar">
            <Button
              variant="azure"
              disabled={bulk.picked.length === 0}
              onClick={() => setMoving(true)}
            >
              {t("plan.rescheduleN", { n: bulk.picked.length })}
            </Button>
          </div>
        )}
        {moving && (
          <BulkMoveSheet
            picked={bulk.picked}
            onClose={() => setMoving(false)}
            onMove={(runs, to) => {
              const undo = applyBulkMove(actions, runs, to);
              bulk.cancel();
              toast.show({
                message: t("plan.rescheduledTo", { count: runs.length, day: shortDate(to) }),
                action: { label: t("common.undo"), onPress: undo },
              });
              show(to);
            }}
          />
        )}
        {adding && (
          <AddWorkoutsSheet
            flow={{ date: selected, blockId: null }}
            onClose={(added) => {
              setAdding(false);
              if (added.length > 0) select(selected);
            }}
            onScheduled={(made) => {
              scheduled(made);
              show(made.start);
            }}
          />
        )}
      </div>
      <aside className="plan-aside" aria-label={t("calendar.open")}>
        <CalendarMonth month={month} onMonth={setMonth} selected={selected} onPick={show} />
      </aside>
    </div>
  );
}
