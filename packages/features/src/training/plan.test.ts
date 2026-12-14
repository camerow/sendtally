import { canMoveTo, daysLeftFor, moveCopy, moveOf, moveWeek } from "./moves";
import { describe, expect, it } from "vitest";
import type { Plan } from "@sendtally/api-client";
import type { Workout } from "@sendtally/core/hang";
import {
  claimedPlan,
  nextOccurrence,
  occurrencesOn,
  withoutBlock,
  withoutMembership,
  withoutWorkout,
  type LoggedSession,
} from "./plan";

const TODAY = "2026-11-10";

const squat: Workout = {
  id: "squat",
  kind: "strength",
  name: "Back squat",
  description: "",
  minutes: 45,
  targetRpe: 8,
  items: [
    {
      exercise: "Back squat",
      doses: [
        { sets: 5, reps: 5, weightKg: 100 },
        { sets: 3, reps: 10, weightKg: 75 },
      ],
    },
  ],
  exerciseRestS: 180,
  focus: null,
};

const climbing: Workout = {
  ...squat,
  id: "limit",
  kind: "climbing",
  items: [],
};

const plan: Plan = {
  blocks: [
    { id: "b1", name: "Winter base", description: "", start: "2026-11-02", weeks: 6, focus: null },
  ],
  memberships: [
    // Tuesdays and Fridays.
    {
      id: "m1",
      workoutId: "squat",
      blockId: "b1",
      weekdays: [1, 4],
      start: "2026-11-02",
      position: 0,
    },
    {
      id: "m2",
      workoutId: "limit",
      blockId: null,
      weekdays: [2],
      start: "2026-11-02",
      position: 0,
    },
    {
      id: "once",
      workoutId: "squat",
      blockId: null,
      weekdays: [],
      start: "2026-11-12",
      position: 0,
    },
  ],
  weekChanges: [
    { membershipId: "m1", week: 2, dose: 1, itemId: "0", change: { weightKg: 80 } },
    { membershipId: "m1", week: 3, dose: 0, itemId: "0", change: { sets: 3, weightKg: 95 } },
  ],
  planChanges: [],
  membershipDays: [],
};

const workout = (id: string): Workout | undefined =>
  id === "squat" ? squat : id === "limit" ? climbing : undefined;

const logged = (over: Partial<LoggedSession> & Pick<LoggedSession, "date">): LoggedSession => ({
  kind: "strength",
  workoutId: null,
  membershipId: "m1",
  ...over,
});

const on = (date: string, sessions: LoggedSession[] = []) =>
  occurrencesOn(plan, workout, sessions, date, TODAY).map((o) => ({
    id: o.membership.id,
    week: o.week,
    session: o.session,
    status: o.status,
    dose: o.items[0]?.dose,
  }));

