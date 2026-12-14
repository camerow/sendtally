import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { act, fireEvent, screen } from "@testing-library/react-native";
import { router } from "expo-router";
import React from "react";
import { Alert, type AlertButton } from "react-native";
import { ApiError, type ActivityRecord, type WorkoutRecord } from "@sendtally/api-client";
import { setLibrary } from "@sendtally/features/library";
import { TEST_LIBRARY } from "@sendtally/features/library/testing";
import { anExercise, renderWithHang, hangData } from "../data/renderWithHang";
import { ExerciseEditorScreen } from "./ExerciseEditorScreen";
import { ExerciseScreen } from "./ExerciseScreen";

const mockApi = {
  saveExercise: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
  mergeExercise: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
  removeExercise: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
  saveWorkout: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
  saveMembership: jest.fn<(...args: unknown[]) => Promise<unknown>>(),
};

jest.mock("../../../lib/api", () => ({ useApi: () => mockApi }));
jest.mock("@sendtally/features/activities", () => ({
  ...jest.requireActual<object>("@sendtally/features/activities"),
  useWeightUnit: () => "kg",
}));
jest.mock("../../../components/Sheet", () => ({
  Sheet: ({ visible, children }: { visible: boolean; children: React.ReactNode }) =>
    visible ? children : null,
}));
jest.mock("expo-crypto", () => ({ randomUUID: () => "new" }));
let mockAccess: boolean | null = null;
jest.mock("../../billing/useBilling", () => ({
  useBilling: () => (mockAccess === null ? null : { membership: { access: mockAccess } }),
}));
jest.mock("expo-router", () => ({
  router: { canGoBack: () => true, push: jest.fn(), replace: jest.fn(), back: jest.fn() },
}));

const exercises = [
  anExercise("e1", "Back squat", "strength"),
  anExercise("e2", "Squat", "strength"),
];

const legs: WorkoutRecord = {
  id: "legs",
  kind: "strength",
  name: "Gym, legs",
  description: "",
  minutes: 50,
  targetRpe: null,
  items: [{ exercise: "back squat", doses: [{ sets: 5, reps: 5 }] }],
  exerciseRestS: 180,
  focus: null,
  updatedAt: "t",
};

const squatted: ActivityRecord = {
  id: "a1",
  kind: "strength",
  title: "Legs",
  date: "2026-09-22",
  startTime: null,
  minutes: 50,
  rpe: 7,
  notes: null,
  workoutId: "legs",
  membershipId: null,
  week: null,
  focus: null,
  done: [{ item: 0, exercise: "Back squat", sets: [{ reps: 5, weightKg: 100 }] }],
  stravaActivityId: null,
  postedAt: null,
  postState: null,
  postError: null,
};

const world = { exercises, workouts: [legs], activities: [squatted] };

const plan = {
  blocks: [{ id: "b1", name: "Winter base", start: null, weeks: 4, focus: null, description: "" }],
  memberships: [],
  weekChanges: [],
  planChanges: [],
  membershipDays: [],
};

const press = async (title: string): Promise<void> => {
  const calls = jest.mocked(Alert.alert).mock.calls;
  const buttons = (calls[calls.length - 1]?.[2] ?? []) as AlertButton[];
  const button = buttons.find((b) => b.text === title);
  expect(button).toBeDefined();
  await act(async () => button?.onPress?.());
};

const edit = async (): Promise<void> => {
  await fireEvent.press(screen.getByText("Edit"));
  expect(router.push).toHaveBeenLastCalledWith({
    pathname: "/exercise/edit",
    params: { id: "e1", kind: "strength" },
  });
  await renderWithHang(<ExerciseEditorScreen kind="strength" id="e1" />, hangData(), world);
};

beforeEach(() => {
  mockAccess = null;
  jest.clearAllMocks();
  jest.spyOn(Alert, "alert").mockImplementation(() => undefined);
});

