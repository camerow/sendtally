import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { fireEvent, screen } from "@testing-library/react-native";
import { router } from "expo-router";
import React from "react";
import type { Plan, WorkoutRecord } from "@sendtally/api-client";
import { aHang, renderWithHang, hangData, TODAY } from "../data/renderWithHang";
import { TodayScreen } from "./TodayScreen";

jest.mock("../../../components/Sheet", () => ({
  Sheet: ({
    visible,
    children,
    footer,
  }: {
    visible: boolean;
    children: React.ReactNode;
    footer?: React.ReactNode;
  }) =>
    visible ? (
      <>
        {children}
        {footer}
      </>
    ) : null,
}));
jest.mock("./setup/usePlanSetupCards", () => ({ usePlanSetupCards: () => [] }));
let mockAccess: boolean | null = null;
jest.mock("../../billing/useBilling", () => ({
  useBilling: () => (mockAccess === null ? null : { membership: { access: mockAccess } }),
}));
jest.mock("expo-crypto", () => ({ randomUUID: () => "b-new" }));
let mockParams: Record<string, string> = {};

const mockPlanActions = {
  savePlanChange: jest.fn(async () => undefined),
  undoPlanChange: jest.fn(async () => undefined),
  deleteMembership: jest.fn(async () => undefined),
  copyBlock: jest.fn(async () => true),
};
jest.mock("../plan/usePlanActions", () => ({ usePlanActions: () => mockPlanActions }));
jest.mock("expo-router", () => ({
  useFocusEffect: jest.fn(),
  router: { push: jest.fn() },
  useLocalSearchParams: () => mockParams,
  useNavigation: () => ({ addListener: () => () => undefined }),
}));

const legs: WorkoutRecord = {
  id: "legs",
  kind: "strength",
  name: "Gym, legs",
  description: "",
  minutes: 50,
  targetRpe: null,
  items: [{ exercise: "Back squat", doses: [{ sets: 5, reps: 5 }] }],
  exerciseRestS: 180,
  focus: null,
  updatedAt: "t",
};

const bouldering: WorkoutRecord = {
  ...legs,
  id: "bouldering",
  kind: "climbing",
  name: "Bouldering",
  items: [],
};

// Mondays and Tuesdays; today is Tuesday 29 September.
const plan = (workoutId: string, weekdays: (0 | 1 | 6)[] = [0, 1]): Plan => ({
  blocks: [],
  memberships: [{ id: "m1", workoutId, blockId: null, weekdays, start: "2026-09-28", position: 0 }],
  weekChanges: [],
  planChanges: [],
  membershipDays: [],
});

