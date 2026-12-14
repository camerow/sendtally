import type { ClimbSummary, JournalEntry, SessionRow } from "@sendtally/api-client";
import { formatDate, t } from "../i18n";
import { summaryGradeLabel } from "./transforms";
import { isUnscored } from "../sessions/meta";
import { sessionTitle } from "../sessions/title";
import type { GradeScales } from "../sessions/grades";
import { foldText } from "./log";

/** Text in runs, the runs that match the search marked to draw bold. */
export type MatchRun = { text: string; match: boolean };

export type ClimbHitVM = {
  id: string;
  gradeLabel: string;
  sent: boolean;
  project: boolean;
  name: MatchRun[];
  line: string;
};

export type SessionHitVM = {
  fingerprint: string;
  name: MatchRun[];
  line: string;
  /** The note that matched, cut down around the match. */
  note: MatchRun[] | null;
};

export type LogbookSearchVM = { climbs: ClimbHitVM[]; sessions: SessionHitVM[] };

const SNIPPET = 48;

/** The text split at every place the folded query matches it. */
export function matchRuns(text: string, query: string): MatchRun[] {
  const q = foldText(query.trim());
  if (q === "") return [{ text, match: false }];
  const folded = foldText(text);
  const runs: MatchRun[] = [];
  let at = 0;
  for (let i = folded.indexOf(q); i >= 0; i = folded.indexOf(q, at)) {
    if (i > at) runs.push({ text: text.slice(at, i), match: false });
    runs.push({ text: text.slice(i, i + q.length), match: true });
    at = i + q.length;
  }
  if (at < text.length) runs.push({ text: text.slice(at), match: false });
  return runs;
}

function snippet(text: string, query: string): MatchRun[] {
  const flat = text.replace(/\s+/g, " ").trim();
  const i = foldText(flat).indexOf(foldText(query.trim()));
  const from = Math.max(0, i - Math.floor(SNIPPET / 2));
  const cut = flat.slice(from, from + SNIPPET);
  const clipped = `${from > 0 ? "…" : ""}${cut}${from + SNIPPET < flat.length ? "…" : ""}`;
  return matchRuns(clipped, query);
}

function hits(text: string, q: string): boolean {
  return foldText(text).includes(q);
}

function dayLabel(iso: string): string {
  return formatDate(new Date(iso), {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

function climbLine(climb: ClimbSummary): string {
  const outcome =
    climb.sent_at !== null
      ? t("sessions.outcomeSent", {
          date: formatDate(new Date(climb.sent_at), {
            month: "short",
            day: "numeric",
            year: "numeric",
            timeZone: "UTC",
          }),
        })
      : t("sessions.outcomeNotSent", {
          attempts: t("tally.tryCount", { count: climb.attempts }),
        });
  return [climb.area?.name ?? null, outcome].filter((p) => p !== null).join(" · ");
}

/**
 * The logbook searched on the phone, over what is already loaded: climbs by name or crag, and
 * sessions by name or by a note written on them.
 */
export function logbookSearch(
  query: string,
  climbs: readonly ClimbSummary[],
  sessions: readonly SessionRow[],
  entries: readonly JournalEntry[],
  places: ReadonlyMap<string, string>,
  scales: GradeScales
): LogbookSearchVM {
  const q = foldText(query.trim());
  if (q === "") return { climbs: [], sessions: [] };
  const climbHits = climbs
    .filter((c) => hits(c.name, q) || hits(c.area?.name ?? "", q))
    .sort((a, b) => b.last_at.localeCompare(a.last_at))
    .map((c): ClimbHitVM => ({
      id: c.id,
      gradeLabel: summaryGradeLabel(c, scales),
      sent: c.sent_at !== null,
      project: c.project && c.sent_at === null,
      name: matchRuns(c.name, query),
      line: climbLine(c),
    }));
  const sessionHits = sessions.flatMap((s): SessionHitVM[] => {
    const title = sessionTitle(s);
    const notes = [
      s.notes ?? "",
      ...entries.filter((e) => e.fingerprints.includes(s.fingerprint)).map((e) => e.body),
    ];
    const note = hits(title, q) ? undefined : notes.find((n) => hits(n, q));
    if (!hits(title, q) && note === undefined) return [];
    const place = places.get(s.gym_id ?? s.area_id ?? "") ?? null;
    return [
      {
        fingerprint: s.fingerprint,
        name: matchRuns(title, query),
        line: [
          dayLabel(s.start_at),
          ...(place === null ? [] : [place]),
          ...(isUnscored(s) ? [] : [t("common.effortValue", { n: s.rpe })]),
        ].join(" · "),
        note: note === undefined ? null : snippet(note, query),
      },
    ];
  });
  return { climbs: climbHits, sessions: sessionHits };
}
