import { describe, expect, it } from "vitest";
import type { ClimbSummary, JournalEntry, SessionRow } from "@sendtally/api-client";
import { foldText } from "./log";
import { logbookSearch, matchRuns } from "./search";
import { DEFAULT_GRADE_SCALES as SCALES } from "../settings/transforms";

const climb = (over: Partial<ClimbSummary>): ClimbSummary =>
  ({
    id: "c",
    slug: "c",
    name: "Orange arête",
    grade: { scale: "v", value: 6 },
    discipline: "boulder",
    project: false,
    sessions: 1,
    attempts: 3,
    sends: 1,
    first_at: "2026-12-09T18:00:00.000Z",
    last_at: "2026-12-09T18:00:00.000Z",
    area_climb_id: null,
    area: null,
    sent_at: "2026-12-09T18:00:00.000Z",
    notes: [],
    ...over,
  }) as ClimbSummary;

const session = (over: Partial<SessionRow>): SessionRow =>
  ({
    fingerprint: "fp",
    board: null,
    source: "manual",
    gym_id: null,
    area_id: null,
    name: "Evening session",
    start_at: "2022-05-03T18:00:00.000Z",
    end_at: "2022-05-03T20:00:00.000Z",
    rpe: 7,
    rpe_source: "computed",
    notes: null,
    ...over,
  }) as SessionRow;

describe("foldText", () => {
  it("drops case and accents one character for one", () => {
    expect(foldText("Arête ÉLAN")).toBe("arete elan");
    expect(foldText("Arête").length).toBe("Arête".length);
  });
});

describe("matchRuns", () => {
  it("marks each match in the original text", () => {
    expect(matchRuns("The Arête Project", "arete")).toEqual([
      { text: "The ", match: false },
      { text: "Arête", match: true },
      { text: " Project", match: false },
    ]);
  });
});

describe("logbookSearch", () => {
  it("finds climbs by name and sessions by name or a note on them", () => {
    const vm = logbookSearch(
      "arete",
      [climb({}), climb({ id: "x", name: "Slab" })],
      [
        session({ fingerprint: "a", name: "Arete day with Sam", gym_id: "g" }),
        session({ fingerprint: "b" }),
        session({ fingerprint: "c", name: "Other" }),
      ],
      [{ fingerprints: ["b"], body: "worked the arete start" } as JournalEntry],
      new Map([["g", "Flagstaff"]]),
      SCALES
    );
    expect(vm.climbs.map((c) => [c.id, c.gradeLabel, c.sent, c.line])).toEqual([
      ["c", "V6", true, "sent Dec 9, 2026"],
    ]);
    expect(vm.sessions.map((s) => [s.fingerprint, s.line, s.note !== null])).toEqual([
      ["a", "Tue, May 3, 2022 · Flagstaff · RPE 7/10", false],
      ["b", "Tue, May 3, 2022 · RPE 7/10", true],
    ]);
  });

  it("finds nothing for an empty query", () => {
    expect(logbookSearch(" ", [climb({})], [], [], new Map(), SCALES)).toEqual({
      climbs: [],
      sessions: [],
    });
  });
});
