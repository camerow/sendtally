import { describe, expect, it } from "vitest";
import { rowDragLayout } from "./lineDrag";

const rows = [0, 52, 104, 156].map((top) => ({ top, height: 44 }));

describe("dragging a row", () => {
  it("stays put until its middle passes a neighbour's", () => {
    expect(rowDragLayout(rows, { from: 0, dy: 20 })).toEqual({ to: 0, offsets: [20, 0, 0, 0] });
  });

  it("passes rows below, which slide up by its height and the gap", () => {
    expect(rowDragLayout(rows, { from: 0, dy: 110 })).toEqual({
      to: 2,
      offsets: [110, -52, -52, 0],
    });
  });

  it("passes rows above, which slide down", () => {
    expect(rowDragLayout(rows, { from: 3, dy: -110 })).toEqual({
      to: 1,
      offsets: [0, 52, 52, -110],
    });
  });

  it("stops at the first and last place", () => {
    expect(rowDragLayout(rows, { from: 1, dy: 900 })).toEqual({
      to: 3,
      offsets: [0, 104, -52, -52],
    });
    expect(rowDragLayout(rows, { from: 1, dy: -900 })).toEqual({
      to: 0,
      offsets: [52, -52, 0, 0],
    });
  });

  it("leaves a list it cannot read alone", () => {
    expect(rowDragLayout([], { from: 0, dy: 30 })).toEqual({ to: 0, offsets: [] });
  });
});
