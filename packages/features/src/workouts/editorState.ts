import {
  CHECKLIST_NAME,
  MAX_GROUP_MEMBERS,
  joinsGroup,
  withGroupsSettled,
  type ItemGroup,
  MAX_CHECKLIST_LINE,
  MAX_CHECKLIST_LINES,
  defaultExerciseRestS,
  gripMeasureOf,
  gripsTogether,
  withItemIds,
  workoutKindOfItems,
  type Dose,
  type Item,
  type WorkoutKind,
} from "@sendtally/core/hang";
import { t } from "../i18n";
import type { EnduranceUnit } from "../log-session";
import type { Picked, WorkoutDraft } from "./types";
import { fingersMeasure, newDoseFor, type DoseMeasure } from "./doseFields";
import { unitMovedOrder } from "./unitMove";

export const MAX_DOSES = 10;

/** Whether an item's doses suit a grip's measure: both hang, or both pull the same way. */
const fitsGrip = (item: Item, measure?: DoseMeasure): boolean =>
  gripMeasureOf(item.doses[0] ?? { sets: 1 }) === fingersMeasure(measure);

/** Which items name grips; by default every item of a Fingers workout and none of any other. */
type IsGrip = (exercise: string) => boolean;
const byKind =
  (s: WorkoutDraft): IsGrip =>
  () =>
    s.kind === "hangboard";

/**
 * New items for what was picked, in order: a grip takes the doses of the last grip when they
 * are measured the same, anything else the dose its built-in starts at, else its measure's
 * starting dose. Grips stay one block, so a new grip lands after the last grip.
 */
export function withItemsAdded(
  s: WorkoutDraft,
  picked: readonly Picked[],
  newId: () => string,
  isGrip: IsGrip = byKind(s)
): WorkoutDraft {
  const last = s.items.filter((i) => isGrip(i.exercise)).at(-1);
  const items = picked.map(({ exercise, kind, measure, dose }): Item => ({
    id: newId(),
    exercise,
    doses:
      kind === "hangboard" && last !== undefined && fitsGrip(last, measure)
        ? last.doses.map((d) => ({ ...d }))
        : [dose === undefined ? newDoseFor(kind, measure) : { ...dose }],
  }));
  const grips = new Set(picked.filter((p) => p.kind === "hangboard").map((p) => p.exercise));
  return {
    ...s,
    items: gripsTogether([...s.items, ...items], (e) => grips.has(e) || isGrip(e)),
  };
}

/**
 * The draft with its kind read off its exercises (see `workoutKindOf`), an exercise the
 * library does not know yet counting as the kind it had. A rest between exercises left at the
 * old kind's default moves to the new one's.
 */
export function withDerivedKind(
  s: WorkoutDraft,
  kindIn: (exercise: string) => WorkoutKind | undefined
): WorkoutDraft {
  const kind = workoutKindOfItems(s.items, kindIn, s.kind);
  if (kind === s.kind) return s;
  const rest = s.exerciseRestS === defaultExerciseRestS(s.kind);
  return { ...s, kind, exerciseRestS: rest ? defaultExerciseRestS(kind) : s.exerciseRestS };
}

/**
 * Another exercise in the item's place, keeping its doses unless a grip is measured another
 * way, or a grip and an exercise trade places.
 */
export const withExerciseSwapped = (
  s: WorkoutDraft,
  at: number,
  { exercise, kind, measure }: Picked,
  isGrip: IsGrip = byKind(s),
  kindOf: KindOf = () => undefined
): WorkoutDraft =>
  settled(
    s,
    s.items.map((x, i) =>
      i !== at
        ? x
        : (kind === "hangboard" ? !isGrip(x.exercise) || !fitsGrip(x, measure) : isGrip(x.exercise))
          ? { ...x, exercise, doses: [newDoseFor(kind, measure)] }
          : { ...x, exercise }
    ),
    (e) => (e === exercise ? kind : kindOf(e))
  );

/** What the editor's picker is open for: adding, swapping the item at a place, or a superset. */
export type EditorPicking = "add" | { swap: number } | { group: string };

/** Whether the picker offers only what can be in a superset: adding to one, or swapping a member. */
export const pickingForSuperset = (s: WorkoutDraft, picking: EditorPicking): boolean =>
  picking !== "add" && ("group" in picking || s.items[picking.swap]?.group !== undefined);

