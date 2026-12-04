/** Where a row sits in its list as laid out, before any drag moves it. */
export type RowBox = { top: number; height: number };

/** A drag in progress: the row picked up and how far it has travelled. */
export type RowDrag = { from: number; dy: number };

/** Where a drag lands and how far each row is drawn from its place meanwhile. */
export type RowDragLayout = { to: number; offsets: number[] };

const middle = (b: RowBox): number => b.top + b.height / 2;

/**
 * A list of rows mid-drag: the dragged row follows the pointer, kept between the first and last
 * place, and passes a neighbour once its middle crosses that neighbour's; the rows it passes slide
 * the other way by its height and the gap, closing up behind it.
 */
export function rowDragLayout(boxes: readonly RowBox[], drag: RowDrag): RowDragLayout {
  const { from } = drag;
  const own = boxes[from];
  const first = boxes[0];
  const last = boxes[boxes.length - 1];
  if (own === undefined || first === undefined || last === undefined)
    return { to: from, offsets: boxes.map(() => 0) };
  const dy = Math.min(
    last.top + last.height - own.top - own.height,
    Math.max(first.top - own.top, drag.dy)
  );
  const at = middle(own) + dy;
  const to = boxes.reduce(
    (to, b, i) =>
      i > from && at >= middle(b) ? i : i < from && at <= middle(b) && i < to ? i : to,
    from
  );
  const next = boxes[from + 1] ?? boxes[from - 1];
  const gap =
    next === undefined
      ? 0
      : Math.abs(next.top - own.top) - (next.top > own.top ? own.height : next.height);
  const step = own.height + gap;
  const offsets = boxes.map((_, i) =>
    i === from ? dy : from < i && i <= to ? -step : to <= i && i < from ? step : 0
  );
  return { to, offsets };
}
