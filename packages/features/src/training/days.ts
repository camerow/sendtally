import type { Activity, HangSessionRecord, Plan, SessionRow } from "@sendtally/api-client";
import { addDays, type CalendarDate, type Focus, type WorkoutKind } from "@sendtally/core/hang";
import { utcDate } from "../log-session/transforms";
import { isUnscored } from "../sessions/meta";
import {
  claimedPlan,
  occurrencesOn,
  type LoggedSession,
  type Occurrence,
  type WorkoutLookup,
} from "./plan";

/** Something logged on a training day. */
export type LoggedItem =
  | { kind: "climb"; session: SessionRow }
  | { kind: "hang"; session: HangSessionRecord }
  | { kind: "activity"; activity: Activity };

export type TrainingDay = {
  date: CalendarDate;
  isToday: boolean;
  isPast: boolean;
  logged: LoggedItem[];
  /** Every membership landing on the day: done, missed or still planned. */
  plans: Occurrence[];
};

export type TrainingLog = {
  climbs: readonly SessionRow[];
  hangs: readonly HangSessionRecord[];
  activities: readonly Activity[];
  plan: Plan;
  workout: WorkoutLookup;
};

/** A climbing session's calendar day: its wall-clock start is stored as UTC. */
export const climbDate = (session: Pick<SessionRow, "start_at">): CalendarDate =>
  utcDate(session.start_at);

/** Everything logged, as the plan reads it. */
export function loggedSessions(log: Omit<TrainingLog, "plan" | "workout">): LoggedSession[] {
  return [
    ...log.climbs.map((s) => ({
      kind: "climbing" as const,
      date: climbDate(s),
      membershipId: s.membership_id,
      workoutId: null,
    })),
    ...log.hangs.map((s) => ({
      kind: "hangboard" as const,
      date: s.date,
      membershipId: s.membershipId,
      workoutId: s.workoutId,
    })),
    ...log.activities.map((a) => ({
      kind: a.kind,
      date: a.date,
      membershipId: a.membershipId,
      workoutId: a.workoutId,
    })),
  ];
}

// ponytail: one remembered log, enough while screens read one log at a time; key on more if
// two logs ever alternate.
let lastRead: { log: TrainingLog; logged: LoggedSession[]; plan: Plan } | null = null;

/** What a log's days read: what was logged, and the plan with the moves those logs claim. */
function readOf(log: TrainingLog): { logged: LoggedSession[]; plan: Plan } {
  if (lastRead?.log !== log) {
    const logged = loggedSessions(log);
    lastRead = { log, logged, plan: claimedPlan(log.plan, log.workout, logged) };
  }
  return lastRead;
}

export function trainingDay(
  log: TrainingLog,
  date: CalendarDate,
  today: CalendarDate
): TrainingDay {
  return {
    date,
    isToday: date === today,
    isPast: date < today,
    logged: [
      ...log.climbs
        .filter((s) => climbDate(s) === date)
        .map((session): LoggedItem => ({ kind: "climb", session })),
      ...log.hangs
        .filter((s) => s.date === date)
        .map((session): LoggedItem => ({ kind: "hang", session })),
      ...log.activities
        .filter((a) => a.date === date)
        .map((activity): LoggedItem => ({ kind: "activity", activity })),
    ],
    plans: occurrencesOn(readOf(log).plan, log.workout, readOf(log).logged, date, today),
  };
}

/** The seven days from `monday`. */
export function trainingWeek(
  log: TrainingLog,
  monday: CalendarDate,
  today: CalendarDate
): TrainingDay[] {
  return Array.from({ length: 7 }, (_, i) => trainingDay(log, addDays(monday, i), today));
}

export function itemEffort(item: LoggedItem): number | null {
  if (item.kind === "activity") return item.activity.rpe;
  if (item.kind === "hang") return item.session.rpe;
  return isUnscored(item.session) ? null : item.session.rpe;
}

/** The kind of training a logged item is. */
export const loggedKind = (item: LoggedItem): WorkoutKind =>
  item.kind === "activity" ? item.activity.kind : item.kind === "hang" ? "hangboard" : "climbing";

/** The focus a logged item recorded; none from app builds before focus. */
export const loggedFocus = (item: LoggedItem): Focus | null =>
  (item.kind === "activity" ? item.activity.focus : item.session.focus) ?? null;