/** A checklist at the end, its first line ready to type. */
export const withChecklistAdded = (s: WorkoutDraft, newId: () => string): WorkoutDraft => ({
  ...s,
  items: [
    ...s.items,
    { id: newId(), exercise: CHECKLIST_NAME, doses: [{ sets: 1 }], checklist: { lines: [""] } },
  ],
});

/** A checklist's lines as typed; saving trims them and drops blank ones. */
export const withChecklistLines = (item: Item, lines: readonly string[]): Item => ({
  ...item,
  checklist: { lines: [...lines] },
});

const linesOf = (item: Item): string[] => item.checklist?.lines ?? [""];

/** A line as typed, cut at the longest a line can be. */
export const withLineTyped = (item: Item, at: number, text: string): Item =>
  withChecklistLines(
    item,
    linesOf(item).map((l, n) => (n === at ? text.slice(0, MAX_CHECKLIST_LINE) : l))
  );

/** A blank line under the one at `at`, while the checklist has room for one. */
export const withLineAfter = (item: Item, at: number): Item => {
  const lines = linesOf(item);
  return lines.length >= MAX_CHECKLIST_LINES
    ? item
    : withChecklistLines(item, [...lines.slice(0, at + 1), "", ...lines.slice(at + 1)]);
};

/** The line at `from` taken out and put back in at `to`, the lines between closing up. */
export const withLineMoved = (item: Item, from: number, to: number): Item => {
  const lines = linesOf(item);
  const line = lines[from];
  if (line === undefined || to < 0 || to >= lines.length || to === from) return item;
  const rest = lines.filter((_, n) => n !== from);
  return withChecklistLines(item, [...rest.slice(0, to), line, ...rest.slice(to)]);
};

/** A checklist's typed lines trimmed, blank ones gone; null when none is left. */
const savedChecklist = (item: Item): Item | null => {
  if (item.checklist === undefined) return item;
  const lines = item.checklist.lines.map((l) => l.trim()).filter((l) => l !== "");
  return lines.length === 0 ? null : { ...item, checklist: { lines } };
};

export const withItem = (s: WorkoutDraft, at: number, item: Item): WorkoutDraft => ({
  ...s,
  items: s.items.map((x, i) => (i === at ? item : x)),
});

/** Every item with an id before anything moves, so a block's week changes follow their item. */
export const withEditorIds = (s: WorkoutDraft, newId: () => string): WorkoutDraft => ({
  ...s,
  items: withItemIds(s.items, newId),
});

/** The item at `from` swapped with its neighbour at `to`. */
export function withItemMoved(s: WorkoutDraft, from: number, to: number): WorkoutDraft {
  const a = s.items[from];
  const b = s.items[to];
  if (a === undefined || b === undefined) return s;
  return { ...s, items: s.items.map((x, i) => (i === from ? b : i === to ? a : x)) };
}

/** The rest after the item at `at`, before the next; it moves with that item. */
export const withRestAfter = (s: WorkoutDraft, at: number, seconds: number): WorkoutDraft => ({
  ...s,
  items: s.items.map((x, i) => (i === at ? { ...x, restAfterS: seconds } : x)),
});

export const withoutItem = (s: WorkoutDraft, at: number): WorkoutDraft => ({
  ...s,
  items: s.items.filter((_, i) => i !== at),
});

export const withDose = (item: Item, at: number, dose: Dose): Item => ({
  ...item,
  doses: item.doses.map((d, i) => (i === at ? dose : d)),
});

/** A dose's numbers without its name: a copy, or a dose no longer taking turns. */
const unnamed = ({ name: _, ...dose }: Dose): Dose => dose;

/** On: B starts as a copy of A. Off: only A is kept, unnamed. */
export function withAlternates(item: Item, on: boolean): Item {
  const [first = { sets: 1 }] = item.doses;
  if (!on) return { ...item, doses: [unnamed(first)] };
  return item.doses.length > 1 ? item : { ...item, doses: [first, unnamed(first)] };
}

