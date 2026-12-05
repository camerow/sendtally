import React from "react";
import { rowDragLayout, type RowBox, type RowDragLayout } from "./lineDrag";

type Held = { from: number; dy: number; boxes: readonly RowBox[] };

export type RowDragControls = {
  /** Each row's offset from its place while a row is held; null when none is. */
  layout: RowDragLayout | null;
  /** The row held, or null. */
  held: number | null;
  /** Picks up the row at `from`, the rows as laid out when it was picked up. */
  start: (from: number, boxes: readonly RowBox[]) => void;
  /** The held row has travelled `dy` from where it was picked up. */
  update: (dy: number) => void;
  /** Lets go: the row moves to where it was dropped. */
  drop: () => void;
  /** Lets go without moving anything. */
  cancel: () => void;
};

/** One row of a list dragged to a new place; the platform measures the rows and moves the pointer. */
export function useRowDrag(onMove: (from: number, to: number) => void): RowDragControls {
  const [held, setHeld] = React.useState<Held | null>(null);
  const current = React.useRef<Held | null>(null);
  const hold = (next: Held | null): void => {
    current.current = next;
    setHeld(next);
  };
  return {
    layout: held === null ? null : rowDragLayout(held.boxes, held),
    held: held?.from ?? null,
    start: (from, boxes) => hold({ from, dy: 0, boxes }),
    update: (dy) => {
      if (current.current !== null) hold({ ...current.current, dy });
    },
    drop: () => {
      const was = current.current;
      hold(null);
      if (was === null) return;
      const { to } = rowDragLayout(was.boxes, was);
      if (to !== was.from) onMove(was.from, to);
    },
    cancel: () => hold(null),
  };
}
