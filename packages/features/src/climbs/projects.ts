import { routeIndexOf, vFromFont, type Grade } from "@sendtally/core";
import { displayGrade, type GradeScales } from "../sessions/grades";
import type { ClimbNote, ClimbSummary, SessionWithClimbs } from "@sendtally/api-client";
import { formatDate, t } from "../i18n";
import { utcDate } from "../log-session/transforms";
import { disciplineLabel } from "../log-session/types";
import { isUnscored, sessionDay } from "../sessions/meta";
import { sessionTitle } from "../sessions/title";
import { durationLabel, sessionMinutes } from "../sessions/duration";
import {
  climbKey,
  projectMetaLabel,
  projectStatus,
  projectsOf,
  type ProjectStatus,
} from "./transforms";

const WEEK_MS = 7 * 24 * 3_600_000;

export type ProjectStat = { label: string; value: string };

export type ProjectBar = {
  height: number;
  valueLabel: string;
  axisLabel: string;
  peak: boolean;
  sent: boolean;
};

export type ProjectSessionVM = {
  fingerprint: string;
  /** The session's UTC day, `YYYY-MM-DD`. */
  day: string;
  weekday: string;
  dateLabel: string;
  title: string;
  metaLabel: string;
  attempts: number;
  sent: boolean;
  note: string | null;
};

/** A note on a session of the climb, or one written on its page with no session. */
export type ProjectNoteVM = {
  id: string;
  source: "session" | "page";
  day: string;
  dateLabel: string;
  note: string;
};

export type ProjectDetailVM = {
  slug: string;
  name: string;
  gradeLabel: string | null;
  disciplineLabel: string;
  status: ProjectStatus;
  storyLabel: string | null;
  sessionsMetaLabel: string;
  rangeLabel: string;
  stats: ProjectStat[];
  bars: ProjectBar[];
  sessions: ProjectSessionVM[];
  notes: ProjectNoteVM[];
};

export type ProjectHighlight = { name: string; slug: string; value: string };

export type ProjectsOverviewVM = {
  open: number;
  sent: number;
  attemptsInvested: number;
  avgAttemptsToSend: number | null;
  longestRunning: ProjectHighlight | null;
  mostSessions: ProjectHighlight | null;
  hardestSentLabel: string | null;
};

export function gradeRank(grade: Grade): number {
  switch (grade.scale) {
    case "v":
      return grade.value;
    case "font":
      return vFromFont(grade.value) ?? -1;
    default:
      return routeIndexOf(grade) ?? -1;
  }
}

// Months come from the shared table rather than the platform's locale data, so
// a label reads the same in the Worker, the browser and the app.
export function dateLabel(iso: string): string {
  return formatDate(new Date(iso), { month: "short", day: "numeric", timeZone: "UTC" });
}

export function weeksBetween(fromIso: string, toIso: string): number {
  const weeks = Math.round((Date.parse(toIso) - Date.parse(fromIso)) / WEEK_MS);
  return Math.max(weeks, 0);
}

function spanLabel(weeks: number): string {
  if (weeks < 1) return t("climbs.thisWeek");
  return t("common.weekCount", { count: weeks });
}

// Every session the climb appears in, oldest first: the attempts that went into
// it, and the note the user wrote about this climb that night.
export function projectSessions(
  climb: ClimbSummary,
  sessions: SessionWithClimbs[]
): ProjectSessionVM[] {
  const key = climbKey(climb.name);
  const oldestFirst = [...sessions].sort((a, b) => Date.parse(a.start_at) - Date.parse(b.start_at));
  const out: ProjectSessionVM[] = [];
  for (const session of oldestFirst) {
    const rows = session.climbs.filter((c) => climbKey(c.name) === key);
    if (rows.length === 0) continue;
    const day = sessionDay(session);
    out.push({
      fingerprint: session.fingerprint,
      day: utcDate(session.start_at),
      weekday: day.weekday,
      dateLabel: dateLabel(session.start_at),
      title: sessionTitle(session),
      metaLabel: [
        ...(isUnscored(session) ? [] : [`${t("common.effort")} ${session.rpe}`]),
        ...(sessionMinutes(session) > 0 ? [durationLabel(sessionMinutes(session))] : []),
      ].join(" · "),
      attempts: rows.reduce((n, c) => n + c.tries, 0),
      sent: rows.some((c) => c.kind === "send"),
      note: rows.find((c) => c.note !== null)?.note ?? null,
    });
  }
  return out;
}

