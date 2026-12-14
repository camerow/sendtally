import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import React, { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ActivityDraft } from "@sendtally/features/activities";
import type * as Activities from "@sendtally/features/activities";
import type * as Workouts from "@sendtally/features/workouts";
import type * as T_hang from "@sendtally/features/hang";
import { ToastProvider } from "../../components/Toast";
import { liveRunOf } from "../../lib/useLiveRun";
import { WithHang } from "../data/testHang";
import type { IdleEnd, PartForm } from "@sendtally/features/workouts";
import { ActivityForm } from "./ActivityForm";

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
  this.setAttribute("open", "");
};

const logbook = vi.hoisted(() => ({ climbs: [] as unknown[] }));
const writes = vi.hoisted(() => ({
  saveActivity: vi.fn(async (): Promise<boolean> => true),
  deleteActivity: vi.fn(async () => undefined),
  saveWorkout: vi.fn(async () => undefined),
  deleteWorkout: vi.fn(async () => undefined),
}));

vi.mock("@sendtally/features/statistics", () => ({
  useExercises: () => ({
    state: {
      status: "ready",
      data: [{ name: "Circuit laps", kind: "climbing", measure: "laps", eachSide: false }],
    },
  }),
}));
vi.mock("@sendtally/features/hang", async (actual) => ({
  ...(await actual<typeof T_hang>()),
  useGrips: () => ({ isGrip: () => false, gripName: (id: string) => id }),
}));
vi.mock("@clerk/react-router", () => ({ useAuth: () => ({ userId: "u1" }) }));
vi.mock("../../lib/useAppApi", () => ({
  useAppApi: () => ({ climbs: async () => ({ climbs: logbook.climbs }) }),
}));
vi.mock("@sendtally/features/activities", async (actual) => ({
  ...(await actual<typeof Activities>()),
  useActivityActions: () => writes,
  useActivities: () => ({ state: { status: "ready", data: [] } }),
  useWeightUnit: () => "kg",
}));
vi.mock("@sendtally/features/workouts", async (actual) => ({
  ...(await actual<typeof Workouts>()),
  useWorkoutActions: () => writes,
}));

const review: ActivityDraft = {
  kind: "strength",
  title: "Gym, legs",
  date: "2026-09-29",
  startTime: "",
  minutes: 50,
  rpe: null,
  notes: "",
  workoutId: "legs",
  membershipId: null,
  week: null,
  focus: "strength",
  done: [{ item: 0, exercise: "Back squat", sets: [{ reps: 5 }, { reps: 5 }, { reps: 5 }] }],
  off: [],
};

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.clearAllMocks();
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

const mount = (
  live = false,
  idleEnd: IdleEnd | null = null,
  initial = review,
  part?: PartForm
): void =>
  act(() =>
    root.render(
      <QueryClientProvider client={new QueryClient()}>
        <ToastProvider>
          <MemoryRouter>
            <WithHang>
              <ActivityForm
                id="a1"
                initial={initial}
                logged={null}
                kindSet
                live={live}
                idleEnd={idleEnd}
                {...(part !== undefined && { part })}
              />
            </WithHang>
          </MemoryRouter>
        </ToastProvider>
      </QueryClientProvider>
    )
  );

const click = (el: Element | null | undefined): void => act(() => (el as HTMLElement).click());
const rows = (): NodeListOf<Element> =>
  container.querySelectorAll("[data-testid=review-body] .set-item");
const removeAt = (i: number): void => {
  click(rows()[i]?.querySelector(".set-select"));
  click(rows()[i]?.querySelector(".set-remove-button"));
};
const save = (): void => click(container.querySelector(".editor-bar-save"));
const saved = (): ActivityDraft["done"] =>
  (writes.saveActivity.mock.calls[0] as unknown as [{ done: ActivityDraft["done"] }])[0].done;