export type DayMarkSpec = { kind: WorkoutKind; filled: boolean };

/**
 * One mark per thing on the day: filled for what was logged, outlined while open. A plan
 * done adds none, since the session that did it is already logged.
 */
/** What was logged, as a key: an activity's id, a climbing session's fingerprint, a hangboard session's id. */
export const loggedKey = (item: LoggedItem): string => {
  if (item.kind === "activity") return item.activity.id;
  return item.kind === "climb" ? item.session.fingerprint : item.session.id;
};

/** One mark per kind, filled if any of that kind happened, as the week strip draws a day. */
export const oncePerKind = (marks: readonly DayMarkSpec[]): DayMarkSpec[] =>
  [...new Set(marks.map((m) => m.kind))].map((kind) => ({
    kind,
    filled: marks.some((m) => m.kind === kind && m.filled),
  }));

export function dayMarks(day: TrainingDay): DayMarkSpec[] {
  return [
    ...day.logged.map((i) => ({ kind: loggedKind(i), filled: true })),
    ...day.plans
      .filter((p) => p.status === "planned" || p.status === "missed")
      .flatMap((p) => (p.workout === undefined ? [] : [{ kind: p.workout.kind, filled: false }])),
  ];
}

/**
 * What the week strip draws for a day: done with its highest RPE (null when nothing was rated),
 * missed, planned, or a rest day. Today stays planned until every workout on it is done.
 */
export type DayDisc =
  | { kind: "done"; rpe: number | null }
  | { kind: "missed" }
  | { kind: "planned" }
  | { kind: "rest" };

export function dayDisc(day: TrainingDay): DayDisc {
  if (day.isToday && day.plans.some((p) => p.status === "planned")) return { kind: "planned" };
  if (day.logged.length > 0) {
    const rated = day.logged.map(itemEffort).filter((r): r is number => r !== null);
    return { kind: "done", rpe: rated.length === 0 ? null : Math.max(...rated) };
  }
  if (day.plans.some((p) => p.status === "missed")) return { kind: "missed" };
  if (day.plans.some((p) => p.status === "planned")) return { kind: "planned" };
  return { kind: "rest" };
}

/** The plan a logged item was logged against, if any. */
export const membershipOf = (item: LoggedItem): string | null =>
  item.kind === "climb"
    ? item.session.membership_id
    : item.kind === "hang"
      ? item.session.membershipId
      : item.activity.membershipId;

/** A day's list in plan order: each done plan as the session that did it, then what no plan claims. */
export type DayEntry =
  | { kind: "plan"; occurrence: Occurrence }
  | { kind: "done"; occurrence: Occurrence; item: LoggedItem }
  | { kind: "logged"; item: LoggedItem };

const startOf = (item: LoggedItem): string =>
  item.kind === "climb"
    ? item.session.start_at.slice(11, 16)
    : item.kind === "activity"
      ? (item.activity.startTime ?? "~")
      : "~";

/**
 * Sessions logged against a plan pair with it first, then sessions logged on their own go to
 * the plans of their kind in plan order, one each. A plan done with none left over shows the
 * session that did it again rather than nothing.
 */
export function dayEntries(day: TrainingDay): DayEntry[] {
  const done = day.plans.filter((o) => o.status === "done");
  const by = new Map<Occurrence, LoggedItem>();
  for (const o of done) {
    const item = day.logged.find((i) => membershipOf(i) === o.membership.id);
    if (item !== undefined) by.set(o, item);
  }
  const claimed = new Set(by.values());
  for (const o of done.filter((d) => !by.has(d))) {
    const own = day.logged.filter(
      (i) => membershipOf(i) === null && loggedKind(i) === o.workout?.kind
    );
    const item = own.find((i) => !claimed.has(i)) ?? own[0];
    if (item === undefined) continue;
    by.set(o, item);
    claimed.add(item);
  }
  return [
    ...day.plans.flatMap((o): DayEntry[] => {
      if (o.status === "moved") return [];
      if (o.status !== "done") return [{ kind: "plan", occurrence: o }];
      const item = by.get(o);
      return item === undefined ? [] : [{ kind: "done", occurrence: o, item }];
    }),
    ...day.logged
      .filter((i) => !claimed.has(i))
      .sort((a, b) => startOf(a).localeCompare(startOf(b)))
      .map((item): DayEntry => ({ kind: "logged", item })),
  ];
}
