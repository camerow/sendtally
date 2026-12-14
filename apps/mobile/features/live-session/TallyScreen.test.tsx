import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { router } from "expo-router";
import React from "react";
import type { ClimbSummary, SessionRow, SessionWithClimbs } from "@sendtally/api-client";
import type * as LogSession from "@sendtally/features/log-session";
import { tallyDraft, writeStoredDraft } from "@sendtally/features/log-session";
import { liveSessionStorage } from "../../lib/liveSessionStorage";
import { TallyScreen } from "./TallyScreen";

const mockSave = jest.fn((..._args: unknown[]) => "manual-new");
let mockParams: Record<string, string> = {};
let mockOnline = true;

const project: ClimbSummary = {
  id: "c1",
  slug: "pinch-me",
  name: "Pinch Me",
  grade: { scale: "v", value: 7 },
  discipline: "boulder",
  project: true,
  area_climb_id: null,
  area: null,
  sessions: 1,
  attempts: 4,
  sends: 0,
  first_at: "2026-12-02T18:00:00Z",
  last_at: "2026-12-02T18:00:00Z",
  sent_at: null,
  notes: [],
};

const past = {
  fingerprint: "manual-old",
  board: null,
  source: "manual",
  location: "indoor",
  gym_id: "spot",
  area_id: null,
  name: "Wednesday night session",
  start_at: "2026-12-09T18:12:00.000Z",
  end_at: "2026-12-09T20:04:00.000Z",
  rpe: 7,
  rpe_source: "computed",
  top_send_grade: 6,
  top_send_grade_label: null,
  top_grade: 7,
  top_grade_label: null,
  climb_count: 9,
  send_count: 5,
  climbs: [
    {
      time: "2026-12-02T18:20:00.000Z",
      name: "Pinch Me",
      vGrade: 7,
      grade: { scale: "v", value: 7 },
      kind: "attempt",
      tries: 4,
      angle: null,
      note: null,
      area: null,
      link: null,
    },
  ],
} as unknown as SessionWithClimbs & SessionRow;

jest.mock("expo-router", () => ({
  router: { push: jest.fn(), replace: jest.fn(), setParams: jest.fn(), canGoBack: () => true },
  useLocalSearchParams: () => mockParams,
}));
jest.mock("expo-router/react-navigation", () => ({ useIsFocused: () => true }));
jest.mock("../../components/Sheet", () => ({
  Sheet: ({ visible, children }: { visible: boolean; children: React.ReactNode }) =>
    visible ? children : null,
}));
const memory = (): LogSession.DraftStorage => {
  let value: string | null = null;
  return jest.requireActual<typeof LogSession>("@sendtally/features/log-session").draftStorage({
    read: () => value,
    write: (next) => {
      value = next;
    },
    remove: () => {
      value = null;
    },
  });
};
jest.mock("../../lib/liveSessionStorage", () => ({ liveSessionStorage: memory() }));
jest.mock("../../lib/climbKindStorage", () => ({ climbKindStorage: memory() }));
jest.mock("../training/rest/useRest", () => ({
  useRest: () => ({ tick: () => undefined, skip: () => undefined }),
}));
jest.mock("../../lib/useOnline", () => ({ useOnline: () => mockOnline }));
jest.mock("../../lib/useSessions", () => ({ useSessions: () => ({ save: mockSave }) }));
jest.mock("../../lib/api", () => {
  const api = new Proxy(
    {
      climbs: async () => ({ climbs: [project] }),
      sessions: async () => ({ sessions: [past], hangSessions: [], hangParts: [], activities: [] }),
      sessionsWithClimbs: async () => ({
        sessions: [past],
        hangSessions: [],
        hangParts: [],
        activities: [],
      }),
      gyms: async () => ({
        gyms: [{ id: "spot", name: "The Spot", scale: "v", circuits: [], walls: [] }],
      }),
    },
    {
      get: (target, key) => {
        if (key in target) return target[key as keyof typeof target];
        return key === "then" ? undefined : async () => ({});
      },
    }
  );
  return { useApi: () => api };
});
jest.mock("@sendtally/features/settings", () => ({
  useGradeScalePrefs: () => ({ scales: { boulder: "v", route: "yds" }, ready: true }),
  useDisplayScales: () => ({ boulder: "v", route: "yds" }),
}));

const renderScreen = async (): Promise<void> => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  await render(
    <QueryClientProvider client={client}>
      <TallyScreen />
    </QueryClientProvider>
  );
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
};

