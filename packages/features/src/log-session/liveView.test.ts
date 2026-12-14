import { describe, expect, it } from "vitest";
import type { SessionRow } from "@sendtally/api-client";
import { isStaleLive, lastTimeHere, tallyOutcomeLabel, topSendOf } from "./liveView";
import { liveDraft } from "./liveSession";
import { newClimb } from "./transforms";
import { DEFAULT_GRADE_SCALES as SCALES } from "../settings/transforms";

const NOW = new Date("2026-12-11T22:00:00.000Z");

describe("isStaleLive", () => {
  const draft = { ...liveDraft(NOW), climbs: [newClimb("1", "v")] };
  it("is stale once a session with climbs has gone quiet for hours", () => {
    expect(isStaleLive({ draft, savedAt: new Date("2026-12-11T18:00:00.000Z") }, NOW)).toBe(true);
    expect(isStaleLive({ draft, savedAt: new Date("2026-12-11T21:00:00.000Z") }, NOW)).toBe(false);
    expect(
      isStaleLive({ draft: liveDraft(NOW), savedAt: new Date("2026-12-10T18:00:00.000Z") }, NOW)
    ).toBe(false);
  });
});

describe("tallyOutcomeLabel", () => {
  it("reads a flash, a send on its attempt and attempts so far", () => {
    expect(tallyOutcomeLabel({ kind: "send", tries: 1, style: "flash" })).toBe("Flash");
    expect(tallyOutcomeLabel({ kind: "send", tries: 3, style: "flash" })).toBe("Sent, attempt 3");
    expect(tallyOutcomeLabel({ kind: "attempt", tries: 4, style: "redpoint" })).toBe("4 attempts");
    expect(tallyOutcomeLabel({ kind: "attempt", tries: 0, style: "redpoint" })).toBe("");
  });
});

describe("lastTimeHere", () => {
  const row = (over: Partial<SessionRow>): SessionRow =>
    ({
      fingerprint: "fp",
      gym_id: "spot",
      start_at: "2026-12-09T18:12:00.000Z",
      rpe: 7,
      rpe_source: "computed",
      top_send_grade: 6,
      top_send_grade_label: null,
      climb_count: 9,
      ...over,
    }) as SessionRow;

  it("reads the newest session at the gym", () => {
    expect(
      lastTimeHere(
        [
          row({ fingerprint: "old", start_at: "2026-12-01T18:00:00.000Z" }),
          row({}),
          row({ gym_id: "x", start_at: "2026-12-10T18:00:00.000Z" }),
        ],
        "spot",
        SCALES
      )
    ).toEqual({ fingerprint: "fp", label: "Wed, Dec 9 · RPE 7/10 · V6 top · 9 climbs" });
    expect(lastTimeHere([row({})], "nowhere", SCALES)).toBeNull();
  });
});

describe("topSendOf", () => {
  it("is the hardest climb sent", () => {
    const climb = (key: string, grade: string, kind: "send" | "attempt") => ({
      ...newClimb(key, "v"),
      grade,
      kind,
    });
    expect(
      topSendOf([climb("1", "V4", "send"), climb("2", "V7", "attempt"), climb("3", "V5", "send")])
        ?.key
    ).toBe("3");
    expect(topSendOf([climb("1", "V4", "attempt")])).toBeNull();
  });
});