export function projectBars(climb: ClimbSummary, sessions: SessionWithClimbs[]): ProjectBar[] {
  return bars(projectSessions(climb, sessions));
}

// With one session everything is the peak, so the highlight only earns its
// place once there is a shape to point at.
function bars(rows: ProjectSessionVM[]): ProjectBar[] {
  const most = Math.max(0, ...rows.map((r) => r.attempts));
  return rows.map((r) => ({
    height: most === 0 ? 0 : r.attempts / most,
    valueLabel: String(r.attempts),
    axisLabel: r.dateLabel,
    peak: rows.length > 1 && most > 0 && r.attempts === most && !r.sent,
    sent: r.sent,
  }));
}

export function projectDetailVM(
  climb: ClimbSummary,
  sessions: SessionWithClimbs[],
  scales: GradeScales,
  now: Date = new Date()
): ProjectDetailVM {
  const ordered = projectSessions(climb, sessions);
  const status = projectStatus(climb);
  const endIso = status === "sent" ? climb.last_at : now.toISOString();
  const weeks = weeksBetween(climb.first_at, endIso);
  const stats: ProjectStat[] = [
    { label: t("climbs.attempts"), value: String(climb.attempts) },
    { label: t("common.sessions"), value: String(climb.sessions) },
    {
      label: t(status === "sent" ? "climbs.took" : "climbs.running"),
      value: climb.sessions === 0 ? "-" : spanLabel(weeks),
    },
    {
      label: t(status === "sent" ? "common.sent" : "climbs.lastTried"),
      value: climb.sessions === 0 ? "-" : dateLabel(climb.last_at),
    },
  ];
  const first = ordered[0];
  const last = ordered[ordered.length - 1];
  const newestFirst = [...ordered].reverse();
  return {
    slug: climb.slug,
    name: climb.name,
    gradeLabel: climb.grade === null ? null : displayGrade(climb.grade, scales),
    disciplineLabel: disciplineLabel(climb.discipline),
    status,
    storyLabel:
      status === "sent"
        ? t("climbs.story", {
            attempts: t("logSession.attemptCount", { count: climb.attempts }),
            sessions: t("sessions.sessionCount", { count: climb.sessions }),
          })
        : null,
    sessionsMetaLabel: projectMetaLabel(climb),
    rangeLabel:
      first === undefined
        ? t("common.nothingLoggedYet")
        : first === last
          ? first.dateLabel
          : `${first.dateLabel} → ${last?.dateLabel}`,
    stats,
    bars: bars(ordered),
    sessions: newestFirst,
    notes: climbNotes(climb, newestFirst),
  };
}

/** Every note on a climb, newest day first: those written on its sessions and those on its page. */
export function climbNotes(
  climb: Pick<ClimbSummary, "notes">,
  sessions: readonly { fingerprint: string; day: string; dateLabel: string; note: string | null }[]
): ProjectNoteVM[] {
  return [
    ...sessions.flatMap(({ fingerprint, day, dateLabel, note }): ProjectNoteVM[] =>
      note === null ? [] : [{ id: fingerprint, source: "session", day, dateLabel, note }]
    ),
    ...climb.notes.map(({ id, day, note }): ProjectNoteVM => ({
      id,
      source: "page",
      day,
      dateLabel: dateLabel(day),
      note,
    })),
  ].sort((a, b) => b.day.localeCompare(a.day));
}

