import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { fireEvent, screen } from "@testing-library/react-native";
import { router } from "expo-router";
import React from "react";
import { Alert } from "react-native";
import type { WorkoutRecord } from "@sendtally/api-client";
import { hangData, renderWithHang } from "../data/renderWithHang";
import { CategoryScreen } from "./CategoryScreen";
import { WorkoutLibrary } from "./WorkoutLibrary";

jest.mock("expo-router", () => ({ router: { push: jest.fn(), back: jest.fn() } }));
let mockAccess: boolean | null = null;
jest.mock("../../billing/useBilling", () => ({
  useBilling: () => (mockAccess === null ? null : { membership: { access: mockAccess } }),
}));
jest.mock("../../../components/Sheet", () => {
  const { useEffect } = jest.requireActual<typeof React>("react");
  return {
    Sheet: function MockSheet({
      visible,
      onClose,
      children,
    }: {
      visible: boolean;
      onClose: () => void;
      children: React.ReactNode;
    }) {
      useEffect(() => {
        if (!visible) onClose();
      }, [visible, onClose]);
      return visible ? children : null;
    },
  };
});
const legs: WorkoutRecord = {
  id: "w1",
  kind: "strength",
  name: "Leg day",
  description: "",
  minutes: 45,
  targetRpe: null,
  items: [],
  exerciseRestS: 180,
  focus: "strength",
  updatedAt: "2026-10-01T00:00:00Z",
};
const show = (ui: React.ReactElement): Promise<unknown> =>
  renderWithHang(ui, hangData(), { workouts: [legs] });

describe("Workout library", () => {
  beforeEach(() => {
    mockAccess = null;
  });

  it("lists every workout flat with its category and length, the user's own tagged, and opens one", async () => {
    await show(<WorkoutLibrary />);
    expect(screen.getByLabelText(/^Leg day, Strength · 45/)).toBeTruthy();
    expect(screen.getAllByText("Yours")).toHaveLength(2);
    expect(screen.queryByLabelText("See all Strength")).toBeNull();
    await fireEvent.press(screen.getByText("Max hangs"));
    expect(router.push).toHaveBeenLastCalledWith({
      pathname: "/workout/[id]",
      params: { id: "max10" },
    });
  });

  it("narrows by category chip, and keeps a whole focus one link away", async () => {
    await show(<WorkoutLibrary />);
    await fireEvent.press(screen.getByRole("button", { name: "Yours" }));
    expect(screen.getByText("Leg day")).toBeTruthy();
    expect(screen.queryByText("Max hangs")).toBeNull();
    await fireEvent.press(screen.getByRole("button", { name: "Fingers" }));
    expect(screen.getByText("Max hangs")).toBeTruthy();
    expect(screen.queryByText("Leg day")).toBeNull();

    await show(<CategoryScreen focus="strength" />);
    expect(
      screen.getByText("Heavy efforts with long rests, like max hangs and big lifts.")
    ).toBeTruthy();
    expect(screen.getByText("Leg day")).toBeTruthy();
    await fireEvent.changeText(screen.getByLabelText("Search Strength"), "leg");
    expect(screen.queryByText("5x5 strength")).toBeNull();
  });

  it("lists only the matches while a search is typed", async () => {
    await show(<WorkoutLibrary />);
    await fireEvent.changeText(screen.getByLabelText("Search workouts"), "max");
    expect(screen.getByText("Max hangs")).toBeTruthy();
    expect(screen.queryByText("Leg day")).toBeNull();
  });

  it("locks the user's own workout past the trial, and leaves a built-in open", async () => {
    mockAccess = false;
    await show(<WorkoutLibrary />);
    await fireEvent.press(screen.getByLabelText("Leg day, members only"));
    expect(router.push).toHaveBeenLastCalledWith({
      pathname: "/membership",
      params: { source: "workout" },
    });
    await fireEvent.press(screen.getByText("Max hangs"));
    expect(router.push).toHaveBeenLastCalledWith({
      pathname: "/workout/[id]",
      params: { id: "max10" },
    });
  });

  it("offers Delete and nothing else on a long press of a locked workout", async () => {
    mockAccess = false;
    const alert = jest.spyOn(Alert, "alert").mockImplementation(() => undefined);
    await show(<WorkoutLibrary />);
    const row = screen.getByLabelText("Leg day, members only");
    expect(row.props.accessibilityActions).toEqual([
      { name: "longpress", label: "Delete workout" },
    ]);
    expect(screen.getByLabelText(/^Max hangs, /).props.accessibilityActions).toBeUndefined();
    await fireEvent(row, "longPress");
    expect(screen.getByText("Delete workout")).toBeTruthy();
    for (const other of ["Duplicate", "Add to block", "Edit", "Start", "Log it"])
      expect(screen.queryByText(other)).toBeNull();
    await fireEvent.press(screen.getByText("Delete workout"));
    expect(alert).toHaveBeenCalledWith(
      expect.stringContaining("Leg day"),
      expect.anything(),
      expect.anything()
    );
  });
});
