import { afterEach, beforeEach, describe, expect, it, jest } from "@jest/globals";
import { act, render, screen } from "@testing-library/react-native";
import React from "react";
import { restAfter, type LiveRun } from "@sendtally/features/workouts";
import { liveRunStorage } from "../../lib/liveRunStorage";
import { LiveBar } from "./LiveBar";
import { liveRun } from "./liveRun";

jest.mock("../../lib/liveRunStorage");
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("../../lib/api", () => ({ useApi: () => undefined }));
jest.mock("../../lib/liveSessionStorage", () => ({ liveSessionStorage: {} }));
jest.mock("@sendtally/features/gyms", () => ({
  useGyms: () => ({ gyms: [] }),
  gymOfDraft: () => null,
}));
jest.mock("@sendtally/features/log-session", () => ({
  ...jest.requireActual<object>("@sendtally/features/log-session"),
  useLiveSession: () => ({ stored: null }),
}));

const stretching: LiveRun = {
  title: "Hip mobility flow",
  workoutId: "w1",
  pathname: "/workout/sets",
  params: {},
  startedAt: 0,
  state: {
    player: "sets",
    done: [{ item: 0, exercise: "Couch stretch, each side", sets: [{ onS: 60 }] }],
    ticked: [],
  },
};

const advance = async (ms: number): Promise<void> => {
  await act(async () => {
    jest.advanceTimersByTime(ms);
  });
};

describe("the live bar", () => {
  beforeEach(() => {
    jest.useFakeTimers({ now: new Date(2026, 9, 30, 18) });
    liveRunStorage.remove();
  });
  afterEach(() => {
    jest.useRealTimers();
  });

  it("shortens an exercise's name on its own line and keeps its set whole", async () => {
    liveRun.write(stretching);
    await render(<LiveBar />);
    const name = screen.getByText("Couch stretch, each side");
    const set = screen.getByText(" · Set 1 of 1");
    expect(name.props.numberOfLines).toBe(1);
    expect(name.props.style).toContainEqual({ flexShrink: 1 });
    expect(set.props.style).toContainEqual({ flexShrink: 0 });
  });

  it("puts a rest on its second line while it runs, saying what comes after, until zero", async () => {
    liveRun.write({
      title: "Leg day",
      workoutId: "w1",
      pathname: "/workout/sets",
      params: {},
      startedAt: Date.now(),
      state: { player: "sets", done: [], ticked: ["0:0"] },
    });
    await render(<LiveBar />);
    expect(screen.queryByText("Rest 1:30")).toBeNull();
    await act(async () => liveRun.writeRest(restAfter("0:0", 90, null, Date.now())));
    expect(screen.getByText("Rest 1:30")).toBeTruthy();
    expect(screen.getByText("· Set 2")).toBeTruthy();
    await advance(48_000);
    expect(screen.getByLabelText("Leg day, Rest, 0:42 left, Next: Set 2")).toBeTruthy();
    await advance(42_000);
    expect(screen.queryByText("Rest 0:00")).toBeNull();
    expect(screen.queryByText("· Set 2")).toBeNull();
    expect(screen.getByText("Leg day")).toBeTruthy();
  });

  it("names the exercise a rest between exercises comes before", async () => {
    liveRun.write({
      title: "Leg day",
      workoutId: "w1",
      pathname: "/workout/sets",
      params: {},
      startedAt: Date.now(),
      state: { player: "sets", done: [], ticked: ["0:0"] },
    });
    await act(async () =>
      liveRun.writeRest(restAfter("after:0", 150, "Romanian deadlift", Date.now()))
    );
    await render(<LiveBar />);
    expect(screen.getByText("Rest 2:30")).toBeTruthy();
    expect(screen.getByText("· Romanian deadlift")).toBeTruthy();
  });
});
