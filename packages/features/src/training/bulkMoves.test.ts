import { describe, expect, it, vi } from "vitest";
import type { Block, CalendarDate, PlanChange } from "@sendtally/core/hang";
import { applyBulkMove, bulkDayRows, bulkMove, runKey } from "./bulkMoves";
import type { Occurrence } from "./plan";

const block: Block = {
  id: "b",
  name: "Finger strength",
  description: "",
  start: "2026-11-16",
  weeks: 3,
  focus: null,
};

const run = (
  id: string,
  workoutId: string,
  date: CalendarDate,
  extra: Partial<Occurrence> = {}
): Occurrence => ({
  membership: { id, workoutId, blockId: null, weekdays: [], start: "2026-11-01", position: 0 },
  workout: undefined,
  block: null,
  date,
  week: null,
  session: 0,
  items: [],
  status: "missed",
  change: null,
  movedFrom: null,
  ...extra,
});

describe("bulkMove", () => {
  const hangs = run("m1", "hangs", "2026-12-02");
  const boulder = run("m2", "boulder", "2026-12-02");

  it("moves every run to a free day", () => {
    const plan = bulkMove([hangs, boulder], "2026-12-03", () => []);
    expect(plan.moving).toEqual([hangs, boulder]);
    expect(plan.staying).toEqual([]);
  });

  it("keeps a run whose workout is already on the day", () => {
    const there = run("m1", "hangs", "2026-12-07", { status: "planned" });
    const plan = bulkMove([hangs, boulder], "2026-12-07", () => [there]);
    expect(plan.moving).toEqual([boulder]);
    expect(plan.staying).toEqual([{ occurrence: hangs, why: "taken" }]);
  });

  it("ignores a run moved away from the day", () => {
    const gone = run("m1", "hangs", "2026-12-07", { status: "moved" });
    expect(bulkMove([hangs], "2026-12-07", () => [gone]).moving).toEqual([hangs]);
  });

  it("keeps the second of two picked runs of one workout", () => {
    const again = run("m3", "hangs", "2026-12-01");
    const plan = bulkMove([hangs, again], "2026-12-03", () => []);
    expect(plan.moving).toEqual([hangs]);
    expect(plan.staying).toEqual([{ occurrence: again, why: "taken" }]);
  });

  it("keeps a run the day would take past its block's end", () => {
    const inBlock = run("m4", "pe", "2026-12-02", { block, week: 3 });
    const plan = bulkMove([inBlock], "2026-12-07", () => []);
    expect(plan.staying).toEqual([{ occurrence: inBlock, why: "block" }]);
  });

  it("leaves out a run already on the day", () => {
    const plan = bulkMove([hangs], "2026-12-02", () => []);
    expect(plan).toEqual({ moving: [], staying: [] });
  });
});

describe("bulkDayRows", () => {
  const hangs = run("m1", "hangs", "2026-12-02");
  const boulder = run("m2", "boulder", "2026-12-02");
  const warnings = (rows: ReturnType<typeof bulkDayRows>) =>
    rows.map((r) => [r.occurrence.membership.id, r.note, r.warning]);

  it("warns under the day's row of a workout already there", () => {
    const there = run("m9", "hangs", "2026-12-07", { status: "planned" });
    const plan = bulkMove([hangs, boulder], "2026-12-07", () => [there]);
    expect(warnings(bulkDayRows(plan, [there], "2026-12-07"))).toEqual([
      ["m9", "Planned", "Already on Mon, Dec 7, it cannot be moved here"],
      ["m2", "From Wed", null],
    ]);
  });

  it("gives the second of two picked runs of one workout its own warned row", () => {
    const again = run("m3", "hangs", "2026-12-01");
    const plan = bulkMove([hangs, again], "2026-12-03", () => []);
    expect(warnings(bulkDayRows(plan, [], "2026-12-03"))).toEqual([
      ["m1", "From Wed", null],
      ["m3", "", "Already on Thu, Dec 3, it cannot be moved here"],
    ]);
  });

  it("gives a run past its block's end its own warned row", () => {
    const inBlock = run("m4", "pe", "2026-12-02", { block, week: 3 });
    const plan = bulkMove([inBlock], "2026-12-07", () => []);
    expect(warnings(bulkDayRows(plan, [], "2026-12-07"))).toEqual([
      ["m4", "", "Past the end of Finger strength, it cannot be moved here"],
    ]);
  });
});

describe("applyBulkMove", () => {
  it("moves each run and undoes each back to how it was", () => {
    const earlier: PlanChange = {
      membershipId: "m2",
      plannedOn: "2026-12-01",
      kind: "move",
      movedTo: "2026-12-02",
      reason: null,
      note: null,
    };
    const moved = run("m2", "boulder", "2026-12-02", { change: earlier, movedFrom: "2026-12-01" });
    const plain = run("m1", "hangs", "2026-12-02");
    const actions = {
      savePlanChange: vi.fn((_change: PlanChange) => Promise.resolve()),
      undoPlanChange: vi.fn((_membershipId: string, _plannedOn: string) => Promise.resolve()),
    };
    const undo = applyBulkMove(actions, [plain, moved], "2026-12-03");
    expect(
      actions.savePlanChange.mock.calls.map(([change]) => [change.plannedOn, change.movedTo])
    ).toEqual([
      ["2026-12-02", "2026-12-03"],
      ["2026-12-01", "2026-12-03"],
    ]);
    undo();
    expect(actions.undoPlanChange).toHaveBeenCalledWith("m1", "2026-12-02");
    expect(actions.savePlanChange).toHaveBeenLastCalledWith(earlier);
  });

  it("keys a moved run by the day it was planned on", () => {
    expect(runKey(run("m2", "b", "2026-12-02", { movedFrom: "2026-12-01" }))).toBe("m2:2026-12-01");
  });
});
