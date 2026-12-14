import { describe, expect, it, jest } from "@jest/globals";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { router } from "expo-router";
import React from "react";
import { Alert, type AlertButton } from "react-native";
import { ClimbDetailScreen } from "./ClimbDetailScreen";

const mockSaveNote = jest.fn();
const mockDeleteNote = jest.fn();

const mockProject = false;
const mockRemove = jest.fn();
jest.mock("expo-router", () => ({
  router: { canGoBack: () => true, push: jest.fn(), replace: jest.fn(), back: jest.fn() },
}));
jest.mock("expo-crypto", () => ({ randomUUID: () => "n-new" }));
jest.mock("../../lib/api", () => ({ useApi: () => undefined }));
jest.mock("../../components/BackButton", () => ({ BackButton: () => null }));
jest.mock("../../components/Sheet", () => ({
  Sheet: ({ visible, children }: { visible: boolean; children: React.ReactNode }) =>
    visible ? children : null,
}));
jest.mock("@sendtally/features/settings", () => ({
  useDisplayScales: () => ({ boulder: "v", route: "yds" }),
}));
const mockAttempt = jest.fn();
jest.mock("../live-session/attemptProject", () => ({
  attemptProject: (id: string) => mockAttempt(id),
}));
let mockSentAt: string | null = null;
jest.mock("@sendtally/features/climbs", () => ({
  ...jest.requireActual<object>("@sendtally/features/climbs"),
  useClimbs: () => ({
    state: {
      status: "ready",
      data: {
        climbs: [],
        activities: [],
        sessions: [
          {
            fingerprint: "s1",
            start_at: "2026-11-20T18:00:00.000Z",
            climbs: [{ name: "The Arete", kind: "attempt", tries: 2 }],
          },
          {
            fingerprint: "s2",
            start_at: "2026-12-02T18:00:00.000Z",
            climbs: [{ name: "The Arete", kind: "attempt", tries: 3 }],
          },
        ],
      },
    },
  }),
  useClimb: () => ({
    state: {
      status: "ready",
      data: {
        climb: {
          id: "c1",
          slug: "the-arete",
          name: "The Arete",
          grade: { scale: "v", value: 5 },
          area: { id: "a1", name: "The Depot" },
          sent_at: mockSentAt,
        },
        vm: {
          id: "c1",
          name: "The Arete",
          title: "The Arete, V5",
          meta: "The Depot · first tried 2 Sep",
          project: mockProject,
          days: "6",
          tries: "23",
          best: "Flash",
          sessions: [],
          notes: [
            { id: "n1", source: "page", day: "2026-10-30", dateLabel: "Oct 30", note: "Toe hook" },
            {
              id: "manual-9",
              source: "session",
              day: "2026-10-12",
              dateLabel: "Oct 12",
              note: "Wet top out",
            },
          ],
        },
      },
    },
    saveNote: mockSaveNote,
    deleteNote: mockDeleteNote,
    remove: mockRemove,
  }),
}));

