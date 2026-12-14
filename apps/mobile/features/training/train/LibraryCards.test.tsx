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
});
