import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { fireEvent, screen } from "@testing-library/react-native";
import { router } from "expo-router";
import React from "react";
import type { WorkoutRecord } from "@sendtally/api-client";
import { anExercise, renderWithHang, hangData } from "../data/renderWithHang";
import { ExerciseShelves } from "./ExerciseShelves";

jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
let mockAccess: boolean | null = null;
jest.mock("../../billing/useBilling", () => ({
  useBilling: () => (mockAccess === null ? null : { membership: { access: mockAccess } }),
}));
jest.mock("@sendtally/features/activities", () => ({
  ...jest.requireActual<object>("@sendtally/features/activities"),
  useWeightUnit: () => "kg",
}));

const workout = (id: string, kind: WorkoutRecord["kind"], exercise: string): WorkoutRecord => ({
  id,
  kind,
  name: id,
  description: "",
  minutes: null,
  targetRpe: null,
  items: [{ exercise, doses: [{ sets: 3 }] }],
  exerciseRestS: 0,
  focus: null,
  updatedAt: "t",
});

describe("exercise list", () => {
  beforeEach(() => {
    mockAccess = null;
  });

  it("lists every exercise flat with its category, the user's own tagged, and opens one", async () => {
    await renderWithHang(<ExerciseShelves />, hangData(), {
      exercises: [
        anExercise("e1", "Zercher carry", "strength"),
        anExercise("e2", "Pigeon", "mobility"),
        anExercise("e3", "Back squat", "strength", { builtIn: "backSquat" }),
      ],
      workouts: ["a", "b"].map((id) => workout(id, "strength", "Zercher carry")),
    });
    expect(screen.getByLabelText(/^Zercher carry, Strength/)).toBeTruthy();
    expect(screen.queryByText("Best set")).toBeNull();
    expect(screen.getAllByText("Yours")).toHaveLength(3);
    expect(screen.getByText("Back squat")).toBeTruthy();
    await fireEvent.press(screen.getByText("Pigeon"));
    expect(router.push).toHaveBeenCalledWith({ pathname: "/exercise/[id]", params: { id: "e2" } });
  });

  it("narrows by category chip and search, and offers to make what a search does not find", async () => {
    await renderWithHang(<ExerciseShelves />, hangData(), {
      exercises: [anExercise("e1", "Plank", "strength"), anExercise("e2", "Pigeon", "mobility")],
    });
    await fireEvent.press(screen.getByRole("button", { name: "Mobility" }));
    expect(screen.queryByText("Plank")).toBeNull();
    expect(screen.getByText("Pigeon")).toBeTruthy();
    await fireEvent.press(screen.getByRole("button", { name: "Yours" }));
    expect(screen.getByText("Plank")).toBeTruthy();
    expect(screen.queryByText("Back squat")).toBeNull();

    await fireEvent.press(screen.getByRole("button", { name: "Strength" }));
    await fireEvent.changeText(screen.getByLabelText("Search exercises"), "kettlebell swing");
    expect(screen.getByText('No exercise called "kettlebell swing"')).toBeTruthy();
    await fireEvent.press(screen.getByText('Create "kettlebell swing"'));
    expect(router.push).toHaveBeenLastCalledWith({
      pathname: "/exercise/edit",
      params: { kind: "strength", name: "kettlebell swing" },
    });
  });

  it("locks an exercise the user made past the trial, and leaves one picked from the built-ins open", async () => {
    mockAccess = false;
    await renderWithHang(<ExerciseShelves />, hangData(), {
      exercises: [
        anExercise("e1", "Zercher carry", "strength"),
        anExercise("e2", "Back squat", "strength", { builtIn: "backSquat" }),
      ],
    });
    await fireEvent.press(screen.getByLabelText("Zercher carry, members only"));
    expect(router.push).toHaveBeenLastCalledWith({
      pathname: "/membership",
      params: { source: "exercise" },
    });
    await fireEvent.press(screen.getByLabelText(/^Back squat, Strength/));
    expect(router.push).toHaveBeenLastCalledWith({
      pathname: "/exercise/[id]",
      params: { id: "e2" },
    });
  });
});
