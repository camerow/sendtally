import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { fireEvent, render, screen } from "@testing-library/react-native";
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
  StatsCards: ({ range }: { range: string }) => <MockText>Training over {range}</MockText>,
}));

describe("Stats", () => {
  beforeEach(() => {
    mockClimbs = mockDefaultClimbs;
  });

  it("opens on Climbing: the pyramid, then the average send in the climber's scale, then the days", async () => {
    await render(<StatsScreen side="climbing" />);
    expect(screen.getByText("Sends by grade")).toBeTruthy();
    expect(screen.getByLabelText("6C avg send")).toBeTruthy();
    expect(screen.getByLabelText("3 sends")).toBeTruthy();
    expect(screen.queryByText(/days? outside/)).toBeNull();
    expect(screen.getByLabelText("Days climbing, All time: 1 outside, 0 in the gym.")).toBeTruthy();
  });

  it("keeps a three-digit sends by grade count on one line, in a column no row fixes the width of", async () => {
    mockClimbs = [
      ...Array.from({ length: 999 }, (_, i) => mockClimb(5, i < 998 ? "send" : "attempt")),
    ];
    await render(<StatsScreen side="climbing" />);
    const count = screen.getByText("998/999");
    expect(count.props.numberOfLines).toBe(1);
    expect(count.props.style).not.toHaveProperty("width");
  });

  it("offers All, then a chip per year with sessions newest first, then the trailing ranges", async () => {
    await render(<StatsScreen side="training" />);
    const chips = screen.getAllByRole("button").map((b) => b.props.accessibilityLabel as string);
    expect(chips.slice(chips.indexOf("All"), chips.indexOf("7D") + 1)).toEqual([
      "All",
      "2026",
      "2025",
      "2023",
      "1Y",
      "6M",
      "3M",
      "1M",
      "7D",
    ]);
    await fireEvent.press(screen.getByLabelText("2025"));
    expect(screen.getByText("Training over y2025")).toBeTruthy();
  });

  it("opens training on the last 7 days with every range open, and no lock on any", async () => {
    await render(<StatsScreen side="training" />);
    expect(screen.getByText("Training over 7d")).toBeTruthy();
    expect(screen.queryByLabelText(/members only/)).toBeNull();
    await fireEvent.press(screen.getByLabelText("1Y"));
    expect(screen.getByText("Training over 1y")).toBeTruthy();
  });
});
