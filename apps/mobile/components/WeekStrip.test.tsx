import { describe, expect, it, jest } from "@jest/globals";
import { fireEvent, render, screen } from "@testing-library/react-native";
import React from "react";
import { WeekStrip } from "./WeekStrip";
import type { StripDay } from "./types";

const days: StripDay[] = [
  "2026-09-28",
  "2026-09-29",
  "2026-09-30",
  "2026-10-01",
  "2026-10-02",
  "2026-10-03",
  "2026-10-04",
].map((date, i) => ({
  date,
  disc: i === 0 ? { kind: "done", rpe: 8 } : i === 1 ? { kind: "planned" } : { kind: "rest" },
  today: i === 1,
  label: `day ${date}`,
}));

describe("WeekStrip", () => {
  it("draws seven days, Monday first, each with its mark, and opens the one pressed", async () => {
    const onPress = jest.fn();
    await render(<WeekStrip days={days} onPress={onPress} heading="This week" />);
    expect(screen.getByText("This week")).toBeTruthy();
    expect(screen.getByText("8")).toBeTruthy();
    expect(screen.getAllByRole("button")).toHaveLength(7);
    await fireEvent.press(screen.getByLabelText("day 2026-09-30"));
    expect(onPress).toHaveBeenCalledWith("2026-09-30");
  });

  it("steps a week either way from the arrows beside its heading", async () => {
    const onStep = jest.fn();
    await render(<WeekStrip days={days} heading="Next week" onStep={onStep} />);
    await fireEvent.press(screen.getByLabelText("Previous week"));
    await fireEvent.press(screen.getByLabelText("Next week"));
    expect(onStep.mock.calls).toEqual([[-1], [1]]);
  });

  it("only shows the days when nothing opens them", async () => {
    await render(<WeekStrip days={days} onDark />);
    expect(screen.queryAllByRole("button")).toHaveLength(0);
    expect(screen.getByLabelText("day 2026-09-28")).toBeTruthy();
  });
});