/** One more dose, a copy of the last, taking its turn after the others. */
export function withDoseAdded(item: Item): Item {
  const last = item.doses[item.doses.length - 1];
  if (last === undefined || item.doses.length >= MAX_DOSES) return item;
  return { ...item, doses: [...item.doses, unnamed(last)] };
}

/** A dose's name, as typed; saving trims it. */
export const withDoseName = (item: Item, at: number, name: string): Item => {
  const dose = item.doses[at];
  return dose === undefined ? item : withDose(item, at, { ...unnamed(dose), name });
};

/** A dose's name trimmed, and none when that leaves nothing. */
function savedName(dose: Dose): Dose {
  const name = dose.name?.trim() ?? "";
  return name === "" ? unnamed(dose) : { ...dose, name };
}

/** The last dose dropped, while two are left to take turns. */
export const withoutLastDose = (item: Item): Item =>
  item.doses.length > 2 ? { ...item, doses: item.doses.slice(0, -1) } : item;

/** What a circuit's lap is, the same on every dose: moves, or a time on the wall. */
export const withLapUnit = (item: Item, unit: EnduranceUnit): Item => ({
  ...item,
  doses: item.doses.map(({ reps, onS, ...dose }) =>
    unit === "seconds" ? { ...dose, onS: onS ?? 240 } : { ...dose, reps: reps ?? 40 }
  ),
});

/** The rest between sets, the same on every dose; none at zero. */
export const withSetRest = (item: Item, seconds: number): Item => ({
  ...item,
  doses: item.doses.map(({ setRestS: _, ...dose }) =>
    seconds > 0 ? { ...dose, setRestS: seconds } : dose
  ),
});

/**
 * What saving writes: trimmed text, an untitled workout named, blank dose names dropped,
 * and unnamed exercises left out. Hangboard keeps no minutes: its time is counted from its items.
 */
export function draftOfEditor(s: WorkoutDraft): WorkoutDraft {
  return {
    ...s,
    minutes: s.kind === "hangboard" ? null : s.minutes,
    name: s.name.trim().slice(0, 80) || t("hang.untitledWorkout"),
    description: s.description.trim(),
    items: s.items
      .map((i) => ({ ...i, exercise: i.exercise.trim(), doses: i.doses.map(savedName) }))
      .flatMap((i) => {
        const kept = savedChecklist(i);
        return kept === null || kept.exercise === "" ? [] : [kept];
      }),
  };
}

const DEFAULT_REST_BETWEEN_S = 30;
const DEFAULT_REST_ROUND_S = 120;
/** How an exercise is filed, which says whether it can be in a superset (see `joinsGroup`). */
type KindOf = (exercise: string) => WorkoutKind | undefined;

const settled = (s: WorkoutDraft, items: Item[], kindOf: KindOf): WorkoutDraft => ({
  ...s,
  items: withGroupsSettled(items, kindOf),
});

/**
 * Whether the gap below the item at `at` offers "Superset with next": the item ends its superset,
 * or has none, and it and the next can both be in one. The server keeps what this offers.
 */
export function canSupersetWithNext(s: WorkoutDraft, at: number, kindOf: KindOf): boolean {
  const item = s.items[at];
  const next = s.items[at + 1];
  if (item === undefined || next === undefined || next.group !== undefined) return false;
  if (item.group !== undefined && !canAddToGroup(s, item.group.id)) return false;
  return joinsGroup(item, kindOf) && joinsGroup(next, kindOf);
}

const membersOf = (s: WorkoutDraft, id: string): number[] =>
  s.items.flatMap((x, i) => (x.group?.id === id ? [i] : []));

/** Whether a superset has room for one more member. */
export const canAddToGroup = (s: WorkoutDraft, id: string): boolean =>
  membersOf(s, id).length < MAX_GROUP_MEMBERS;

/**
 * The item at `at` one place up or down: a plain card past the whole superset beside it, a
 * superset (`whole`) as one block, a member only within its superset; the same draft when it
 * cannot move.
 */