describe("Climb detail", () => {
  it("deletes the climb from the last row of its ··· menu, once confirmed", async () => {
    const alert = jest.spyOn(Alert, "alert").mockImplementation(() => undefined);
    await render(<ClimbDetailScreen id="c1" />);
    await fireEvent.press(screen.getByLabelText("More"));
    expect(screen.queryByText("Its sessions stay as logged")).toBeNull();
    await fireEvent.press(screen.getByText("Delete climb"));
    expect(alert.mock.calls[0]?.slice(0, 2)).toEqual([
      "Delete climb",
      "Delete The Arete? Its sessions stay as logged.",
    ]);
    expect(mockRemove).not.toHaveBeenCalled();
    const buttons = (alert.mock.calls[0]?.[2] ?? []) as AlertButton[];
    await act(async () => buttons.find((b) => b.style === "destructive")?.onPress?.());
    expect(mockRemove).toHaveBeenCalled();
    alert.mockRestore();
  });

  it("leads with its grade, place, name and attempts per session as a chain", async () => {
    await render(<ClimbDetailScreen id="c1" />);
    expect(screen.getByText("V5")).toBeTruthy();
    expect(screen.getByText("The Depot")).toBeTruthy();
    expect(screen.getByText("The Arete")).toBeTruthy();
    expect(screen.getByText("Attempts per session")).toBeTruthy();
    expect(screen.getByText("Next")).toBeTruthy();
    expect(screen.getByLabelText("Attempts per session: Nov 20 2, Dec 2 3")).toBeTruthy();
  });

  it("attempts it today, which starts or joins a live session", async () => {
    await render(<ClimbDetailScreen id="c1" />);
    await fireEvent.press(screen.getByText("Attempt today"));
    expect(mockAttempt).toHaveBeenCalledWith("c1");
  });

  it("offers no Attempt today once sent", async () => {
    mockSentAt = "2026-12-07T18:00:00.000Z";
    await render(<ClimbDetailScreen id="c1" />);
    expect(screen.queryByText("Attempt today")).toBeNull();
    expect(screen.queryByText("Next")).toBeNull();
    mockSentAt = null;
  });

  it("opens its history from the History button", async () => {
    await render(<ClimbDetailScreen id="c1" />);
    await fireEvent.press(screen.getByText("History"));
    expect(router.push).toHaveBeenCalledWith({
      pathname: "/climb/[id]/history",
      params: { id: "c1" },
    });
  });

  it("edits the climb itself from the bar", async () => {
    await render(<ClimbDetailScreen id="c1" />);
    expect(screen.queryByText("Edit")).toBeNull();
    await fireEvent.press(screen.getByLabelText("More"));
    await fireEvent.press(screen.getByText("Edit climb"));
    expect(router.push).toHaveBeenCalledWith({
      pathname: "/climb/log",
      params: { climbId: "c1", edit: "1" },
    });
  });

  it("keeps its beta notes below, the only place to add one", async () => {
    await render(<ClimbDetailScreen id="c1" />);
    expect(screen.getByText("Beta notes")).toBeTruthy();
    expect(screen.getAllByLabelText("Add a note")).toHaveLength(1);
  });

  it("adds a dated note to the climb from the + beside Notes", async () => {
    await render(<ClimbDetailScreen id="c1" />);
    expect(screen.queryByText("Add a note")).toBeNull();
    await fireEvent.press(screen.getByLabelText("Add a note"));
    await fireEvent.changeText(
      screen.getByPlaceholderText("What happened, what to try next"),
      "Heel on the left"
    );
    await fireEvent.press(screen.getByText("Save"));
    expect(mockSaveNote).toHaveBeenCalledWith({
      day: expect.any(String),
      note: "Heel on the left",
    });
  });

  it("lists a note under Notes, and rewrites or deletes it there", async () => {
    await render(<ClimbDetailScreen id="c1" />);
    await fireEvent.press(screen.getByText("Toe hook"));
    await fireEvent.changeText(screen.getByDisplayValue("Toe hook"), "Toe hook right");
    await fireEvent.press(screen.getByText("Save"));
    expect(mockSaveNote).toHaveBeenCalledWith({
      id: "n1",
      source: "page",
      day: "2026-10-30",
      note: "Toe hook right",
    });

    jest
      .spyOn(Alert, "alert")
      .mockImplementation((_title, _body, buttons?: AlertButton[]) =>
        buttons?.find((b) => b.style === "destructive")?.onPress?.()
      );
    await fireEvent.press(screen.getByText("Toe hook"));
    await fireEvent.press(screen.getByText("Delete note"));
    expect(mockDeleteNote).toHaveBeenCalledWith(
      expect.objectContaining({ id: "n1", source: "page" })
    );
  });

  it("edits a note written in a session from the same sheet, rewritten on that session", async () => {
    await render(<ClimbDetailScreen id="c1" />);
    await fireEvent.press(screen.getByText("Wet top out"));
    expect(screen.getByText("Edit note")).toBeTruthy();
    await fireEvent.changeText(screen.getByDisplayValue("Wet top out"), "Wet top out, dry by 2");
    await fireEvent.press(screen.getByText("Save"));
    expect(mockSaveNote).toHaveBeenCalledWith({
      id: "manual-9",
      source: "session",
      day: "2026-10-12",
      note: "Wet top out, dry by 2",
    });
  });
});