describe("Week", () => {
  beforeEach(() => {
    mockAccess = null;
    jest.clearAllMocks();
  });

  it("leads with today's planned workout and starts it on its grip, against its plan", async () => {
    await renderWithHang(<TodayScreen />, hangData(), { plan: plan("max10") });
    expect(screen.getByText(/^Today · /)).toBeTruthy();
    expect(screen.getAllByText("Max hangs").length).toBeGreaterThan(0);
    await fireEvent.press(screen.getByText("Start"));
    expect(router.push).toHaveBeenCalledWith({
      pathname: "/workout/timer",
      params: {
        workoutId: "max10",
        gripId: "half",
        membershipId: "m1",
        session: "0",
        focus: "strength",
      },
    });
  });

  it("starts today's lifting workout in the sets player with what it prescribes", async () => {
    await renderWithHang(<TodayScreen />, hangData(), { plan: plan("legs"), workouts: [legs] });
    expect(screen.getAllByText("Strength · 50 min").length).toBeGreaterThan(0);
    await fireEvent.press(screen.getByText("Start"));
    expect(router.push).toHaveBeenCalledWith(
      expect.objectContaining({ pathname: "/workout/sets" })
    );
  });

  it("starts a planned climbing day with no items as a live session linked to the plan", async () => {
    await renderWithHang(<TodayScreen />, hangData(), {
      plan: plan("bouldering"),
      workouts: [bouldering],
    });
    await fireEvent.press(screen.getByText("Start"));
    expect(router.push).toHaveBeenCalledWith({
      pathname: "/session/live",
      params: expect.objectContaining({ membershipId: "m1" }),
    });
  });

  it("logs today's workout as done from the hero's ···, against the plan", async () => {
    await renderWithHang(<TodayScreen />, hangData(), { plan: plan("legs"), workouts: [legs] });
    await fireEvent.press(screen.getByLabelText(/^More for Gym, legs/));
    expect(screen.getByText("Skip it this week")).toBeTruthy();
    expect(screen.getByText("Edit today")).toBeTruthy();
    await fireEvent.press(screen.getByText("Log as done"));
    expect(router.push).toHaveBeenCalledWith({
      pathname: "/activity/new",
      params: expect.objectContaining({ workoutId: "legs", membershipId: "m1", session: "0" }),
    });
  });

  it("skips today's workout from the hero's ···, with why", async () => {
    await renderWithHang(<TodayScreen />, hangData(), { plan: plan("max10") });
    await fireEvent.press(screen.getByLabelText(/^More for Max hangs/));
    await fireEvent.press(screen.getByText("Skip it this week"));
    expect(screen.getByText("Skip it?")).toBeTruthy();
    await fireEvent.press(screen.getByText("Sore"));
    await fireEvent.press(screen.getAllByText("Skip").at(-1)!);
    expect(mockPlanActions.savePlanChange).toHaveBeenCalledWith({
      membershipId: "m1",
      plannedOn: "2026-09-29",
      kind: "skip",
      movedTo: null,
      reason: "sore",
      note: null,
    });
  });

  it("lists the rest of today under the hero, done rows below the ones to do", async () => {
    const two: Plan = {
      ...plan("max10", [1]),
      memberships: [
        {
          id: "m1",
          workoutId: "max10",
          blockId: null,
          weekdays: [1],
          start: "2026-09-28",
          position: 0,
        },
        {
          id: "m2",
          workoutId: "legs",
          blockId: null,
          weekdays: [1],
          start: "2026-09-28",
          position: 1,
        },
        {
          id: "m3",
          workoutId: "fingers-ab",
          blockId: null,
          weekdays: [1],
          start: "2026-09-28",
          position: 2,
        },
      ],
    };
    const done = aHang({ workoutId: "fingers-ab", date: TODAY, membershipId: "m3" });
    await renderWithHang(<TodayScreen />, hangData({ sessions: [done] }), {
      plan: two,
      workouts: [legs],
    });
    expect(screen.getAllByText("Start")).toHaveLength(1);
    expect(screen.getByLabelText(/^Gym, legs, Strength/)).toBeTruthy();
    expect(screen.getByLabelText(/, done$/)).toBeTruthy();
    expect(screen.getByLabelText(/^Tuesday.*: 1 done, 2 planned$/)).toBeTruthy();
  });

  it("says done for today once every workout of the day is logged", async () => {
    const hang = aHang({ workoutId: "max10", date: TODAY, membershipId: "m1" });
    await renderWithHang(<TodayScreen />, hangData({ sessions: [hang] }), {
      plan: plan("max10", [1]),
    });
    expect(screen.getByText("Done for today")).toBeTruthy();
    expect(screen.queryByText("Start")).toBeNull();
    await fireEvent.press(screen.getByLabelText(/^More for today/));
    expect(screen.queryByText("Log as done")).toBeNull();
    expect(screen.getByText("Edit today")).toBeTruthy();
  });

  it("calls a day with nothing planned a rest day, naming what comes next", async () => {
    await renderWithHang(<TodayScreen />, hangData(), { plan: plan("max10", [0]) });
    expect(screen.getByText("Rest day")).toBeTruthy();
    expect(screen.getByText("Next: Max hangs, Monday")).toBeTruthy();
    expect(screen.getByText("Start a workout")).toBeTruthy();
  });

  it("plans an empty week from New block or a built-in workout", async () => {
    await renderWithHang(<TodayScreen />, hangData(), {
      plan: { ...plan("max10"), memberships: [] },
    });
    expect(screen.getByText("Plan your week")).toBeTruthy();
    expect(screen.getByText("New block")).toBeTruthy();
    expect(screen.getByText("Start with a workout")).toBeTruthy();
    expect(screen.queryByText("Coming up")).toBeNull();
  });

  it("lists what comes up next, and schedules more from there", async () => {
    await renderWithHang(<TodayScreen />, hangData(), { plan: plan("max10") });
    expect(screen.getByText("Coming up")).toBeTruthy();
    expect(screen.getAllByText("Max hangs")).toHaveLength(3);
    await fireEvent.press(screen.getByText("Schedule"));
    expect(screen.getByText("New workout")).toBeTruthy();
  });

  it("shows a missed day in amber and reschedules it to a day left this week", async () => {
    await renderWithHang(<TodayScreen />, hangData(), { plan: plan("max10") });
    expect(screen.getByText("Max hangs, missed Monday")).toBeTruthy();
    await fireEvent.press(screen.getByLabelText("Reschedule Max hangs"));
    expect(screen.getByText("Missed Mon, Sep 28 · Fingers · 13 min")).toBeTruthy();
    expect(screen.getByLabelText("Tue, Sep 29")).toBeTruthy();
    expect(screen.getByLabelText("Sun, Oct 4")).toBeTruthy();
    await fireEvent.press(screen.getByLabelText("Wed, Sep 30"));
    await fireEvent.press(screen.getByText("Reschedule to Wed, Sep 30"));
    expect(mockPlanActions.savePlanChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ kind: "move", plannedOn: "2026-09-28", movedTo: "2026-09-30" })
    );
    expect(screen.getByText("Max hangs rescheduled to Wed")).toBeTruthy();
  });

  it("opens the missed workout on its day from its name, to log it there", async () => {
    await renderWithHang(<TodayScreen />, hangData(), { plan: plan("max10") });
    await fireEvent.press(screen.getByText("Max hangs, missed Monday"));
    expect(router.push).toHaveBeenCalledWith({
      pathname: "/workout/[id]",
      params: { id: "max10", date: "2026-09-28", membershipId: "m1" },
    });
  });

  it("edits a day in its sheet: a row selected gets Remove and Reschedule", async () => {
    const oneOff: Plan = {
      ...plan("max10"),
      memberships: [
        {
          id: "m1",
          workoutId: "max10",
          blockId: null,
          weekdays: [],
          start: "2026-10-01",
          position: 0,
        },
      ],
    };
    await renderWithHang(<TodayScreen />, hangData(), { plan: oneOff });
    await fireEvent.press(screen.getByLabelText(/^Thursday/));
    expect(screen.getByText("Thu, Oct 1")).toBeTruthy();
    expect(screen.queryByText("Remove")).toBeNull();
    await fireEvent.press(screen.getByLabelText("Max hangs"));
    await fireEvent.press(screen.getByText("Remove"));
    expect(mockPlanActions.deleteMembership).toHaveBeenCalledWith("m1");
  });

  it("removes a repeating plan's day as a skip, and reschedules from the selected row", async () => {
    await renderWithHang(<TodayScreen />, hangData(), { plan: plan("max10") });
    const todays = screen.queryAllByText("Today").length;
    await fireEvent.press(screen.getByLabelText(/^More for Max hangs/));
    expect(screen.getAllByText("Today")).toHaveLength(todays + 1);
    await fireEvent.press(screen.getByText("Edit today"));
    await fireEvent.press(screen.getByLabelText("Max hangs"));
    expect(screen.getByText("Remove")).toHaveProp("numberOfLines", 1);
    await fireEvent.press(screen.getAllByLabelText("Reschedule Max hangs").at(-1)!);
    expect(
      screen.getByText("Today · Fingers · 13\u00a0min", { normalizer: (text) => text })
    ).toBeTruthy();
    expect(screen.getByText("Today · Fingers · 13 min")).toBeTruthy();
    await fireEvent.press(screen.getByText("Reschedule to Wed, Sep 30"));
    expect(mockPlanActions.savePlanChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ kind: "move", plannedOn: "2026-09-29", movedTo: "2026-09-30" })
    );
  });

  it("offers the rest of today together with nothing selected and two workouts to do", async () => {
    const two: Plan = {
      ...plan("max10", [1]),
      memberships: [
        {
          id: "m1",
          workoutId: "max10",
          blockId: null,
          weekdays: [1],
          start: "2026-09-28",
          position: 0,
        },
        {
          id: "m2",
          workoutId: "legs",
          blockId: null,
          weekdays: [1],
          start: "2026-09-28",
          position: 1,
        },
      ],
    };
    await renderWithHang(<TodayScreen />, hangData(), { plan: two, workouts: [legs] });
    await fireEvent.press(screen.getByLabelText(/^Tuesday/));
    await fireEvent.press(screen.getByText("Reschedule the rest of today"));
    await fireEvent.press(screen.getByText("Reschedule 2 to Wed, Sep 30"));
    expect(mockPlanActions.savePlanChange).toHaveBeenCalledTimes(2);
    expect(screen.getByText("Rescheduled 2 workouts to Wed, Sep 30")).toBeTruthy();
  });

  it("says there are no days left on the last day of the week, leaving Skip", async () => {
    await renderWithHang(<TodayScreen />, hangData(), {
      plan: plan("max10", [6]),
      today: "2026-10-04",
    });
    await fireEvent.press(screen.getByLabelText(/^More for Max hangs/));
    await fireEvent.press(screen.getByText("Edit today"));
    await fireEvent.press(screen.getByLabelText("Max hangs"));
    await fireEvent.press(screen.getByLabelText("Reschedule Max hangs"));
    expect(screen.getByText("No days left this week to reschedule it to.")).toBeTruthy();
    expect(screen.getByText("Skip it this week")).toBeTruthy();
  });

  it("undoes a skip from the day sheet", async () => {
    const skipped: Plan = {
      ...plan("max10"),
      planChanges: [
        {
          membershipId: "m1",
          plannedOn: "2026-09-29",
          kind: "skip",
          movedTo: null,
          reason: "sick",
          note: null,
        },
      ],
    };
    await renderWithHang(<TodayScreen />, hangData(), { plan: skipped });
    await fireEvent.press(screen.getByLabelText(/^Tuesday/));
    await fireEvent.press(screen.getByLabelText("Max hangs"));
    await fireEvent.press(screen.getByText("Undo skip"));
    expect(mockPlanActions.undoPlanChange).toHaveBeenCalledWith("m1", "2026-09-29");
  });

  it("lists the block running with its week, opening it", async () => {
    const inBlock: Plan = {
      ...plan("max10"),
      blocks: [
        {
          id: "b1",
          name: "Winter base",
          description: "",
          start: "2026-09-21",
          weeks: 4,
          focus: null,
        },
      ],
    };
    await renderWithHang(<TodayScreen />, hangData(), { plan: inBlock });
    expect(screen.getByText("Week 2 of 4")).toBeTruthy();
    await fireEvent.press(screen.getByText("Winter base"));
    expect(router.push).toHaveBeenCalledWith({
      pathname: "/plan/block/[id]",
      params: { id: "b1", back: "Plan" },
    });
  });

  it("names the week shown, following the arrows and a link to another week", async () => {
    await renderWithHang(<TodayScreen />, hangData(), { plan: plan("max10") });
    expect(screen.getByText("This week")).toBeTruthy();
    await fireEvent.press(screen.getByLabelText("Next week"));
    expect(screen.getByText("Next week")).toBeTruthy();
    expect(screen.queryByText("This week")).toBeNull();
    mockParams = { date: "2026-10-13", at: "1" };
    await renderWithHang(<TodayScreen />, hangData(), { plan: plan("max10") });
    mockParams = {};
    expect(screen.getByText("2 weeks ahead")).toBeTruthy();
  });

  it("puts a built-in first in the hero past the trial, and locks a block's day", async () => {
    mockAccess = false;
    const locked: Plan = {
      ...plan("rep73", [1]),
      blocks: [
        {
          id: "b1",
          name: "Winter base",
          description: "",
          start: "2026-09-21",
          weeks: 4,
          focus: null,
        },
      ],
      memberships: [
        {
          id: "m2",
          workoutId: "max10",
          blockId: "b1",
          weekdays: [1],
          start: "2026-09-21",
          position: 0,
        },
        {
          id: "m1",
          workoutId: "rep73",
          blockId: null,
          weekdays: [1],
          start: "2026-09-28",
          position: 1,
        },
      ],
    };
    await renderWithHang(<TodayScreen />, hangData(), { plan: locked });
    expect(screen.getAllByText("Start")).toHaveLength(1);
    await fireEvent.press(screen.getAllByLabelText("Max hangs, members only").at(0)!);
    expect(router.push).toHaveBeenLastCalledWith({
      pathname: "/membership",
      params: { source: "plan_day" },
    });
  });
});
