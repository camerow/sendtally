import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { router } from "expo-router";
import React from "react";
import { Alert, Linking, type AlertButton } from "react-native";
import type * as ReactNative from "react-native";
import SessionDetailScreen from "../../app/session/[fingerprint]";

const mockSaveNote = jest.fn(async (..._args: unknown[]) => undefined);
const mockDeleteNote = jest.fn(async (_id: string) => undefined);
const mockApi = {};
const mockEntry = {
  id: "e1",
  kind: "journal",
  occurred_at: "2026-10-21",
  body: "Greasy",
  title: null,
};
const mockRemove = jest.fn<(fingerprint: string) => void>();
const mockReload = jest.fn(async () => undefined);
let mockState: unknown;
let mockStrava: unknown = null;
const mockRun = jest.fn();
const mockConnect = jest.fn();

jest.mock("expo-router", () => ({
  router: { canGoBack: () => true, push: jest.fn(), back: jest.fn(), replace: jest.fn() },
  useLocalSearchParams: () => ({ fingerprint: "manual-1" }),
}));
jest.mock("../../lib/api", () => ({ useApi: () => mockApi }));
jest.mock("../../lib/useSessions", () => ({
  useSessions: () => ({ save: jest.fn(), remove: mockRemove }),
}));
jest.mock("../../components/Sheet", () => ({
  Sheet: ({ visible, children }: { visible: boolean; children: React.ReactNode }) =>
    visible ? children : null,
}));
jest.mock("../settings/useStravaConnect", () => ({
  useStravaConnect: () => ({ connect: mockConnect, busy: false, error: null }),
}));
jest.mock("../journal/SessionJournal", () => ({
  SessionJournal: ({ onAdd, onOpen }: { onAdd: () => void; onOpen: (e: unknown) => void }) => {
    const { Pressable, Text } = jest.requireActual<typeof ReactNative>("react-native");
    return (
      <>
        <Pressable onPress={onAdd}>
          <Text>Add a note</Text>
        </Pressable>
        <Pressable onPress={() => onOpen(mockEntry)}>
          <Text>Greasy</Text>
        </Pressable>
      </>
    );
  },
}));
jest.mock("@react-native-community/datetimepicker", () => ({
  __esModule: true,
  default: () => null,
  DateTimePickerAndroid: { open: jest.fn() },
}));
jest.mock("@sendtally/features/session-detail", () => ({
  ...jest.requireActual<object>("@sendtally/features/session-detail"),
  useSessionDetail: () => ({
    state: mockState,
    filter: "all",
    setFilter: jest.fn(),
    sort: "order",
    setSort: jest.fn(),
    post: { busy: false, error: null, run: mockRun, refresh: jest.fn() },
    saveNote: mockSaveNote,
    deleteNote: mockDeleteNote,
    reload: mockReload,
  }),
}));

const ready = (): unknown => ({
  status: "ready",
  data: {
    vm: {
      name: "Tuesday night session",
      place: "The Depot",
      when: "Tue 21 Oct · 19:00 · 2h",
      rpe: 7,
      topSend: "V6",
      boardLabel: null,
      pyramid: [],
      editable: true,
      startDay: "2026-10-21",
      filterCounts: { all: 14, sent: 9, flash: 2, project: 5 },
    },
    climbs: [
      {
        n: 1,
        name: "Boulder",
        named: false,
        gradeLabel: "V3",
        result: "flash",
        attempts: 1,
        pill: "flash",
      },
      {
        n: 2,
        name: "Orange arete",
        named: true,
        gradeLabel: "V6",
        result: "sent",
        attempts: 3,
        pill: "sent",
      },
      {
        n: 3,
        name: "The Prow",
        named: true,
        gradeLabel: "V5",
        result: "project",
        attempts: 4,
        pill: "project",
      },
      {
        n: 4,
        name: "Green circuit laps",
        named: true,
        gradeLabel: "V2",
        result: "sent",
        attempts: 1,
        pill: "sent",
        endurance: { unit: "moves", target: 40, laps: [40, 40, 28] },
      },
    ],
    rows: [
      {
        id: "p",
        gradeLabel: "V5",
        name: "The Prow",
        count: 1,
        meta: "Stanage Popular · 4 tries",
        pill: { kind: "project", label: "Project" },
        n: 1,
        rank: 5,
        tries: 4,
      },
      {
        id: null,
        gradeLabel: "V4",
        name: "Boulder",
        count: 2,
        meta: "5 tries",
        pill: { kind: "sent", label: "Sent" },
        colour: "blue",
        n: 2,
        rank: 4,
        tries: 5,
      },
      {
        id: "g",
        gradeLabel: "V2",
        name: "Green circuit laps",
        count: 1,
        meta: "3 laps · 2 clean",
        pill: null,
        endurance: { unit: "moves", target: 40, laps: [40, 40, 28] },
        n: 3,
        rank: 2,
        tries: 1,
      },
    ],
    tags: [],
    entries: [],
    notes: null,
    strava: mockStrava,
  },
});