export function projectsOverview(
  climbs: ClimbSummary[],
  scales: GradeScales,
  now: Date = new Date()
): ProjectsOverviewVM {
  const projects = projectsOf(climbs);
  const open = projects.filter((p) => projectStatus(p) === "open");
  const sent = projects.filter((p) => projectStatus(p) === "sent");
  const attemptsInvested = open.reduce((n, p) => n + p.attempts, 0);
  const sentAttempts = sent.reduce((n, p) => n + p.attempts, 0);

  const running = open
    .filter((p) => p.sessions > 0)
    .map((p) => ({ p, weeks: weeksBetween(p.first_at, now.toISOString()) }))
    .sort((a, b) => b.weeks - a.weeks)[0];
  const busiest = [...projects].sort((a, b) => b.sessions - a.sessions)[0];

  // Grades only compare inside a discipline, so the hardest send is read from
  // whichever discipline the user sends most projects in.
  const graded = sent.flatMap((p) => (p.grade === null ? [] : [{ p, grade: p.grade }]));
  const discipline = graded[0]?.p.discipline ?? "boulder";
  const hardest = graded
    .filter((g) => g.p.discipline === discipline)
    .sort((a, b) => gradeRank(b.grade) - gradeRank(a.grade))[0];

  return {
    open: open.length,
    sent: sent.length,
    attemptsInvested,
    avgAttemptsToSend: sent.length === 0 ? null : Math.round(sentAttempts / sent.length),
    longestRunning:
      running === undefined
        ? null
        : { name: running.p.name, slug: running.p.slug, value: spanLabel(running.weeks) },
    mostSessions:
      busiest === undefined || busiest.sessions === 0
        ? null
        : { name: busiest.name, slug: busiest.slug, value: String(busiest.sessions) },
    hardestSentLabel: hardest === undefined ? null : displayGrade(hardest.grade, scales),
  };
}

/** The climbs with one page note written in, in place of any with its id, newest day first. */
export function withClimbNote(
  climbs: readonly ClimbSummary[],
  climbId: string,
  note: ClimbNote
): ClimbSummary[] {
  return climbs.map((c) =>
    c.id !== climbId
      ? c
      : {
          ...c,
          notes: [...c.notes.filter((n) => n.id !== note.id), note].sort((a, b) =>
            b.day.localeCompare(a.day)
          ),
        }
  );
}

export function withoutClimbNote(
  climbs: readonly ClimbSummary[],
  climbId: string,
  noteId: string
): ClimbSummary[] {
  return climbs.map((c) =>
    c.id !== climbId ? c : { ...c, notes: c.notes.filter((n) => n.id !== noteId) }
  );
}

/** Open projects climbed at a gym before, most recently tried first. */
export function projectsAtGym(
  climbs: readonly ClimbSummary[],
  sessions: readonly SessionWithClimbs[],
  gymId: string | undefined
): ClimbSummary[] {
  if (gymId === undefined) return [];
  const here = new Set(
    sessions
      .filter((s) => s.gym_id === gymId)
      .flatMap((s) => s.climbs.map((c) => climbKey(c.name)))
      .filter((key) => key !== "")
  );
  return projectsOf([...climbs]).filter(
    (c) => projectStatus(c) === "open" && here.has(climbKey(c.name))
  );
}

export type ProjectSentVM = { attemptsLabel: string; bars: ProjectBar[] };

/**
 * A project sent in the live session: its attempts over every session with today's added, and
 * the chain ending at today's send. The live session's own saved copy, when there is one, is
 * left out of the past so today counts once.
 */
export function projectSentVM(
  climb: ClimbSummary,
  sessions: readonly SessionWithClimbs[],
  todayTries: number,
  liveFingerprint: string | undefined
): ProjectSentVM {
  const past = projectSessions(
    climb,
    sessions.filter((s) => s.fingerprint !== liveFingerprint)
  );
  const rows: ProjectSessionVM[] = [
    ...past,
    {
      fingerprint: "",
      day: "",
      weekday: "",
      dateLabel: t("tally.sentToday"),
      title: "",
      metaLabel: "",
      attempts: todayTries,
      sent: true,
      note: null,
    },
  ];
  const attempts = rows.reduce((n, r) => n + r.attempts, 0);
  return {
    attemptsLabel: t("tally.attemptsOverSessions", {
      attempts: t("tally.tryCount", { count: attempts }),
      sessions: t("sessions.sessionCount", { count: rows.length }),
    }),
    bars: bars(rows),
  };
}
