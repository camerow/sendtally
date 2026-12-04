import { applyD1Migrations, env } from "cloudflare:test";
import { beforeEach } from "vitest";

await applyD1Migrations(env.DB, env.TEST_MIGRATIONS);

const quote = (name: string): string => `"${name.replaceAll('"', '""')}"`;

const tables = (
  await env.DB.prepare(
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_cf_%' AND name <> 'd1_migrations'"
  ).all<{ name: string }>()
).results.map((row) => row.name);

const seeded = await Promise.all(
  tables.map(async (name) => ({
    name,
    rows: (await env.DB.prepare(`SELECT * FROM ${quote(name)}`).all<Record<string, unknown>>())
      .results,
  }))
);

const restore = [
  env.DB.prepare("PRAGMA defer_foreign_keys = true"),
  ...tables.map((name) => env.DB.prepare(`DELETE FROM ${quote(name)}`)),
  ...seeded.flatMap(({ name, rows }) =>
    rows.map((row) => {
      const columns = Object.keys(row);
      return env.DB.prepare(
        `INSERT INTO ${quote(name)} (${columns.map(quote).join(", ")}) VALUES (${columns.map(() => "?").join(", ")})`
      ).bind(...Object.values(row));
    })
  ),
];

beforeEach(async () => {
  await env.DB.batch(restore);
});
