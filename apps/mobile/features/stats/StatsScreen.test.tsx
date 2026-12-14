import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { fireEvent, render, screen, within } from "@testing-library/react-native";
import React from "react";
import { Text as MockText } from "react-native";
import { StatsScreen } from "./StatsScreen";

const mockToday = `${new Date(Date.now() - new Date().getTimezoneOffset() * 60_000).toISOString().slice(0, 10)}T00:00:00.000Z`;

const mockClimb = (vGrade: number, kind: "send" | "attempt"): object => ({
  time: mockToday,
  name: "",
  vGrade,
  kind,
  tries: 1,
  style: "redpoint",
  angle: null,
  note: null,
  link: null,
  grade: { scale: "v", value: vGrade },
});

jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("../../lib/api", () => ({ useApi: () => undefined }));
const mockDefaultClimbs = [
  mockClimb(4, "send"),
  mockClimb(6, "send"),
  mockClimb(7, "send"),
  mockClimb(8, "attempt"),
];
let mockClimbs = mockDefaultClimbs;
jest.mock("@sendtally/features/query", () => ({
  ...jest.requireActual<object>("@sendtally/features/query"),
  useQuery: () => ({
    state: {
      status: "ready",
      data: {
        sessions: [{ start_at: "2026-10-01T18:00:00Z" }, { start_at: "2023-04-01T18:00:00Z" }],
        hangSessions: [{ date: "2025-02-01" }],
        activities: [],
      },
    },
  }),
}));
jest.mock("../../../../packages/features/src/gyms/useGyms", () => ({
  useGyms: () => ({ state: { status: "ready", data: [] } }),
}));
jest.mock("../../../../packages/features/src/settings/useGradeScales", () => ({
  useGradeScalePrefs: () => ({ scales: { boulder: "font", route: "yds" }, ready: true }),
}));
jest.mock("../../../../packages/features/src/climbs/useClimbs", () => ({
  useClimbs: () => ({
    state: {
      status: "ready",
      data: {
        sessions: [
          {
            fingerprint: "s1",
            start_at: mockToday,
            location: "outdoor",
            get climbs() {
              return mockClimbs;
            },
          },
        ],
        activities: [],
        climbs: [],
      },
    },
  }),
}));
jest.mock("../training/data/HangDataProvider", () => ({
  HangDataProvider: ({ children }: { children: React.ReactNode }) => children,
}));
jest.mock("../training/insights/StatsCards", () => ({
  StatsCards: ({ range, control }: { range: string; control: React.ReactNode }) => (
    <>
      {control}
      <MockText>Training over {range}</MockText>
    </>
  ),
}));

describe("Stats", () => {
  beforeEach(() => {
    mockClimbs = mockDefaultClimbs;
  });

  it("opens on Climbing: the hardest send in the hero, then sends by grade in the climber's scale, then the days", async () => {
    await render(<StatsScreen side="climbing" />);
    expect(screen.getByLabelText(/^Hardest send: 7A\+/)).toBeTruthy();
    expect(screen.getByText("Sends by grade")).toBeTruthy();
    expect(screen.getByLabelText(/^Sends by grade, 7B 0 of 1, 7A\+ 1 of 1/)).toBeTruthy();
    expect(screen.getByLabelText("Days climbing, All time: 1 outside, 0 in the gym.")).toBeTruthy();
  });

  it("keeps the climbing range above what scrolls, so it never slides under the header", async () => {
    await render(<StatsScreen side="climbing" />);
    const body = within(screen.getByTestId("climbing-stats-body"));
    expect(screen.getByLabelText("Time range")).toBeTruthy();
    expect(body.queryByLabelText("Time range")).toBeNull();
    expect(body.getByLabelText(/^Hardest send: 7A\+/)).toBeTruthy();
  });

  it("opens the grades page from sends by grade, on the range shown", async () => {
    const { router } = jest.requireMock<{ router: { push: jest.Mock } }>("expo-router");
    await render(<StatsScreen side="climbing" />);
    await fireEvent.press(screen.getByLabelText(/^Sends by grade/));
    expect(router.push).toHaveBeenLastCalledWith({
      pathname: "/climb/grades",
      params: { range: "all", discipline: "boulder" },
    });
  });

  it("keeps a three-digit sends by grade count on one line", async () => {
    mockClimbs = [
      ...Array.from({ length: 999 }, (_, i) => mockClimb(5, i < 998 ? "send" : "attempt")),
    ];
    await render(<StatsScreen side="climbing" />);
    expect(screen.getByText("998/999").props.numberOfLines).toBe(1);
  });

  it("offers the six trailing ranges, then a chip per year with sessions newest first; a year clears the range", async () => {
    await render(<StatsScreen side="training" />);
    const chips = screen.getAllByRole("radio").map((b) => b.props.accessibilityLabel as string);
    expect(chips).toEqual(["7D", "1M", "3M", "6M", "1Y", "All", "2026", "2025", "2023"]);
    await fireEvent.press(screen.getByLabelText("2025"));
    expect(screen.getByText("Training over y2025")).toBeTruthy();
    expect(
      screen.getAllByRole("radio").filter((b) => b.props.accessibilityState?.checked === true)
    ).toHaveLength(1);
    expect(screen.getByLabelText("2025").props.accessibilityState).toEqual({ checked: true });
  });

  it("opens training on the last 7 days with every range open, and no lock on any", async () => {
    await render(<StatsScreen side="training" />);
    expect(screen.getByText("Training over 7d")).toBeTruthy();
    expect(screen.queryByLabelText(/members only/)).toBeNull();
    await fireEvent.press(screen.getByLabelText("1Y"));
    expect(screen.getByText("Training over 1y")).toBeTruthy();
  });
});
