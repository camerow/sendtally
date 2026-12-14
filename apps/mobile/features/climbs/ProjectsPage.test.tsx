import { describe, expect, it, jest } from "@jest/globals";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { router } from "expo-router";
import React from "react";
import type { ClimbSummary } from "@sendtally/api-client";
import { ProjectsPage } from "./ProjectsPage";

const climb = (over: Partial<ClimbSummary>): ClimbSummary => ({
  id: "c1",
  slug: "blue-roof",
  name: "Blue roof",
  grade: { scale: "v", value: 6 },
  discipline: "boulder",
  project: true,
  area_climb_id: null,
  area: null,
  sessions: 3,
  attempts: 9,
  sends: 0,
  first_at: "2026-11-20T18:00:00Z",
  last_at: "2026-12-07T18:00:00Z",
  sent_at: null,
  notes: [],
  ...over,
});

const bar = (value: string, sent = false) => ({
  height: 1,
  valueLabel: value,
  axisLabel: "Dec 7",
  peak: false,
  sent,
});

let mockData: unknown;
const mockAttempt = jest.fn();
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("../../lib/api", () => ({ useApi: () => undefined }));
jest.mock("../live-session/attemptProject", () => ({
  attemptProject: (id: string) => mockAttempt(id),
}));
jest.mock("@sendtally/features/settings", () => ({
  useDisplayScales: () => ({ boulder: "v", route: "yds" }),
}));
jest.mock("@sendtally/features/climbs", () => ({
  ...jest.requireActual<object>("@sendtally/features/climbs"),
  useProjects: () => ({ state: { status: "ready", data: mockData }, reload: jest.fn() }),
}));

describe("ProjectsPage", () => {
  it("draws open and sent projects as cards, with Attempt on the open ones", async () => {
    mockData = {
      open: [
        { climb: climb({}), bars: [bar("2"), bar("3"), bar("4")] },
        {
          climb: climb({
            id: "c2",
            name: "The Groove",
            sessions: 0,
            attempts: 0,
            discipline: "route",
            grade: null,
          }),
          bars: [],
        },
      ],
      sent: [
        {
          climb: climb({
            id: "c3",
            name: "Pinch Me",
            sends: 1,
            sent_at: "2026-12-09T18:00:00Z",
            attempts: 19,
            sessions: 5,
          }),
          bars: [bar("2"), bar("4", true)],
        },
      ],
    };
    await render(<ProjectsPage />);
    expect(screen.getByText("9 attempts")).toHaveProp("numberOfLines", 1);
    expect(screen.queryByText("No open projects. Add one with New project.")).toBeNull();
    expect(screen.getByText("3 sessions")).toBeTruthy();
    expect(screen.getByText("Not attempted yet")).toBeTruthy();
    expect(screen.getByText("Sent Dec 9")).toBeTruthy();
    expect(screen.getByText("19 attempts")).toBeTruthy();
    await fireEvent.press(screen.getByLabelText("Attempt, Blue roof"));
    expect(mockAttempt).toHaveBeenCalledWith("c1");
    expect(screen.queryByLabelText("Attempt, Pinch Me")).toBeNull();
    await fireEvent.press(screen.getByText("New project"));
    expect(router.push).toHaveBeenCalledWith("/climb/log");
  });

  it("says the Open section is empty when every project is sent", async () => {
    mockData = {
      open: [],
      sent: [
        { climb: climb({ sends: 1, sent_at: "2026-12-09T18:00:00Z" }), bars: [bar("2", true)] },
      ],
    };
    await render(<ProjectsPage />);
    expect(screen.getByText("No open projects. Add one with New project.")).toBeTruthy();
  });

  it("says what a project is when there are none", async () => {
    mockData = { open: [], sent: [] };
    await render(<ProjectsPage />);
    expect(screen.getByText("No projects yet")).toBeTruthy();
    expect(screen.getByText("New project")).toBeTruthy();
  });
});
