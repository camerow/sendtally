import { env } from "cloudflare:test";
import { afterEach, describe, expect, it, vi } from "vitest";
import { INSIGHTS_FEATURE, STORE_ENTITLEMENT } from "../src/features";
import { testApp, type AuthOverrides } from "./harness";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const IN_TRIAL = "2026-11-20T00:00:00Z";
const AFTER_TRIAL = "2027-01-01T00:00:00Z";
const PAID_UNTIL = "2026-12-20T00:00:00Z";

type Account = {
  userId: string;
  signedUp: string;
  features: string;
  connector: AuthOverrides;
  storeUntil?: string | null;
};

const lapsed = (userId: string): Account => ({
  userId,
  signedUp: IN_TRIAL,
  features: "",
  connector: {},
});
const member = (userId: string): Account => ({
  ...lapsed(userId),
  features: INSIGHTS_FEATURE,
  connector: { webFeature: async () => true },
});
const storeMember = (userId: string, storeUntil: string | null): Account => ({
  ...lapsed(userId),
  storeUntil,
});
const trial = (userId: string): Account => ({
  ...lapsed(userId),
  signedUp: "2026-12-28T00:00:00Z",
});

const call = async (
  account: Account,
  method: string,
  path: string,
  body?: unknown
): Promise<Response> =>
  testApp().request(
    path,
    {
      method,
      headers: {
        "x-test-user": account.userId,
        "x-test-features": account.features,
        "Content-Type": "application/json",
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    },
    env
  );

const workout = (name: string, exercises: string[]): unknown => ({
  kind: "strength",
  name,
  description: "",
  minutes: 45,
  targetRpe: 8,
  items: exercises.map((exercise) => ({ exercise, doses: [{ sets: 3, reps: 8 }] })),
  exerciseRestS: 120,
});

const block = { name: "Winter base", description: "", start: "2026-11-23", weeks: 4, focus: null };

const membership = (workoutId: string, blockId: string | null): unknown => ({
  workoutId,
  blockId,
  weekdays: [1],
  start: "2026-11-23",
  position: 0,
});

const activity = {
  kind: "strength",
  title: "Pull day",
  date: "2026-12-31",
  startTime: "18:30",
  minutes: 50,
  rpe: 7,
  notes: null,
  workoutId: "w_own",
  membershipId: null,
  week: null,
  focus: null,
  done: [],
};

const session = {
  date: "2026-12-31",
  name: "Tuesday night session",
  startTime: "18:00",
  endTime: "19:30",
  location: "indoor",
  climbs: [{ name: "Arete", grade: { scale: "v", value: 4 }, kind: "send", tries: 2 }],
};

type Step = [method: string, path: string, body?: unknown];

const setup: Step[] = [
  ["PUT", "/v1/workouts/w_own", workout("Pull day", ["Pull-up", "Dips"])],
  ["PUT", "/v1/blocks/b1", block],
  ["PUT", "/v1/memberships/m_block", membership("w_own", "b1")],
  ["PUT", "/v1/exercises/e_own", { name: "Hip openers", kind: "mobility" }],
  ["PUT", "/v1/exercises/e_other", { name: "Wall slides", kind: "mobility" }],
  ["PUT", "/v1/exercises/e_linked", { name: "Back squat", kind: "strength", builtIn: "backSquat" }],
];

const gated: Step[] = [
  ["PUT", "/v1/workouts/w_new", workout("Push day", ["Dips", "Push-up"])],
  ["PUT", "/v1/workouts/w_own", workout("Pull day", ["Pull-up"])],
  ["PUT", "/v1/workouts/w_own", workout("Pull day", ["Back squat"])],
  ["PUT", "/v1/exercises/e_new", { name: "Hip circles", kind: "mobility" }],
  ["PUT", "/v1/exercises/e_own", { name: "Hip openers", kind: "mobility", eachSide: true }],
  ["PUT", "/v1/exercises/e_own", { name: "Hip openers", kind: "mobility", builtIn: "backSquat" }],
  ["PUT", "/v1/exercises/e_linked", { name: "Back squat", kind: "strength", builtIn: null }],
  ["PUT", "/v1/hang/grips/g_new", { name: "Pinch block" }],
  ["PUT", "/v1/blocks/b_new", block],
  ["PUT", "/v1/blocks/b1", { ...block, weeks: 6 }],
  ["POST", "/v1/blocks/b1/copy", { id: "b_copy", start: null }],
  ["PUT", "/v1/memberships/m_new", membership("max10", "b1")],
  ["PUT", "/v1/memberships/m_solo", membership("w_own", null)],
  ["PUT", "/v1/memberships/m_block/days/2026-11-24", { kind: "skip" }],
  ["PUT", "/v1/memberships/m_block/schedule", { weekdays: [2], weeks: [] }],
  ["PUT", "/v1/memberships/m_block/changes", { week: 1, dose: 0, item: 0, change: { sets: 4 } }],
  ["DELETE", "/v1/memberships/m_block/days/2026-11-24"],
  ["DELETE", "/v1/memberships/m_block"],
  ["POST", "/v1/exercises/e_own/merge", { into: "e_other" }],
];

const open: Step[] = [
  ["GET", "/v1/plan"],
  ["GET", "/v1/workouts"],
  ["GET", "/v1/exercises"],
  ["PUT", "/v1/activities/a1", activity],
  ["POST", "/v1/sessions", session],
  ["PUT", "/v1/memberships/m_builtin", membership("max10", null)],
  ["PUT", "/v1/exercises/e_linked", { name: "Back squat", kind: "strength", builtIn: "backSquat" }],
  ["PUT", "/v1/workouts/w_wrap", workout("Back squat", ["Back squat"])],
  ["PUT", "/v1/memberships/m_wrap", membership("w_wrap", null)],
  ["PUT", "/v1/hang/grips/half", { name: "Half crimp", measure: "hang" }],
  ["DELETE", "/v1/workouts/w_own"],
  ["DELETE", "/v1/blocks/b1"],
  ["DELETE", "/v1/exercises/e_own"],
];

const exerciseRow = (userId: string, id: string): Promise<Record<string, unknown> | null> =>
  env.DB.prepare("SELECT name, built_in, archived FROM exercises WHERE user_id = ? AND id = ?")
    .bind(userId, id)
    .first();

async function madeInTrial(account: Account): Promise<void> {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(IN_TRIAL);
  await env.DB.prepare("INSERT INTO users (id, created_at) VALUES (?, ?)")
    .bind(account.userId, account.signedUp)
    .run();
  if (account.storeUntil !== undefined) {
    await env.DB.prepare(
      "INSERT INTO store_entitlements (user_id, entitlement, store, product_id, expires_at, will_renew, updated_at) VALUES (?, ?, 'app_store', 'member_monthly', ?, 0, ?)"
    )
      .bind(account.userId, STORE_ENTITLEMENT, account.storeUntil, IN_TRIAL)
      .run();
  }
  for (const [method, path, body] of setup) {
    expect((await call(account, method, path, body)).status, path).toBe(200);
  }
  vi.setSystemTime(AFTER_TRIAL);
}

describe("membership locks", () => {
  it.each([
    ["a free account past its trial", lapsed("user_locks_lapsed")],
    ["a store membership that has since ended", storeMember("user_locks_store_ended", PAID_UNTIL)],
  ])("refuses %s every way of making or changing its own training", async (_, account) => {
    await madeInTrial(account);
    for (const [method, path, body] of gated) {
      const res = await call(account, method, path, body);
      expect(res.status, `${method} ${path}`).toBe(403);
      expect(await res.json()).toMatchObject({ code: "members_only" });
    }
  });

  it.each([
    ["a member", member("user_locks_member")],
    ["a store member", storeMember("user_locks_store", "2027-02-01T00:00:00Z")],
    ["a lifetime store member", storeMember("user_locks_lifetime", null)],
    ["an account inside its trial", trial("user_locks_trial")],
  ])("lets %s make and change all of it", async (_, account) => {
    await madeInTrial(account);
    for (const [method, path, body] of gated) {
      expect((await call(account, method, path, body)).status, `${method} ${path}`).toBe(200);
    }
  });

  it("keeps reads, logging, built-ins on their own day and deleting open past the trial", async () => {
    const account = lapsed("user_locks_open");
    await madeInTrial(account);
    for (const [method, path, body] of open) {
      expect((await call(account, method, path, body)).ok, `${method} ${path}`).toBe(true);
    }
  });

  it("keeps a logged built-in workout's exercises free and makes a name no built-in has the user's own", async () => {
    const account = lapsed("user_locks_logged");
    await madeInTrial(account);
    const done = ["Plank", "hollow HOLD", "Knieheben im Hang", "Wall sit"].map(
      (exercise, item) => ({
        item,
        exercise,
        sets: [],
      })
    );
    const core = { ...activity, kind: "other", workoutId: "other-core", done };
    expect((await call(account, "PUT", "/v1/activities/a_core", core)).status).toBe(200);
    const { exercises } = (await (await call(account, "GET", "/v1/exercises")).json()) as {
      exercises: {
        id: string;
        name: string;
        kind: string;
        measure: string;
        builtIn: string | null;
      }[];
    };
    const named = (name: string) => exercises.find((e) => e.name === name);
    expect(
      ["Plank", "hollow HOLD", "Knieheben im Hang", "Wall sit", "Dips", "Pull-up"].map((name) => {
        const e = named(name);
        return [name, e?.builtIn, e?.kind, e?.measure];
      })
    ).toEqual([
      ["Plank", "plank", "other", "seconds"],
      ["hollow HOLD", "hollowHold", "other", "seconds"],
      ["Knieheben im Hang", "kneeRaises", "other", "reps"],
      ["Wall sit", null, "other", "rounds"],
      ["Dips", "dips", "strength", "repsWeight"],
      ["Pull-up", null, "strength", "reps"],
    ]);
    const edit = (name: string) =>
      call(account, "PUT", `/v1/exercises/${named(name)?.id}`, {
        name,
        kind: "other",
        eachSide: true,
      });
    expect((await edit("Plank")).status).toBe(200);
    expect((await edit("Wall sit")).status).toBe(403);
  });

  it("links an archived exercise to the built-in picked by its name when it comes back", async () => {
    const account = trial("user_locks_restore");
    await madeInTrial(account);
    expect(
      (await call(account, "PUT", "/v1/exercises/e_plank", { name: "Plank", kind: "other" })).status
    ).toBe(200);
    await call(account, "PUT", "/v1/workouts/w_plank", workout("Core", ["Plank", "Wall sit"]));
    expect(await (await call(account, "DELETE", "/v1/exercises/e_plank")).json()).toEqual({
      removed: "archived",
    });
    const picked = { name: "Plank", kind: "other", builtIn: "plank" };
    const res = await call(account, "PUT", "/v1/exercises/e_picked", picked);
    expect(await res.json()).toMatchObject({
      exercise: { id: "e_plank", builtIn: "plank", archived: false },
    });
  });

  it("frees an exercise save past the trial only when it leaves a genuine built-in of that name", async () => {
    const account = lapsed("user_locks_genuine");
    await madeInTrial(account);
    const refused: [string, unknown][] = [
      ["e_fake", { name: "Hip circles", kind: "mobility", builtIn: "x" }],
      ["e_misnamed", { name: "Hip swings", kind: "mobility", builtIn: "plank" }],
      ["e_linked", { name: "My squat", kind: "strength" }],
      ["e_linked", { name: "My squat", kind: "strength", builtIn: "backSquat" }],
    ];
    const codes = [];
    for (const [id, body] of refused) {
      const res = await call(account, "PUT", `/v1/exercises/${id}`, body);
      codes.push([id, res.status, ((await res.json()) as { code?: string }).code]);
    }
    expect(codes).toEqual(refused.map(([id]) => [id, 403, "members_only"]));
    expect(await exerciseRow(account.userId, "e_fake")).toBeNull();
    expect(await exerciseRow(account.userId, "e_misnamed")).toBeNull();
    expect(await exerciseRow(account.userId, "e_linked")).toMatchObject({ name: "Back squat" });
    const picked = { name: "Plank", kind: "other", builtIn: "plank" };
    expect((await call(account, "PUT", "/v1/exercises/e_plank", picked)).status).toBe(200);
  });

  it("keeps an archived custom exercise archived past the trial when a made-up link would bring it back", async () => {
    const account = lapsed("user_locks_restore_fake");
    await madeInTrial(account);
    vi.setSystemTime(IN_TRIAL);
    await call(account, "PUT", "/v1/exercises/e_wall", { name: "Wall sit", kind: "other" });
    await call(account, "PUT", "/v1/workouts/w_wall", workout("Legs", ["Wall sit", "Dips"]));
    await call(account, "DELETE", "/v1/exercises/e_wall");
    vi.setSystemTime(AFTER_TRIAL);
    const res = await call(account, "PUT", "/v1/exercises/e_back", {
      name: "Wall sit",
      kind: "other",
      builtIn: "x",
    });
    expect(res.status).toBe(403);
    expect(await exerciseRow(account.userId, "e_wall")).toMatchObject({
      archived: 1,
      built_in: null,
    });
  });

  it("lets a free account past its trial save a one-exercise workout of a built-in it never picked", async () => {
    const account = lapsed("user_locks_wrap_new");
    await madeInTrial(account);
    expect(
      (await call(account, "PUT", "/v1/workouts/w_plank", workout("Plank", ["Plank"]))).status
    ).toBe(200);
    const row = await env.DB.prepare(
      "SELECT built_in FROM exercises WHERE user_id = ? AND name = ?"
    )
      .bind(account.userId, "Plank")
      .first();
    expect(row).toMatchObject({ built_in: "plank" });
  });

  it("refuses a one-exercise workout past the trial when the user's own exercise holds a built-in's name", async () => {
    const account = lapsed("user_locks_wrap_own");
    await madeInTrial(account);
    vi.setSystemTime(IN_TRIAL);
    await call(account, "PUT", "/v1/exercises/e_my_plank", { name: "Plank", kind: "other" });
    vi.setSystemTime(AFTER_TRIAL);
    for (const name of ["Plank", "Hip openers"]) {
      const res = await call(account, "PUT", "/v1/workouts/w_wrap", workout(name, [name]));
      expect(res.status, name).toBe(403);
    }
  });

  it("gives every account at least 14 days from the locks' release", async () => {
    const account = { ...lapsed("user_locks_floor"), signedUp: "2026-01-01T00:00:00Z" };
    await madeInTrial(account);
    vi.setSystemTime("2026-12-09T00:00:00Z");
    expect((await call(account, "PUT", "/v1/blocks/b_floor", block)).status).toBe(200);
    vi.setSystemTime("2026-12-11T00:00:00Z");
    expect((await call(account, "PUT", "/v1/blocks/b_late", block)).status).toBe(403);
  });
});

type ToolResult = { isError?: boolean; content: Array<{ text: string }> };

async function tool(
  account: Account,
  name: string,
  args: Record<string, unknown>
): Promise<ToolResult> {
  const res = await testApp(undefined, account.connector).request(
    "https://api.sendtally.test/mcp",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
        "x-test-user": account.userId,
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "tools/call",
        params: { name, arguments: args },
      }),
    },
    env
  );
  return ((await res.json()) as { result: ToolResult }).result;
}