beforeEach(() => {
  jest.clearAllMocks();
  mockParams = {};
  mockOnline = true;
  liveSessionStorage.remove();
});

describe("TallyScreen", () => {
  it("starts on the open projects at this gym and last time here", async () => {
    writeStoredDraft(liveSessionStorage, tallyDraft(new Date(), { gymId: "spot" }), new Date());
    await renderScreen();
    expect(screen.getByText("The Spot")).toBeTruthy();
    expect(screen.getByText("Your first climb lands here")).toBeTruthy();
    expect(screen.getByText("Pinch Me")).toBeTruthy();
    expect(screen.getByText(/V6 top · 9 climbs/)).toBeTruthy();
    expect(screen.getByText("First climb")).toBeTruthy();
    expect(screen.getByText("Cancel")).toBeTruthy();
  });

  it("logs an attempt then a send from the dock, newest first", async () => {
    writeStoredDraft(liveSessionStorage, tallyDraft(new Date(), { gymId: "spot" }), new Date());
    await renderScreen();
    await fireEvent.press(screen.getByLabelText("V4"));
    expect(screen.getByText("No attempts yet")).toBeTruthy();
    const [dockAttempt] = screen.getAllByText("Attempt").reverse();
    if (dockAttempt === undefined) throw new Error("no Attempt in the dock");
    await fireEvent.press(dockAttempt);
    expect(screen.getByText("1 attempt so far")).toBeTruthy();
    expect(screen.queryByText("Fell")).toBeNull();
    await fireEvent.press(screen.getByLabelText("Sent"));
    expect(screen.getByText("Sent, attempt 2")).toBeTruthy();
    expect(screen.getByText("Undo")).toBeTruthy();
    expect(screen.getByText("Next climb")).toBeTruthy();
    expect(screen.getByText("Finish")).toBeTruthy();
  });

  it("picks up a project and shows the chain when it goes", async () => {
    writeStoredDraft(liveSessionStorage, tallyDraft(new Date(), { gymId: "spot" }), new Date());
    await renderScreen();
    await fireEvent.press(screen.getByLabelText("Attempt, Pinch Me"));
    await fireEvent.press(screen.getByLabelText("Sent"));
    expect(screen.getByText("Pinch Me · 5 attempts over 2 sessions")).toBeTruthy();
    expect(screen.getByText("Sent today")).toBeTruthy();
    await fireEvent.press(screen.getByText("Keep climbing"));
    expect(screen.queryByText("Sent today")).toBeNull();
  });

  it("finishes on a page with an RPE row, and saves", async () => {
    const draft = tallyDraft(new Date(), { gymId: "spot" });
    writeStoredDraft(
      liveSessionStorage,
      {
        ...draft,
        climbs: [
          {
            ...jest
              .requireActual<typeof LogSession>("@sendtally/features/log-session")
              .newClimb("1", "v"),
            grade: "V5",
            kind: "send",
            style: "flash",
            tries: 1,
          },
        ],
      },
      new Date()
    );
    mockOnline = false;
    await renderScreen();
    await fireEvent.press(screen.getByText("Finish"));
    expect(screen.getByText("Back to session")).toBeTruthy();
    expect(screen.getByText(/You're offline/)).toBeTruthy();
    await fireEvent.press(screen.getByLabelText("RPE 7"));
    await fireEvent.press(screen.getByText("Save"));
    expect(mockSave).toHaveBeenCalledWith(expect.objectContaining({ rpe: 7 }), undefined);
    expect(router.replace).toHaveBeenCalledWith({
      pathname: "/session/[fingerprint]",
      params: { fingerprint: "manual-new" },
    });
  });

  it("asks about a session left open for hours", async () => {
    const draft = tallyDraft(new Date(Date.now() - 5 * 3_600_000), { gymId: "spot" });
    const newClimb = jest.requireActual<typeof LogSession>(
      "@sendtally/features/log-session"
    ).newClimb;
    writeStoredDraft(
      liveSessionStorage,
      { ...draft, climbs: [{ ...newClimb("1", "v"), grade: "V3", kind: "send", tries: 1 }] },
      new Date(Date.now() - 4 * 3_600_000)
    );
    await renderScreen();
    expect(screen.getByText(/is still open/)).toBeTruthy();
    await fireEvent.press(screen.getByText("Keep climbing"));
    expect(screen.queryByText(/is still open/)).toBeNull();
    expect(screen.getByText("Flash")).toBeTruthy();
  });
});
