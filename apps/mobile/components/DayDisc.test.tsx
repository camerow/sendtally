import { describe, expect, it } from "@jest/globals";
import { render, screen } from "@testing-library/react-native";
import React from "react";
import { StyleSheet } from "react-native";
import { colors } from "@sendtally/design/tokens";
import { DayDisc } from "./DayDisc";

describe("DayDisc", () => {
  it("holds a done day's RPE, and draws no number for a day with nothing rated", async () => {
    await render(<DayDisc disc={{ kind: "done", rpe: 8 }} />);
    expect(screen.getByText("8")).toBeTruthy();
    await render(<DayDisc disc={{ kind: "done", rpe: null }} />);
    expect(screen.queryByText(/\d/)).toBeNull();
  });

  it("rings today in gunmetal, gold on a dark ground, and a missed day in dashed amber", async () => {
    const { toJSON } = await render(<DayDisc disc={{ kind: "missed" }} />);
    const missed = StyleSheet.flatten(
      (toJSON() as unknown as { props: { style: unknown } }).props.style
    );
    expect(missed).toMatchObject({ borderStyle: "dashed", borderColor: colors.amber });
    const today = await render(<DayDisc disc={{ kind: "planned" }} today />);
    const ringed = StyleSheet.flatten(
      (today.toJSON() as unknown as { props: { style: unknown } }).props.style
    );
    expect(ringed).toMatchObject({ borderColor: colors.gunmetal });
    const dark = await render(<DayDisc disc={{ kind: "planned" }} today onDark />);
    const gold = StyleSheet.flatten(
      (dark.toJSON() as unknown as { props: { style: unknown } }).props.style
    );
    expect(gold).toMatchObject({ borderColor: colors.gold });
  });

  it("fills today gold on a dark ground once it is done", async () => {
    const { toJSON } = await render(<DayDisc disc={{ kind: "done", rpe: 7 }} today onDark />);
    const done = StyleSheet.flatten(
      (toJSON() as unknown as { props: { style: unknown } }).props.style
    );
    expect(done).toMatchObject({ backgroundColor: colors.gold });
  });
});