const saves: [string, Record<string, unknown>][] = [
  [
    "save_workout",
    {
      name: "Push day",
      description: "",
      minutes: null,
      targetRpe: null,
      items: [
        { exercise: "Dips", doses: [{ sets: 3, reps: 8 }] },
        { exercise: "Push-up", doses: [{ sets: 3, reps: 12 }] },
      ],
    },
  ],
  [
    "save_workout",
    {
      id: "w_own",
      name: "Pull day",
      description: "",
      minutes: null,
      targetRpe: null,
      items: [{ exercise: "half", doses: [{ sets: 3, reps: 6, onS: 7, offS: 3 }] }],
    },
  ],
  ["save_exercise", { name: "Hip circles", kind: "mobility" }],
  ["save_block", { block, workouts: [{ workout: "Pull day", weekdays: [0] }] }],
];

describe("membership locks through the connector", () => {
  it("refuses a free account past its trial with words an assistant can pass on", async () => {
    const account = lapsed("user_locks_connector_lapsed");
    await madeInTrial(account);
    for (const [name, args] of saves) {
      const result = await tool(account, name, args);
      expect(result.isError, name).toBe(true);
      expect(result.content[0]?.text).toMatch(/need a sendtally membership/);
    }
  });

  it("refuses renaming a built-in's exercise past the trial", async () => {
    const account = lapsed("user_locks_connector_rename");
    await madeInTrial(account);
    const result = await tool(account, "save_exercise", {
      id: "e_linked",
      name: "My squat",
      kind: "strength",
    });
    expect(result.isError).toBe(true);
    expect(await exerciseRow(account.userId, "e_linked")).toMatchObject({ name: "Back squat" });
  });

  it("saves a one-exercise workout of a built-in never picked past the trial, linking the exercise", async () => {
    const account = lapsed("user_locks_connector_wrap");
    await madeInTrial(account);
    const result = await tool(account, "save_workout", {
      name: "Hollow",
      description: "",
      minutes: null,
      targetRpe: null,
      items: [{ exercise: "Hollow hold", doses: [{ sets: 3, reps: 1, onS: 30 }] }],
    });
    expect(result.isError).toBeUndefined();
    const row = await env.DB.prepare(
      "SELECT built_in FROM exercises WHERE user_id = ? AND name = ?"
    )
      .bind(account.userId, "Hollow hold")
      .first();
    expect(row).toMatchObject({ built_in: "hollowHold" });
  });

  it.each([
    ["a web member", member("user_locks_connector_member")],
    ["a store member", storeMember("user_locks_connector_store", "2027-02-01T00:00:00Z")],
    ["an account inside its trial", trial("user_locks_connector_trial")],
  ])("saves for %s", async (_, account) => {
    await madeInTrial(account);
    for (const [name, args] of saves) {
      expect((await tool(account, name, args)).isError, name).toBeUndefined();
    }
  });
});

