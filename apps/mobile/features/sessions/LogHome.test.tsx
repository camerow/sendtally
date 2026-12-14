import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { fireEvent, render, screen } from "@testing-library/react-native";
import React from "react";
import { todayIn } from "@sendtally/core/hang";
import { LogHome } from "./LogHome";

const mockPush = jest.fn();
const mockStart = jest.fn();
const mockReload = jest.fn(() => Promise.resolve());

const mockSession = (fingerprint: string, name: string, start: string): object => ({
  fingerprint,
  board: null,
  source: "manual",
  location: "indoor",
  gym_id: null,
  area_id: null,
  name,
  start_at: start,
  end_at: start,
  times: "both",
  climb_count: 1,
  send_count: 1,
  top_grade: 5,
  top_send_grade: 5,
  top_grade_label: null,
  top_send_grade_label: null,
  notes: null,
  rpe: 6,
  rpe_source: "computed",
  title: "T",
  strava_activity_id: null,
  posted_at: null,
  post_state: null,
  post_error: null,
  membership_id: null,
  week: null,
  focus: null,
  tags: [],
});

let mockSessions: object[] = [];
let mockFailed = false;
let mockGyms: object[] = [];

jest.mock("expo-router", () => ({ router: { push: (to: unknown) => mockPush(to) } }));
jest.mock("../../lib/api", () => ({ useApi: () => undefined }));
jest.mock("../../lib/review", () => ({ maybeAskForReview: () => undefined }));
jest.mock("../live-session/startLiveSession", () => ({ startLiveSession: () => mockStart() }));
jest.mock("@sendtally/features/settings", () => ({
  useGradeScalePrefs: () => ({ scales: { boulder: "font", route: "french" }, ready: true }),
  useDisplayScales: () => ({ boulder: "font", route: "french" }),
}));
jest.mock("@sendtally/features/gyms", () => ({
  useGyms: () => ({ ready: true, gyms: mockGyms }),
}));
jest.mock("@sendtally/features/query", () => ({
  ...jest.requireActual<object>("@sendtally/features/query"),
  useQuery: () => ({
    state: mockFailed
      ? { status: "error", error: "x" }
      : { status: "ready", data: { sessions: mockSessions, hangSessions: [], activities: [] } },
    refreshFailed: false,
    reload: mockReload,
  }),
}));

describe("Log home", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSessions = [];
    mockFailed = false;
    mockGyms = [];
  });

  it("starts or logs a session from the hero, and asks where you climb until a gym is added", async () => {
    await render(<LogHome />);
    await fireEvent.press(screen.getByText("Start session"));
    expect(mockStart).toHaveBeenCalled();
    await fireEvent.press(screen.getByText("Log past"));
    expect(mockPush).toHaveBeenCalledWith("/session/new");
    await fireEvent.press(screen.getByText("Add where you climb"));
    expect(mockPush).toHaveBeenCalledWith({ pathname: "/gym/[id]", params: { id: "new" } });
    expect(screen.getByText("Your first session goes here")).toBeTruthy();
  });

  it("shows the latest session and the way to all of them, in the climber's grade scale", async () => {
    mockGyms = [{ id: "g1", name: "The Wall" }];
    const today = todayIn();
    mockSessions = [
      mockSession("s1", "Tuesday night session", `${today}T18:00:00.000Z`),
      mockSession("s2", "Morning laps", "2025-03-02T09:00:00.000Z"),
    ];
    await render(<LogHome />);
    expect(screen.queryByText("Add where you climb")).toBeNull();
    expect(screen.getByText("Latest")).toBeTruthy();
    expect(screen.getByLabelText(/^Tuesday night session, /)).toBeTruthy();
    expect(screen.queryAllByText(/\bV\d/)).toHaveLength(0);
    await fireEvent.press(screen.getByText("All 2 sessions"));
    expect(mockPush).toHaveBeenCalledWith("/session/all");
  });

  it("says a failed load in the amber banner, with Retry", async () => {
    mockFailed = true;
    await render(<LogHome />);
    await fireEvent.press(screen.getByText("Retry"));
    expect(mockReload).toHaveBeenCalled();
  });
});
