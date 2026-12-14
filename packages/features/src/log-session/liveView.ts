import type { SessionRow } from "@sendtally/api-client";
import { formatDate, t } from "../i18n";
import { isUnscored } from "../sessions/meta";
import { sessionGradeLabel, type GradeScales } from "../sessions/grades";
import type { StoredSessionDraft } from "./draftStore";
import type { ClimbDraft } from "./types";

/** A live session left this long since its last change asks whether it is over. */
export const LIVE_STALE_MS = 3 * 60 * 60 * 1000;

/** A session with climbs that has gone quiet for hours: most likely the climber forgot to finish it. */
export function isStaleLive(entry: StoredSessionDraft, now: Date): boolean {
  return entry.draft.climbs.length > 0 && now.getTime() - entry.savedAt.getTime() >= LIVE_STALE_MS;
}

/** How a climb on the tally went: "Flash", "Sent, attempt 3", "4 attempts", or nothing yet. */
export function tallyOutcomeLabel(climb: Pick<ClimbDraft, "kind" | "tries" | "style">): string {
  if (climb.kind === "send") {
    if (climb.style === "onsight") return t("logSession.styleOnsight");
    if (climb.tries <= 1) return t("logSession.styleFlash");
    return t("sessionDetail.sentAttempt", { n: climb.tries });
  }
  return climb.tries === 0 ? "" : t("tally.tryCount", { count: climb.tries });
}

export type LastTimeHereVM = { fingerprint: string; label: string };

/** The newest session at the gym: "Wed, Dec 9 · RPE 7/10 · V6 top · 9 climbs". */
export function lastTimeHere(
  sessions: readonly SessionRow[],
  gymId: string | undefined,
  scales: GradeScales
): LastTimeHereVM | null {
  if (gymId === undefined) return null;
  const last = sessions
    .filter((s) => s.gym_id === gymId)
    .sort((a, b) => b.start_at.localeCompare(a.start_at))[0];
  if (last === undefined) return null;
  const day = formatDate(new Date(last.start_at), {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
  const top =
    last.top_send_grade >= 0
      ? t("tally.gradeTop", {
          grade: sessionGradeLabel(last.top_send_grade_label, last.top_send_grade, scales),
        })
      : null;
  return {
    fingerprint: last.fingerprint,
    label: [
      day,
      ...(isUnscored(last) ? [] : [t("common.effortValue", { n: last.rpe })]),
      ...(top === null ? [] : [top]),
      t("common.climbCount", { count: last.climb_count }),
    ].join(" · "),
  };
}