describe("occurrencesOn", () => {
  it("lists a day's block workouts in the block's order", () => {
    const ordered: Plan = {
      ...plan,
      memberships: [
        { ...plan.memberships[0]!, position: 1 },
        { ...plan.memberships[0]!, id: "m3", workoutId: "limit", position: 0 },
      ],
    };
    const ids = (p: Plan): string[] =>
      occurrencesOn(p, workout, [], "2026-11-10", TODAY).map((o) => o.membership.id);
    expect(ids(ordered)).toEqual(["m3", "m1"]);
    expect(ids({ ...ordered, memberships: [...ordered.memberships].reverse() })).toEqual([
      "m3",
      "m1",
    ]);
  });

  it("lists what lands on a day with the week it falls in and its prescription", () => {
    expect(on("2026-11-10")).toEqual([
      {
        id: "m1",
        week: 2,
        session: 0,
        status: "planned",
        dose: { sets: 5, reps: 5, weightKg: 100 },
      },
    ]);
  });

  it("counts the workout's sessions, each open day before taking one", () => {
    const sessions = [logged({ date: "2026-11-03" })];
    expect(on("2026-11-10", sessions).map((o) => o.session)).toEqual([1]);
    expect(on("2026-11-13", sessions)[0]).toMatchObject({ session: 2, week: 2 });
    expect(on("2026-11-17", sessions)[0]).toMatchObject({
      session: 3,
      week: 3,
      dose: { sets: 3, reps: 10, weightKg: 75 },
    });
  });

  it("counts a session of the workout run outside the plan", () => {
    const own = logged({ date: "2026-11-05", membershipId: null, workoutId: "squat" });
    const other = logged({ date: "2026-11-05", membershipId: null, workoutId: "deadlift" });
    expect(on("2026-11-10", [own, other])[0]).toMatchObject({ session: 1 });
  });

  it("lays the week's change over the dose it names", () => {
    const sessions = [logged({ date: "2026-11-06" })];
    expect(on("2026-11-10", sessions)[0]).toMatchObject({
      session: 1,
      dose: { sets: 3, reps: 10, weightKg: 80 },
    });
  });

  it("keeps a missed day's dose for the next session", () => {
    expect(on("2026-11-06")[0]).toMatchObject({ status: "missed", session: 0 });
    expect(on("2026-11-10")[0]).toMatchObject({ status: "planned", session: 0 });
  });

  it("is done by a session logged against it, counted from the ones before it", () => {
    const sessions = [logged({ date: "2026-11-03" }), logged({ date: "2026-11-06" })];
    expect(on("2026-11-06", sessions)[0]).toMatchObject({ status: "done", session: 1 });
  });

  it("is done by a session of its kind logged on its own that day, and not by another plan's", () => {
    const climb = { kind: "climbing" as const, membershipId: null };
    expect(on("2026-11-04", [logged({ ...climb, date: "2026-11-04" })])[0]?.status).toBe("done");
    const otherPlan = logged({ ...climb, date: "2026-11-04", membershipId: "m9" });
    expect(on("2026-11-04", [otherPlan])[0]?.status).toBe("missed");
  });

  it("runs a membership with no block as written, and a one-off on its day alone", () => {
    expect(on("2026-11-12")).toEqual([
      {
        id: "once",
        week: null,
        session: 0,
        status: "planned",
        dose: { sets: 5, reps: 5, weightKg: 100 },
      },
    ]);
    expect(on("2026-11-19")).toEqual([]);
  });

  it("stops a block's memberships at its end and plans nothing for a block that is gone", () => {
    expect(on("2026-12-15").map((o) => o.id)).toEqual([]);
    const orphan = { ...plan, blocks: [] };
    expect(occurrencesOn(orphan, workout, [], "2026-11-10", TODAY)).toEqual([]);
  });
});

describe("nextOccurrence", () => {
  it("finds the next open day and what it prescribes", () => {
    const m1 = plan.memberships[0]!;
    const next = nextOccurrence(plan, m1, workout, [logged({ date: TODAY })], TODAY);
    expect(next).toMatchObject({ date: "2026-11-13", session: 1, week: 2 });
  });
});

describe("cache edits", () => {
  it("takes a deleted workout out of every block with its week changes", () => {
    expect(withoutWorkout(plan, "squat")).toEqual({
      blocks: plan.blocks,
      memberships: [plan.memberships[1]],
      weekChanges: [],
      planChanges: [],
      membershipDays: [],
    });
  });

  it("takes a deleted block's memberships with it", () => {
    expect(withoutBlock(plan, "b1")).toEqual({
      blocks: [],
      memberships: plan.memberships.slice(1),
      weekChanges: [],
      planChanges: [],
      membershipDays: [],
    });
  });

  it("takes a deleted membership's week changes with it", () => {
    expect(withoutMembership(plan, "m1").weekChanges).toEqual([]);
    expect(withoutMembership(plan, "m2").weekChanges).toEqual(plan.weekChanges);
  });
});