describe("ActivityForm", () => {
  it("says under the duration that a run left open ended at its last set", () => {
    mount(true, {
      minutes: 50,
      line: "Ended at your last set, 6:42 PM · left open 2h 23m after",
      timerMinutes: 193,
      choice: "",
    });
    const line = container.querySelector(".form-idle-note");
    expect(line?.textContent).toBe("Ended at your last set, 6:42 PM · left open 2h 23m after");
    expect(line?.previousElementSibling?.textContent).toContain("Duration");
    const field = container.querySelector<HTMLInputElement>(".number-field input")!;
    act(() => {
      field.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true }));
    });
    expect(container.querySelector(".form-idle-note")).toBeNull();
  });

  it("reviews a workout with every set ticked, and saves what stays ticked", () => {
    mount();
    expect(container.querySelector("h1")?.textContent).toBe("Gym, legs");
    expect(rows()).toHaveLength(3);
    click(rows()[1]?.querySelector("input[type=checkbox]"));
    save();
    expect(writes.saveActivity).toHaveBeenCalledOnce();
    expect(saved()[0]?.sets).toHaveLength(2);
  });

  it("reviews a checklist as lines ticked of its count, saving the lines ticked", () => {
    const lines = ["Jog 5 min", "Arm circles x20", "Easy boulders x10"];
    mount(false, null, {
      ...review,
      done: [{ item: 0, exercise: "Checklist", sets: [], checklist: { lines, checked: [0] } }],
    });
    const box = (text: string): HTMLInputElement | null =>
      container.querySelector(`input[aria-label="${text}"]`);
    expect(lines.map((l) => box(l)?.checked)).toEqual([true, false, false]);
    click(box("Easy boulders x10"));
    expect(lines.map((l) => box(l)?.checked)).toEqual([true, false, true]);
    save();
    expect(saved()[0]?.checklist).toEqual({ lines, checked: [0, 2] });
  });

  it("groups a superset's members under one header, from the log itself", () => {
    const group = { id: "s1", rounds: 2 };
    mount(false, null, {
      ...review,
      done: [
        { item: 0, exercise: "Pull-ups", sets: [{ reps: 6 }, { reps: 6 }], group },
        { item: 1, exercise: "Push-ups", sets: [{ reps: 15 }, { reps: 15 }], group },
        { item: 2, exercise: "Plank", sets: [{ onS: 45 }] },
      ],
    });
    const heads = [...container.querySelectorAll(".done-superset-head")].map((e) => e.textContent);
    expect(heads).toEqual(["Superset · 2 rounds"]);
    const text = container.textContent ?? "";
    expect(text.indexOf("Superset · 2 rounds")).toBeLessThan(text.indexOf("Pull-ups"));
    expect(text.indexOf("Push-ups")).toBeLessThan(text.indexOf("Plank"));
  });

  it("puts each checklist above the exercises", () => {
    mount(false, null, {
      ...review,
      done: [
        { item: 0, exercise: "Checklist", sets: [], checklist: { lines: ["Jog"], checked: [0] } },
        { item: 1, exercise: "Back squat", sets: [{ reps: 5 }] },
        {
          item: 2,
          exercise: "Checklist",
          sets: [],
          checklist: { lines: ["Stretch"], checked: [] },
        },
      ],
    });
    const text = container.textContent ?? "";
    const at = (s: string): number => text.indexOf(s);
    expect(at("Jog")).toBeLessThan(at("Stretch"));
    expect(at("Stretch")).toBeLessThan(at("Back squat"));
  });

  it("ends the live run it reviews when saved, and only after asking when discarded", async () => {
    const { store } = liveRunOf("u1");
    const running = (): void =>
      store.write({
        title: "Gym, legs",
        workoutId: "w1",
        pathname: "/workout/sets",
        params: {},
        startedAt: 0,
        state: { player: "sets", done: [], ticked: [] },
      });
    running();
    mount(true);
    click(container.querySelector(".editor-bar-cancel"));
    expect(store.read()).not.toBeNull();
    click(document.querySelector(".sheet-action--danger"));
    expect(store.read()).toBeNull();
    running();
    await act(async () => save());
    expect(store.read()).toBeNull();
  });

  it("selects a set with a click on its row, and a second click unselects it", () => {
    mount();
    click(rows()[0]?.querySelector(".set-select"));
    expect(rows()[0]?.querySelector(".set-remove-button")).not.toBeNull();
    click(rows()[0]?.querySelector(".set-remove-button")?.parentElement);
    expect(container.querySelector(".set-remove-button")).toBeNull();
  });

  it("leaves a new log with Discard", () => {
    mount();
    expect(container.querySelector(".editor-bar-cancel")?.textContent).toBe("Discard");
  });

  it("stays on the form with no toast when the save fails", async () => {
    writes.saveActivity.mockResolvedValueOnce(false);
    mount();
    await act(async () => save());
    expect(writes.saveActivity).toHaveBeenCalledOnce();
    expect(document.querySelector(".toast")).toBeNull();
    expect(container.querySelector("h1")?.textContent).toBe("Gym, legs");
  });

  it("saves a workout with no fingerboard part, or a part that held nothing, without a fingerboard", async () => {
    const sent = (): object => (writes.saveActivity.mock.calls.at(-1) as unknown as [object])[0];
    mount();
    await act(async () => save());
    expect(sent()).not.toHaveProperty("fingerboard");
    act(() => root.unmount());
    root = createRoot(container);
    const empty: PartForm = {
      done: [],
      setup: { edgeMm: 20, loadKg: 0 },
      kind: "hang",
      planned: [],
      body: () => null,
    };
    mount(false, null, review, empty);
    await act(async () => save());
    expect(writes.saveActivity).toHaveBeenCalledTimes(2);
    expect(sent()).not.toHaveProperty("fingerboard");
  });

  it("says what it logged once saved, with View to open it", async () => {
    mount();
    await act(async () => save());
    expect(writes.saveActivity).toHaveBeenCalledOnce();
    expect(document.querySelector(".toast")?.textContent).toContain("Logged Gym, legs");
    expect(document.querySelector(".toast-action")?.textContent).toBe("View");
  });

  it("removes a set with an Undo that puts it back", () => {
    mount();
    removeAt(2);
    expect(rows()).toHaveLength(2);
    const undo = document.querySelector<HTMLElement>(".toast-action");
    expect(undo?.textContent).toBe("Undo");
    click(undo);
    expect(rows()).toHaveLength(3);
  });

  it("asks before removing an exercise's last set", () => {
    mount();
    removeAt(2);
    removeAt(1);
    removeAt(0);
    expect(rows()).toHaveLength(1);
    click(document.querySelector(".sheet-action--danger"));
    expect(rows()).toHaveLength(0);
  });
});