// A one-shot production backfill, exercised against the same SQL the migration applies.
describe("linking exercises named like a built-in", () => {
  it("links a shown, undescribed exercise named like an active built-in, in any language, and leaves the rest", async () => {
    const userId = "user_locks_backfill";
    const row = (
      id: string,
      name: string,
      builtIn: string | null,
      archived = 0,
      text: string | null = null
    ): D1PreparedStatement =>
      env.DB.prepare(
        `INSERT INTO exercises (user_id, id, name, name_key, kind, measure, built_in, description, archived, created_at, updated_at)
         VALUES (?, ?, ?, ?, 'strength', 'reps', ?, ?, ?, '', '')`
      ).bind(userId, id, name, name.trim().toLowerCase(), builtIn, text, archived);
    await env.DB.batch([
      env.DB.prepare("INSERT INTO users (id, created_at) VALUES (?, '')").bind(userId),
      row("e1", "Plank", null),
      row("e2", "Unterarmstütz", null),
      row("e3", "My squat", "backSquat"),
      row("e4", "back squat", null),
      row("e5", "Hollow hold", null, 1),
      row("e6", "Dead bug", null, 0, "My own cue"),
      row("e7", "Wall sit", null),
    ]);
    const sql = await import("../migrations/0046_link_builtin_exercises.sql?raw");
    await env.DB.prepare(sql.default).run();
    const rows = await env.DB.prepare(
      "SELECT id, name, kind, measure, built_in FROM exercises WHERE user_id = ? ORDER BY id"
    )
      .bind(userId)
      .all();
    expect(rows.results.map((r) => [r.id, r.built_in])).toEqual([
      ["e1", "plank"],
      ["e2", "plank"],
      ["e3", "backSquat"],
      ["e4", "backSquat"],
      ["e5", null],
      ["e6", null],
      ["e7", null],
    ]);
    expect(rows.results.every((r) => r.kind === "strength" && r.measure === "reps")).toBe(true);
  });
});