describe("skipped and moved days", () => {
  // Tuesday 3 November is skipped; Friday 6 November moves to Saturday 7.
  const changed: Plan = {
    ...plan,
    planChanges: [
      {
        membershipId: "m1",
        plannedOn: "2026-11-03",
        kind: "skip",
        movedTo: null,
        reason: "sick",
        note: null,
      },
      {
        membershipId: "m1",
        plannedOn: "2026-11-06",
        kind: "move",
        movedTo: "2026-11-07",
        reason: null,
        note: null,
      },
    ],
  };
  const on = (date: string) =>
    occurrencesOn(changed, workout, [], date, "2026-11-01").filter((o) => o.membership.id === "m1");

  it("keeps a skipped day on its day, counted as skipped", () => {
    expect(on("2026-11-03").map((o) => o.status)).toEqual(["skipped"]);
  });

  it("moves a day, keeping the week it was planned in", () => {
    expect(on("2026-11-06").map((o) => o.status)).toEqual(["moved"]);
    const [moved] = on("2026-11-07");
    expect(moved).toMatchObject({ status: "planned", movedFrom: "2026-11-06", week: 1 });
  });

  it("finds the next session past a skip", () => {
    const next = nextOccurrence(changed, changed.memberships[0]!, workout, [], "2026-11-03");
    expect(next?.date).toBe("2026-11-07");
  });
});

describe("moving a day", () => {
  const today = "2026-11-03";
  const [tuesday] = occurrencesOn(plan, workout, [], "2026-11-03", today).filter(
    (o) => o.membership.id === "m1"
  );

  it("moves within its block week, from today on, onto a day free of the same workout", () => {
    if (tuesday === undefined) throw new Error("no Tuesday");
    expect(moveWeek(tuesday)).toEqual([
      "2026-11-02",
      "2026-11-03",
      "2026-11-04",
      "2026-11-05",
      "2026-11-06",
      "2026-11-07",
      "2026-11-08",
    ]);
    const plansOn = (d: string) => occurrencesOn(plan, workout, [], d, today);
    expect(moveWeek(tuesday).filter((d) => canMoveTo(tuesday, d, today, plansOn))).toEqual([
      "2026-11-04",
      "2026-11-05",
      "2026-11-07",
      "2026-11-08",
    ]);
    expect(moveOf(tuesday, "2026-11-05")).toMatchObject({
      plannedOn: "2026-11-03",
      movedTo: "2026-11-05",
    });
  });
});

describe("the days left to reschedule to", () => {
  it("runs from today to the end of the run's week, or of this week for a run gone by", () => {
    const [tuesday] = occurrencesOn(plan, workout, [], "2026-11-03", "2026-11-03").filter(
      (o) => o.membership.id === "m1"
    );
    if (tuesday === undefined) throw new Error("no Tuesday");
    expect(daysLeftFor(tuesday, "2026-11-06")).toEqual(["2026-11-06", "2026-11-07", "2026-11-08"]);
    expect(daysLeftFor(tuesday, "2026-11-12")).toEqual([
      "2026-11-12",
      "2026-11-13",
      "2026-11-14",
      "2026-11-15",
    ]);
  });
});

describe("what a move leaves alone", () => {
  const today = "2026-11-03";
  const runOn = (p: Plan, id: string) =>
    occurrencesOn(p, workout, [], today, today).find((o) => o.membership.id === id);

  it("names the block week after for a run in a block", () => {
    const run = runOn(plan, "m1");
    if (run === undefined) throw new Error("no run");
    expect(moveCopy(run, plan)).toContain("Week 2 stays on Tue, Fri");
  });

  it("says nothing for a one-off, which has no next week", () => {
    const oneOff: Plan = {
      ...plan,
      memberships: [
        { id: "o1", workoutId: "squat", blockId: null, weekdays: [], start: today, position: 0 },
      ],
    };
    const run = runOn(oneOff, "o1");
    if (run === undefined) throw new Error("no run");
    expect(moveCopy(run, oneOff)).toBeNull();
  });
});