describe("a logged climbing exercise in review", () => {
  it("edits as the run drew it: attempts, Sent, a grade picked, Add set", () => {
    const climb = {
      grade: "V3",
      scale: "v" as const,
      tries: 1,
      sent: true,
      style: "flash" as const,
    };
    mount(false, null, {
      ...review,
      kind: "climbing",
      done: [{ item: 0, exercise: "Crimp crawls", sets: [{ climbs: [climb] }] }],
    });
    const button = (label: string): Element | undefined =>
      [...container.querySelectorAll("button")].find(
        (b) => b.getAttribute("aria-label") === label || b.textContent === label
      );
    click(button("Increase Climb 1, V3 · Attempts"));
    click(button("V5"));
    click(container.querySelector('[aria-label="Climb 2, V5, Sent"]'));
    click(button("Add set"));
    click(button("V4"));
    save();
    expect(saved()).toEqual([
      {
        item: 0,
        exercise: "Crimp crawls",
        sets: [
          {
            climbs: [
              { grade: "V3", scale: "v", tries: 2, sent: true, style: "redpoint" },
              { grade: "V5", scale: "v", tries: 1, sent: true, style: "flash" },
            ],
          },
          { climbs: [{ grade: "V4", scale: "v", tries: 1, sent: false }] },
        ],
      },
    ]);
  });

  it("corrects a timed lap's time in its row", () => {
    mount(false, null, {
      ...review,
      kind: "climbing",
      done: [{ item: 0, exercise: "Circuit laps", sets: [{ onS: 270 }, { onS: 200 }] }],
    });
    const label = [...container.querySelectorAll("label")].find(
      (l) => l.textContent === "Lap 2 · Time"
    );
    const field = label === undefined ? null : (label.control as HTMLInputElement | null);
    expect(field).not.toBeNull();
    act(() => {
      field!.focus();
      const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
      set?.call(field, "300");
      field!.dispatchEvent(new Event("input", { bubbles: true }));
      field!.blur();
    });
    save();
    expect(saved()).toEqual([
      { item: 0, exercise: "Circuit laps", sets: [{ onS: 270 }, { onS: 180 }] },
    ]);
  });

  it("reviews a circuit's laps as the run's lap rows: moves on − and +, no headings", () => {
    mount(false, null, {
      ...review,
      kind: "climbing",
      done: [{ item: 0, exercise: "Circuit laps", sets: [{ reps: 40 }, { reps: 8 }] }],
    });
    expect(container.textContent).not.toContain("Done");
    click(container.querySelector('[aria-label="Lap 2 · Fewer moves"]'));
    save();
    expect(saved()).toEqual([
      { item: 0, exercise: "Circuit laps", sets: [{ reps: 40 }, { reps: 7 }] },
    ]);
  });

  it("opens the picker at the grade the climber logs most, as the run does", async () => {
    logbook.climbs = [8, 8, 8].map((value, i) => ({
      id: `c${i}`,
      name: `Climb ${i}`,
      grade: { scale: "v", value },
      discipline: "boulder",
    }));
    mount(false, null, {
      ...review,
      kind: "climbing",
      done: [{ item: 0, exercise: "Crimp crawls", sets: [{ climbs: [] }] }],
    });
    await act(async () => new Promise((r) => setTimeout(r, 0)));
    const segment = (name: string): HTMLElement =>
      [
        ...container.querySelectorAll<HTMLElement>(
          ".climb-picker button, .climb-picker [role=radio]"
        ),
      ].find((b) => b.textContent === name)!;
    click(segment("Route"));
    click(segment("Boulder"));
    const row = container.querySelector<HTMLElement>(".climb-picker .grade-chips")!;
    expect(row.scrollLeft).toBe(7 * 64);
    logbook.climbs = [];
  });
});
