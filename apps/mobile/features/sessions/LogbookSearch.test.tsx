import { describe, expect, it, jest } from "@jest/globals";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { router } from "expo-router";
import React from "react";
import { LogbookSearch } from "./LogbookSearch";

jest.mock("expo-router", () => ({ router: { push: jest.fn(), canGoBack: () => true } }));
jest.mock("../../lib/api", () => ({ useApi: () => undefined }));
jest.mock("@sendtally/features/settings", () => ({
  useDisplayScales: () => ({ boulder: "v", route: "yds" }),
}));
jest.mock("@sendtally/features/gyms", () => ({
  useGyms: () => ({ gyms: [{ id: "g", name: "Flagstaff" }] }),
}));
jest.mock("@sendtally/features/query", () => ({
  ...jest.requireActual<object>("@sendtally/features/query"),
  useQuery: () => ({
    state: { status: "ready", data: [{ fingerprints: ["b"], body: "worked the arête start" }] },
  }),
}));
jest.mock("@sendtally/features/climbs", () => ({
  ...jest.requireActual<object>("@sendtally/features/climbs"),
  useClimbs: () => ({
    state: {
      status: "ready",
      data: {
        activities: [],
        climbs: [
          {
            id: "c1",
            name: "Orange arête",
            grade: { scale: "v", value: 6 },
            project: false,
            attempts: 3,
            last_at: "2026-12-09T18:00:00Z",
            sent_at: "2026-12-09T18:00:00Z",
            area: null,
          },
        ],
        sessions: [
          {
            fingerprint: "a",
            name: "Arete day with Sam",
            source: "manual",
            gym_id: "g",
            area_id: null,
            start_at: "2024-09-14T18:00:00Z",
            rpe: 7,
            rpe_source: "computed",
            notes: null,
          },
          {
            fingerprint: "b",
            name: "Evening session",
            source: "manual",
            gym_id: null,
            area_id: null,
            start_at: "2022-05-03T18:00:00Z",
            rpe: 6,
            rpe_source: "computed",
            notes: null,
          },
        ],
      },
    },
  }),
}));

describe("LogbookSearch", () => {
  it("finds climbs and sessions by name or note, ignoring accents", async () => {
    await render(<LogbookSearch />);
    await fireEvent.changeText(screen.getByLabelText("Search your logbook"), "arete");
    expect(screen.getByText("Climbs")).toBeTruthy();
    expect(screen.getAllByText("arête")).toHaveLength(2);
    expect(screen.getByText(/Flagstaff · RPE 7\/10/)).toBeTruthy();
    expect(screen.getByText("Evening session")).toBeTruthy();
    await fireEvent.press(screen.getByText("Evening session"));
    expect(router.push).toHaveBeenCalledWith({
      pathname: "/session/[fingerprint]",
      params: { fingerprint: "b" },
    });
  });

  it("says what it searched when nothing matches", async () => {
    await render(<LogbookSearch />);
    await fireEvent.changeText(screen.getByLabelText("Search your logbook"), "dyno");
    expect(screen.getByText('Nothing in your logbook matches "dyno"')).toBeTruthy();
  });
});