describe("exercise screen", () => {
  it("opens a built-in by its id, or the user's own copy once they have one", async () => {
    await renderWithHang(<ExerciseScreen id="pullUps" />, hangData(), { exercises: [] });
    expect(screen.getByText("Pull-ups")).toBeTruthy();
    expect(screen.getByText(/Nothing logged yet/)).toBeTruthy();
    expect(screen.queryByText("Edit")).toBeNull();

    await renderWithHang(<ExerciseScreen id="pullUps" />, hangData(), {
      exercises: [anExercise("e9", "Weighted pull-ups", "strength", { builtIn: "pullUps" })],
    });
    expect(screen.getByText("Edit")).toBeTruthy();
  });

  it("shows the library's description on a built-in, and on the user's own copy of one", async () => {
    const library = {
      ...TEST_LIBRARY,
      exercises: TEST_LIBRARY.exercises.map((e) =>
        e.id === "pullUps" ? { ...e, description: "Shoulders down first." } : e
      ),
    };
    await renderWithHang(<ExerciseScreen id="pullUps" />, hangData(), { exercises: [], library });
    expect(screen.getByText("Shoulders down first.")).toBeTruthy();

    await renderWithHang(<ExerciseScreen id="pullUps" />, hangData(), {
      exercises: [
        anExercise("e9", "Pull-ups", "strength", { builtIn: "pullUps", description: "Stale" }),
      ],
      library,
    });
    expect(screen.getByText("Shoulders down first.")).toBeTruthy();
    expect(screen.queryByText("Stale")).toBeNull();
    setLibrary(TEST_LIBRARY);
  });

  it("shows its best set in the hero, its last session and the workouts that use it, with History behind its button", async () => {
    await renderWithHang(<ExerciseScreen id="e1" />, hangData(), world);
    expect(screen.getByText(/^Best /)).toBeTruthy();
    expect(screen.getByText("Last session")).toBeTruthy();
    expect(screen.getByText("In these workouts")).toBeTruthy();
    await fireEvent.press(screen.getByText("History"));
    expect(router.push).toHaveBeenCalledWith({
      pathname: "/exercise/history",
      params: { id: "e1", name: "Back squat" },
    });
    await fireEvent.press(screen.getByText("Gym, legs"));
    expect(router.push).toHaveBeenCalledWith({
      pathname: "/workout/[id]",
      params: { id: "legs" },
    });
  });

  it("offers to merge when a rename takes another exercise's name", async () => {
    mockApi.saveExercise.mockRejectedValue(
      new ApiError(409, "name taken", { exercise: exercises[1] })
    );
    mockApi.mergeExercise.mockResolvedValue({ exercise: exercises[1] });
    await renderWithHang(<ExerciseScreen id="e1" />, hangData(), world);
    await edit();
    await fireEvent.changeText(screen.getByLabelText("Name"), "squat");
    await fireEvent.press(screen.getByText("Save"));
    expect(mockApi.saveExercise).toHaveBeenCalledWith("e1", {
      name: "squat",
      kind: "strength",
      measure: "repsWeight",
      eachSide: false,
      progress: null,
      description: "",
    });
    await act(async () => undefined);
    expect(Alert.alert).toHaveBeenLastCalledWith(
      "Merge Back squat into Squat?",
      "Every workout and log that names Back squat will name Squat instead.",
      expect.anything()
    );
    await press("Merge");
    await act(async () => undefined);
    expect(mockApi.mergeExercise).toHaveBeenCalledWith("e1", "e2");
    expect(router.replace).toHaveBeenCalledWith({
      pathname: "/exercise/[id]",
      params: { id: "e2" },
    });
  });

  it("warns before changing how a logged exercise is measured", async () => {
    mockApi.saveExercise.mockResolvedValue({ exercise: exercises[0] });
    await renderWithHang(<ExerciseScreen id="e1" />, hangData(), world);
    await edit();
    await fireEvent.press(screen.getByText("Time"));
    await fireEvent.press(screen.getByLabelText("Each side"));
    await fireEvent.press(screen.getByText("Save"));
    expect(mockApi.saveExercise).not.toHaveBeenCalled();
    expect(Alert.alert).toHaveBeenLastCalledWith(
      "Change how Back squat is measured?",
      "Sets you logged keep their numbers. New sets ask for the new fields.",
      expect.anything()
    );
    await press("Change");
    expect(mockApi.saveExercise).toHaveBeenCalledWith("e1", {
      name: "Back squat",
      kind: "strength",
      measure: "seconds",
      eachSide: true,
      progress: null,
      description: "",
    });
  });

  it("archives an exercise in use and deletes one nothing uses, asking first, then goes back", async () => {
    mockApi.removeExercise.mockResolvedValue({ removed: "archived" });
    await renderWithHang(<ExerciseScreen id="e1" />, hangData(), world);
    await fireEvent.press(screen.getByLabelText("More"));
    expect(screen.getByText("Merge into…")).toBeTruthy();
    await fireEvent.press(screen.getByText("Archive"));
    expect(router.back).not.toHaveBeenCalled();
    expect(Alert.alert).toHaveBeenLastCalledWith(
      "Archive Back squat?",
      "It leaves the picker and Exercises but keeps its history. Making it again brings it back.",
      expect.anything()
    );
    await press("Archive");
    expect(mockApi.removeExercise).toHaveBeenCalledWith("e1");
    expect(router.back).toHaveBeenCalled();

    await renderWithHang(<ExerciseScreen id="e2" />, hangData(), world);
    await fireEvent.press(screen.getByLabelText("More"));
    await fireEvent.press(screen.getByText("Delete"));
    expect(Alert.alert).toHaveBeenLastCalledWith(
      "Delete Squat?",
      "Nothing uses it, so it goes for good.",
      expect.anything()
    );
  });

  it("adds itself to the end of one of the user's workouts from ···, then says where it went", async () => {
    mockApi.saveWorkout.mockResolvedValue({ workout: legs });
    await renderWithHang(<ExerciseScreen id="e2" />, hangData(), world);
    await fireEvent.press(screen.getByLabelText("More"));
    await fireEvent.press(screen.getByText("Add to workout"));
    await fireEvent.press(screen.getByRole("radio", { name: "Gym, legs" }));
    await act(async () => undefined);
    expect(mockApi.saveWorkout).toHaveBeenCalledWith(
      "legs",
      expect.objectContaining({
        items: [
          expect.objectContaining({ exercise: "back squat" }),
          expect.objectContaining({ exercise: "Squat", doses: [expect.anything()] }),
        ],
      })
    );
    expect(screen.getByText("Added to Gym, legs")).toBeTruthy();
    await fireEvent.press(screen.getByText("View"));
    expect(router.push).toHaveBeenLastCalledWith({
      pathname: "/workout/[id]",
      params: { id: "legs" },
    });
  });

  it("shows a workout that already has it as checked, and adds nothing on a tap", async () => {
    await renderWithHang(<ExerciseScreen id="e1" />, hangData(), world);
    await fireEvent.press(screen.getByLabelText("More"));
    await fireEvent.press(screen.getByText("Add to workout"));
    const row = screen.getByRole("radio", { name: "Gym, legs" });
    expect(row.props.accessibilityState).toEqual({ checked: true });
    await fireEvent.press(row);
    expect(mockApi.saveWorkout).not.toHaveBeenCalled();
  });

  it("offers Add to block and Schedule after Add to workout", async () => {
    await renderWithHang(<ExerciseScreen id="e2" />, hangData(), { ...world, plan });
    await fireEvent.press(screen.getByLabelText("More"));
    for (const title of ["Add to workout", "Add to block", "Schedule", "Merge into…"])
      expect(screen.getByText(title)).toBeTruthy();
    await fireEvent.press(screen.getByText("Schedule"));
    expect(router.push).toHaveBeenLastCalledWith({
      pathname: "/plan/schedule",
      params: { exerciseId: "e2" },
    });
  });

  it("adds itself to a block as a workout of it alone, saying where it went", async () => {
    mockApi.saveWorkout.mockResolvedValue({});
    mockApi.saveMembership.mockResolvedValue({});
    await renderWithHang(<ExerciseScreen id="e2" />, hangData(), { ...world, plan });
    await fireEvent.press(screen.getByLabelText("More"));
    await fireEvent.press(screen.getByText("Add to block"));
    await fireEvent.press(screen.getByRole("radio", { name: /^Winter base/ }));
    await act(async () => undefined);
    expect(mockApi.saveWorkout).toHaveBeenCalledWith(
      "new",
      expect.objectContaining({
        name: "Squat",
        items: [expect.objectContaining({ exercise: "Squat" })],
      })
    );
    expect(mockApi.saveMembership).toHaveBeenCalledWith(
      expect.objectContaining({ workoutId: "new", blockId: "b1" })
    );
    expect(screen.getByText("Added to Winter base")).toBeTruthy();
  });

  it("gives a locked exercise's page way to Membership, and keeps a built-in's open with its add rows locked", async () => {
    mockAccess = false;
    await renderWithHang(<ExerciseScreen id="e1" />, hangData(), { exercises });
    expect(router.replace).toHaveBeenLastCalledWith({
      pathname: "/membership",
      params: { source: "exercise" },
    });
    expect(screen.queryByText("Back squat")).toBeNull();

    await renderWithHang(<ExerciseScreen id="pullUps" />, hangData(), { ...world, plan });
    await fireEvent.press(screen.getByLabelText("More"));
    await fireEvent.press(screen.getByLabelText("Add to workout, members only"));
    expect(router.push).toHaveBeenLastCalledWith({
      pathname: "/membership",
      params: { source: "exercise" },
    });
    await fireEvent.press(screen.getByLabelText("More"));
    expect(screen.getByLabelText("Add to block, members only")).toBeTruthy();
    expect(screen.getByText("Schedule")).toBeTruthy();
    expect(screen.queryByLabelText("Schedule, members only")).toBeNull();
  });
});