beforeEach(() => {
  jest.clearAllMocks();
  mockStrava = null;
  mockState = ready();
});

describe("Climbing session detail", () => {
  it("keeps Back while it fails to load, and retries", async () => {
    mockState = { status: "error", message: "Network down" };
    await render(<SessionDetailScreen />);
    expect(screen.getByText("Back")).toBeTruthy();
    expect(screen.getByText("Could not load this session.")).toBeTruthy();
    expect(screen.getByText("Network down")).toBeTruthy();
    await fireEvent.press(screen.getByText("Try again"));
    expect(mockReload).toHaveBeenCalled();
  });

  it("leads with when and where, its name, its RPE and its top send", async () => {
    await render(<SessionDetailScreen />);
    expect(screen.getByText("Tue 21 Oct · 19:00 · 2h · The Depot")).toBeTruthy();
    expect(screen.getByText("Tuesday night session")).toBeTruthy();
    expect(screen.getByText("RPE 7/10")).toBeTruthy();
    expect(screen.getAllByText("V6")).toHaveLength(2);
    expect(screen.getByText("Top send")).toBeTruthy();
    expect(screen.queryByText("Posted to Strava")).toBeNull();
  });

  it("shows a posted session with View under the climbs", async () => {
    mockStrava = { kind: "posted", url: "https://www.strava.com/activities/9", postedAt: null };
    mockState = ready();
    const open = jest.spyOn(Linking, "openURL").mockResolvedValue(true);
    await render(<SessionDetailScreen />);
    expect(screen.getByText("Posted to Strava")).toBeTruthy();
    await fireEvent.press(screen.getByText("View"));
    expect(open).toHaveBeenCalledWith("https://www.strava.com/activities/9");
  });

  it("puts a failed post in an amber banner with Retry, and in the menu", async () => {
    mockStrava = { kind: "failed", reason: "Rate limited" };
    mockState = ready();
    await render(<SessionDetailScreen />);
    expect(screen.getByText("Couldn't post to Strava. Nothing was posted twice.")).toBeTruthy();
    await fireEvent.press(screen.getByText("Retry"));
    expect(mockRun).toHaveBeenCalledTimes(1);
    await fireEvent.press(screen.getByLabelText("More"));
    await fireEvent.press(screen.getByText("Try posting again"));
    expect(mockRun).toHaveBeenCalledTimes(2);
  });

  it("connects Strava from the menu when it is not connected", async () => {
    mockStrava = { kind: "connect" };
    mockState = ready();
    await render(<SessionDetailScreen />);
    await fireEvent.press(screen.getByLabelText("More"));
    await fireEvent.press(screen.getByText("Connect Strava"));
    expect(mockConnect).toHaveBeenCalled();
  });

  it("lists every climb newest first, one row each, opening a climb with a page", async () => {
    await render(<SessionDetailScreen />);
    expect(screen.getByText("Climbs, newest first")).toBeTruthy();
    expect(
      screen.getAllByLabelText(/^V\d/).map((row) => row.props.accessibilityLabel as string)
    ).toEqual([
      "V2, Green circuit laps",
      "V5, The Prow, 4 attempts",
      "V6, Orange arete, Sent, attempt 3",
      "V3, Flash",
    ]);
    expect(screen.getByLabelText("V3, Flash")).toBeTruthy();
    expect(screen.getByText("Project")).toBeTruthy();
    expect(screen.getAllByText(/28/).length).toBeGreaterThan(0);
    await fireEvent.press(screen.getByText("The Prow"));
    expect(router.push).toHaveBeenCalledWith({ pathname: "/climb/[id]", params: { id: "p" } });
  });

  it("keeps a legacy board row read only, with Delete", async () => {
    const state = ready() as { data: { vm: Record<string, unknown> } };
    state.data.vm = { ...state.data.vm, editable: false, boardLabel: "Kilter Board" };
    mockState = state;
    const alert = jest.spyOn(Alert, "alert").mockImplementation(() => undefined);
    await render(<SessionDetailScreen />);
    expect(screen.getByText("Kilter Board · read only")).toBeTruthy();
    expect(screen.getByText(/can't be edited/)).toBeTruthy();
    await fireEvent.press(screen.getByLabelText("More"));
    expect(screen.queryByText("Edit session")).toBeNull();
    await fireEvent.press(screen.getByText("Delete session"));
    expect(alert).toHaveBeenCalled();
    alert.mockRestore();
  });

  it("writes a note in a sheet on the session's day, attached to the session", async () => {
    await render(<SessionDetailScreen />);
    await fireEvent.press(screen.getByText("Add a note"));
    await fireEvent.changeText(
      screen.getByPlaceholderText("What happened, what to try next"),
      "Cold and greasy"
    );
    await fireEvent.press(screen.getByText("Save"));
    expect(mockSaveNote).toHaveBeenCalledWith("2026-10-21", "Cold and greasy", undefined);
  });

  it("edits a note in the same sheet on a tap, and deletes it once confirmed", async () => {
    await render(<SessionDetailScreen />);
    await fireEvent.press(screen.getByText("Greasy"));
    expect(screen.getByText("Edit note")).toBeTruthy();
    await fireEvent.changeText(screen.getByDisplayValue("Greasy"), "Greasy, cold by 5");
    await fireEvent.press(screen.getByText("Save"));
    expect(mockSaveNote).toHaveBeenCalledWith("2026-10-21", "Greasy, cold by 5", mockEntry);

    const alert = jest
      .spyOn(Alert, "alert")
      .mockImplementation((_title, _body, buttons?: AlertButton[]) =>
        buttons?.find((b) => b.style === "destructive")?.onPress?.()
      );
    await fireEvent.press(screen.getByText("Greasy"));
    await fireEvent.press(screen.getByText("Delete note"));
    expect(mockDeleteNote).toHaveBeenCalledWith("e1");
    alert.mockRestore();
  });

  it("edits from the first row of the ··· menu, not the bar", async () => {
    await render(<SessionDetailScreen />);
    expect(screen.queryByText("Edit")).toBeNull();
    await fireEvent.press(screen.getByLabelText("More"));
    await fireEvent.press(screen.getByText("Edit session"));
    expect(router.push).toHaveBeenCalledWith("/session/manual-1/edit");
  });

  it("views a posted session on Strava from the menu, and says the activity stays there", async () => {
    mockStrava = { kind: "posted", url: "https://www.strava.com/activities/9", postedAt: null };
    mockState = ready();
    const open = jest.spyOn(Linking, "openURL").mockResolvedValue(true);
    await render(<SessionDetailScreen />);
    await fireEvent.press(screen.getByLabelText("More"));
    await fireEvent.press(screen.getByText("View on Strava"));
    expect(open).toHaveBeenCalledWith("https://www.strava.com/activities/9");
    const alert = jest.spyOn(Alert, "alert").mockImplementation(() => undefined);
    await fireEvent.press(screen.getByLabelText("More"));
    await fireEvent.press(screen.getByText("Delete session"));
    expect(alert.mock.calls[0]?.[1]).toBe("Removes it here; the Strava activity stays");
    alert.mockRestore();
  });

  it("deletes only once confirmed, then goes back", async () => {
    const alert = jest.spyOn(Alert, "alert").mockImplementation(() => undefined);
    await render(<SessionDetailScreen />);
    await fireEvent.press(screen.getByLabelText("More"));
    await fireEvent.press(screen.getByText("Delete session"));
    expect(alert.mock.calls[0]?.[0]).toBe("Delete session?");
    expect(mockRemove).not.toHaveBeenCalled();
    const buttons = (alert.mock.calls[0]?.[2] ?? []) as AlertButton[];
    await act(async () => buttons.find((b) => b.style === "destructive")?.onPress?.());
    expect(mockRemove).toHaveBeenCalledWith("manual-1");
    expect(router.back).toHaveBeenCalled();
    expect(router.replace).not.toHaveBeenCalled();
    alert.mockRestore();
  });
});
