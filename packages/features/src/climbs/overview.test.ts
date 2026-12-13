import { describe, expect, it } from "vitest";
import type { ClimbSummary, SessionClimb, SessionWithClimbs } from "@sendtally/api-client";
import { climbDetailVM, climbOf, sendStyleOf } from "./overview";
import { sessionPyramid } from "./pyramid";
import { DEFAULT_GRADE_SCALES as SCALES } from "../settings/transforms";

const go = (
  v: number,
  kind: "send" | "attempt",
  over: Partial<SessionClimb> = {}
): SessionClimb => ({
  time: "2026-10-01T18:00:00.000Z",
  name: "",
  vGrade: v,
  kind,
  tries: 1,
  angle: null,
  note: null,
  area: null,
  link: null,
  grade: { scale: "v", value: v },
  ...over,
});

const session = (
  start_at: string,
  location: "indoor" | "outdoor",
  climbs: SessionClimb[]
): SessionWithClimbs =>
  ({
    fingerprint: start_at,
    start_at,
    location,
    climbs,
    name: "Tuesday night session",
    source: "manual",
    rpe: 7,
    rpe_source: "computed",
  }) as unknown as SessionWithClimbs;

const climb = (over: Partial<ClimbSummary>): ClimbSummary => ({
  id: "c1",
  slug: "the-pinch",
  name: "The Pinch",
  grade: { scale: "v", value: 7 },
  discipline: "boulder",
  project: true,
  area_climb_id: null,
  area: { id: "a1", name: "Buttermilks" },
  sessions: 3,
  attempts: 23,
  sends: 0,
  first_at: "2026-09-26T18:00:00.000Z",
  last_at: "2026-10-24T18:00:00.000Z",
  sent_at: null,
  notes: [],
  ...over,
});

describe("climbDetailVM", () => {
  it("lists every session newest first, matching by id or by name", () => {
    const vm = climbDetailVM(
      climb({}),
      [
        session("2026-09-26T18:00:00.000Z", "outdoor", [
          go(7, "attempt", { name: "the pinch", tries: 6, note: "First look." }),
        ]),
        session("2026-10-24T18:00:00.000Z", "outdoor", [
          go(7, "attempt", { name: "Renamed", userClimbId: "c1", tries: 8 }),
          go(7, "attempt", { name: "The Pinch", userClimbId: "other", tries: 1 }),
        ]),
      ],
      SCALES
    );
    expect(vm.title).toBe("The Pinch, V7");
    expect(vm.meta).toBe("Buttermilks · first tried Sep 26");
    expect([vm.project, vm.days, vm.tries, vm.best]).toEqual([true, "3", "23", "-"]);
    expect(
      vm.sessions.map((v) => [v.dateLabel, v.name, v.meta, v.triesLabel, v.note, v.rpe])
    ).toEqual([
      ["Oct 24", "Tuesday night session", "Attempted", "8 attempts", null, 7],
      ["Sep 26", "Tuesday night session", "Attempted", "6 attempts", "First look.", 7],
    ]);
  });

  it("lists every note on the climb, from its sessions and its page, newest first", () => {
    const withPageNote = climb({ notes: [{ id: "n1", day: "2026-10-10", note: "Heel left." }] });
    const vm = climbDetailVM(
      withPageNote,
      [
        session("2026-09-26T18:00:00.000Z", "outdoor", [
          go(7, "attempt", { name: "The Pinch", note: "First look." }),
        ]),
        session("2026-10-24T18:00:00.000Z", "outdoor", [go(7, "attempt", { name: "The Pinch" })]),
      ],
      SCALES
    );
    expect(vm.notes.map((n) => [n.source, n.id, n.day, n.note])).toEqual([
      ["page", "n1", "2026-10-10", "Heel left."],
      ["session", "2026-09-26T18:00:00.000Z", "2026-09-26", "First look."],
    ]);
  });

  it("names the best as how the first send went", () => {
    const sent = climb({ sent_at: "2026-10-24T18:00:00.000Z" });
    const vm = climbDetailVM(
      sent,
      [
        session("2026-10-24T18:00:00.000Z", "outdoor", [
          go(7, "send", { name: "The Pinch", style: "flash" }),
        ]),
      ],
      SCALES
    );
    expect(vm.best).toBe("Flash");
  });

  it("names a day the climb was added on its own by how it went, with nothing to open", () => {
    const holder = {
      ...session("2026-11-05T12:00:00.000Z", "outdoor", [
        go(8, "send", { name: "The Pinch", tries: 8 }),
      ]),
      name: "",
      rpe_source: "none",
    } as SessionWithClimbs;
    const [visit] = climbDetailVM(climb({}), [holder], SCALES).sessions;
    expect([visit?.name, visit?.meta, visit?.triesLabel, visit?.rpe, visit?.opens]).toEqual([
      "Sent",
      "",
      "8 attempts",
      null,
      false,
    ]);
  });
});

describe("sessionPyramid", () => {
  it("puts sends in the middle and not-yet either side, hardest first", () => {
    expect(
      sessionPyramid([go(4, "send"), go(5, "attempt"), go(5, "send"), go(4, "send")], SCALES)
    ).toEqual([
      { gradeLabel: "V5", inner: 1, outer: 1, countLabel: "1/2" },
      { gradeLabel: "V4", inner: 2, outer: 0, countLabel: "2/2" },
    ]);
  });
});

describe("climb lookups", () => {
  const roof = climb({ id: "c9", name: "The Roof" });
  const sessions = [
    session("2026-10-03T18:00:00.000Z", "indoor", [
      go(5, "send", { name: "the roof ", userClimbId: "c9", style: "redpoint" }),
    ]),
    session("2026-10-01T18:00:00.000Z", "indoor", [
      go(5, "send", { name: "The Roof", style: "flash" }),
    ]),
  ];

  it("takes the earliest send, whether it was stamped with the climb's id or only its name", () => {
    expect(sendStyleOf(roof, sessions)).toBe("flash");
    expect(sendStyleOf(roof, sessions.slice(0, 1))).toBe("redpoint");
  });

  it("finds a logged climb by id when stamped, by name otherwise", () => {
    const climbs = [climb({ id: "c1", name: "Other" }), roof];
    expect(climbOf(climbs, { name: "x", userClimbId: "c9" })).toBe(roof);
    expect(climbOf(climbs, { name: " THE ROOF" })).toBe(roof);
    expect(climbOf(climbs, { name: "The Roof", userClimbId: "gone" })).toBeUndefined();
  });
});
