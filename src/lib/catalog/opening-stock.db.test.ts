import { readFileSync } from "node:fs";
import postgres from "postgres";
import { expect, it } from "vitest";

const url = process.env.TEST_DATABASE_URL;

it.skipIf(!url)("records opening inventory once without replacing counted or hidden stock", async () => {
  const migration = readFileSync("db/migrations/0053_opening_stock.sql", "utf8");
  const ids = Array.from(migration.matchAll(/'(p-[a-z0-9-]+)'/g), (m) => m[1]);
  expect(new Set(ids).size).toBe(43);
  const sql = postgres(url!, { max: 1 });
  try {
    await sql.begin(async (tx) => {
      await tx`create temporary table products (
        id text primary key, kind text default 'core', stock_qty integer,
        in_stock boolean default false, updated_at timestamptz
      ) on commit drop`;
      await tx`create temporary table stock_movements (
        product_id text, delta integer, reason text, admin_note text
      ) on commit drop`;
      await tx`insert into products (id) select unnest(${[...ids, "future"]}::text[])`;
      await tx`update products set stock_qty = 0 where id = 'p-calcivit'`;
      await tx`update products set kind = 'unlisted' where id = 'p-visiovit'`;
      await tx.unsafe(migration);
      expect(await tx`select id from products where in_stock and stock_qty = 100`).toHaveLength(41);
      await tx`update products set stock_qty = 99 where id = 'p-delical-shokolad'`;
      await tx.unsafe(migration);
      expect(await tx`select id, stock_qty from products where stock_qty is distinct from 100 order by id`)
        .toEqual([
          { id: "future", stock_qty: null },
          { id: "p-calcivit", stock_qty: 0 },
          { id: "p-delical-shokolad", stock_qty: 99 },
          { id: "p-visiovit", stock_qty: null },
        ]);
      expect(await tx`select * from stock_movements`).toHaveLength(41);
      expect(await tx`select distinct product_id from stock_movements where delta = 100 and reason = 'import'`)
        .toHaveLength(41);
    });
  } finally {
    await sql.end();
  }
});