export function withEditorMoved(
  s: WorkoutDraft,
  at: number,
  by: -1 | 1,
  kindOf: KindOf,
  whole = false
): WorkoutDraft {
  const item = s.items[at];
  if (item === undefined) return s;
  const unitOf = (i: number): number[] => {
    const id = s.items[i]?.group?.id;
    return id === undefined ? [i] : membersOf(s, id);
  };
  if (item.group !== undefined && !whole) {
    const to = at + by;
    return s.items[to]?.group?.id === item.group.id ? withItemMoved(s, at, to) : s;
  }
  const order = s.items.map((_, i) => i);
  const moved = unitMovedOrder(order, unitOf(at), by, unitOf);
  if (moved === order) return s;
  return settled(
    s,
    moved.flatMap((i) => s.items[i] ?? []),
    kindOf
  );
}
const ungrouped = ({ group: _, ...item }: Item): Item => item;

/**
 * The exercise at `at` in a superset with the next: a new one at its sets as rounds, or the next
 * joining the superset it is the last of.
 */
export function withSupersetWithNext(
  s: WorkoutDraft,
  at: number,
  newId: () => string,
  kindOf: KindOf
): WorkoutDraft {
  const item = s.items[at];
  const next = s.items[at + 1];
  if (item === undefined || next === undefined) return s;
  const group: ItemGroup = item.group ?? {
    id: newId(),
    rounds: item.doses[0]?.sets ?? 1,
    restBetweenS: DEFAULT_REST_BETWEEN_S,
    restRoundS: s.exerciseRestS > 0 ? s.exerciseRestS : DEFAULT_REST_ROUND_S,
  };
  return settled(
    s,
    s.items.map((x, i) => (i === at || i === at + 1 ? { ...x, group } : x)),
    kindOf
  );
}

/** A superset's rounds or rests, the same on every member. */
export const withGroupSet = (
  s: WorkoutDraft,
  id: string,
  change: Partial<Omit<ItemGroup, "id">>,
  kindOf: KindOf
): WorkoutDraft =>
  settled(
    s,
    s.items.map((x) => (x.group?.id === id ? { ...x, group: { ...x.group, ...change } } : x)),
    kindOf
  );

/** A member out of its superset, just below it; one left on its own is no superset. */
export function withMemberOut(s: WorkoutDraft, at: number, kindOf: KindOf): WorkoutDraft {
  const item = s.items[at];
  const id = item?.group?.id;
  if (item === undefined || id === undefined) return s;
  const rest = s.items.filter((_, i) => i !== at);
  const last = rest.reduce((n, x, i) => (x.group?.id === id ? i : n), -1);
  return settled(s, [...rest.slice(0, last + 1), ungrouped(item), ...rest.slice(last + 1)], kindOf);
}

/** Every member of a superset as an exercise of its own, where it is. */
export const withUngrouped = (s: WorkoutDraft, id: string): WorkoutDraft => ({
  ...s,
  items: s.items.map((x) => (x.group?.id === id ? ungrouped(x) : x)),
});

/** Picked exercises at the end of a superset, at its rounds. */
export function withAddedToGroup(
  s: WorkoutDraft,
  id: string,
  picked: readonly Picked[],
  newId: () => string,
  kindOf: KindOf
): WorkoutDraft {
  const last = s.items.reduce((n, x, i) => (x.group?.id === id ? i : n), -1);
  const group = s.items[last]?.group;
  if (group === undefined) return s;
  const room = Math.max(0, MAX_GROUP_MEMBERS - membersOf(s, id).length);
  const added = withItemsAdded({ ...s, items: [] }, picked.slice(0, room), newId).items.map(
    (x) => ({
      ...x,
      group,
    })
  );
  return settled(s, [...s.items.slice(0, last + 1), ...added, ...s.items.slice(last + 1)], kindOf);
}

/**
 * The editor's block that starts at `at`: a superset's members from its first, or the item on
 * its own; null for a member below the first. `offer` says whether its gap offers "Superset with
 * next".
 */
export function editorBlockAt(
  s: WorkoutDraft,
  at: number,
  kindOf: KindOf
): { members: number[]; last: number; offer: boolean } | null {
  const g = s.items[at]?.group;
  if (g !== undefined && s.items[at - 1]?.group?.id === g.id) return null;
  const members =
    g === undefined ? [] : s.items.flatMap((m, i) => (m.group?.id === g.id ? [i] : []));
  const last = members[members.length - 1] ?? at;
  return { members, last, offer: canSupersetWithNext(s, last, kindOf) };
}
