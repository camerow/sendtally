import { describe, expect, it, jest } from "@jest/globals";
import { fireEvent, screen } from "@testing-library/react-native";
import { router } from "expo-router";
import React from "react";
import { hangData, renderWithHang } from "../data/renderWithHang";
import { LibraryCards } from "./LibraryCards";

jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("../../billing/useBilling", () => ({
  useBilling: () => ({ membership: { access: false } }),
}));
jest.mock("../planning/useNewBlock", () => ({ useNewBlock: () => jest.fn() }));

describe("Library cards", () => {
  it("draws blocks, workouts and exercises as three cards, each opening its list, with a plus locked past the trial", async () => {
    await renderWithHang(<LibraryCards />, hangData());
    for (const [title, path] of [
      ["Training blocks", "/train/blocks"],
      ["Workouts", "/train/workouts"],
      ["Exercises", "/train/exercises"],
    ] as const) {
      await fireEvent.press(screen.getByLabelText(title));
      expect(router.push).toHaveBeenLastCalledWith(path);
    }
    for (const row of ["New block", "New workout", "New exercise"])
      expect(screen.getByLabelText(`${row}, members only`)).toBeTruthy();
    await fireEvent.press(screen.getByLabelText("New workout, members only"));
    expect(router.push).toHaveBeenLastCalledWith({
      pathname: "/membership",
      params: { source: "create" },
    });
  });

  it("lists the blocks there are when none is running or upcoming, never No blocks yet", async () => {
    await renderWithHang(<LibraryCards />, hangData(), {
      plan: {
        blocks: [
          { id: "t1", name: "Base to peak", description: "", start: null, weeks: 6, focus: null },
          {
            id: "b0",
            name: "Old base",
            description: "",
            start: "2020-08-03",
            weeks: 4,
            focus: null,
          },
        ],
        memberships: [],
        weekChanges: [],
        planChanges: [],
        membershipDays: [],
      },
    });
    expect(screen.queryByText("No blocks yet.")).toBeNull();
    expect(screen.getByText("Base to peak")).toBeTruthy();
    expect(screen.getByText("Old base")).toBeTruthy();
  });
});