describe("days edited partway through a block", () => {
  // From week 2 on, m1 moves from Tuesdays and Fridays to Wednesdays.
  const edited: Plan = {
    ...plan,
    membershipDays: [{ membershipId: "m1", fromWeek: 2, weekdays: [2] }],
  };
  const lands = (d: string): boolean =>
    occurrencesOn(edited, workout, [], d, "2026-11-01").some((o) => o.membership.id === "m1");

  it("keeps the weeks before the edit on the days they had", () => {
    expect([lands("2026-11-03"), lands("2026-11-04")]).toEqual([true, false]);
  });

  it("runs the edited days from that week on", () => {
    expect([lands("2026-11-10"), lands("2026-11-11"), lands("2026-11-18")]).toEqual([
      false,
      true,
      true,
    ]);
  });
});

describe("a planned workout done on another day of its week", () => {
  const status = (date: string, sessions: LoggedSession[], p: Plan = plan, id = "m1") =>
    occurrencesOn(claimedPlan(p, workout, sessions), workout, sessions, date, TODAY).find(
      (o) => o.membership.id === id
    )?.status;

  it("done early, moves to the day it was done, done there", () => {
    const early = [logged({ date: "2026-11-09" })];
    expect(status("2026-11-10", early)).toBe("moved");
    expect(status("2026-11-09", early)).toBe("done");
    expect(status("2026-11-13", early)).toBe("planned");
  });

  it("done late, takes the nearest missed day of its Block week", () => {
    const late = [logged({ date: "2026-11-04" })];
    expect(status("2026-11-03", late)).toBe("moved");
    expect(status("2026-11-04", late)).toBe("done");
    expect(status("2026-11-06", late)).toBe("missed");
  });

  it("done twice in a week, each log takes the nearest day not taken", () => {
    const twice = [logged({ date: "2026-11-09" }), logged({ date: "2026-11-11" })];
    expect(status("2026-11-10", twice)).toBe("moved");
    expect(status("2026-11-13", twice)).toBe("moved");
    expect(status("2026-11-09", twice)).toBe("done");
    expect(status("2026-11-11", twice)).toBe("done");
  });

  it("leaves a day moved by hand alone", () => {
    const moved: Plan = { ...plan, planChanges: [moveOf(on2(plan, "2026-11-10")!, "2026-11-12")] };
    const early = [logged({ date: "2026-11-09" })];
    expect(status("2026-11-10", early, moved)).toBe("moved");
    expect(status("2026-11-12", early, moved)).toBe("planned");
    expect(status("2026-11-13", early, moved)).toBe("moved");
    expect(status("2026-11-09", early, moved)).toBe("done");
  });

  it("puts the plan back once the log is gone", () => {
    expect(status("2026-11-10", [])).toBe("planned");
    expect(status("2026-11-09", [])).toBeUndefined();
  });

  it("stays inside its Block week, and claims nothing before the Block", () => {
    const before = [logged({ date: "2026-11-01" })];
    expect(status("2026-11-03", before)).toBe("missed");
    const sunday = [logged({ date: "2026-11-08" })];
    expect(status("2026-11-06", sunday)).toBe("moved");
    expect(status("2026-11-10", sunday)).toBe("planned");
  });

  it("outside a Block, moves within its calendar week from Monday", () => {
    const climb = (date: string): LoggedSession =>
      logged({ date, kind: "climbing", membershipId: "m2" });
    expect(status("2026-11-11", [climb("2026-11-09")], plan, "m2")).toBe("moved");
    expect(status("2026-11-09", [climb("2026-11-09")], plan, "m2")).toBe("done");
    expect(status("2026-11-04", [climb("2026-11-08")], plan, "m2")).toBe("moved");
    expect(status("2026-11-11", [climb("2026-11-08")], plan, "m2")).toBe("planned");
  });
});

const on2 = (p: Plan, date: string) =>
  occurrencesOn(p, workout, [], date, TODAY).find((o) => o.membership.id === "m1");
