import { beforeAll, describe, expect, it, vi } from "vitest";

/*
  A whole 1C exchange against a real Postgres, the way 1C's node calls the
  site: checkauth → init → file → import (catalogue), then query → success
  (orders). Runs only with TEST_DATABASE_URL pointing at a migrated,
  disposable database (it needs INTEGRATION_ENCRYPTION_KEY unset: the login
  comes from ONEC_LOGIN / ONEC_PASSWORD); skipped otherwise.
*/
const url = process.env.TEST_DATABASE_URL;

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ unstable_cache: (fn: unknown) => fn, revalidateTag: () => undefined, revalidatePath: () => undefined }));

const LOGIN = "site-exchange";
const PASSWORD = "correct-horse-battery-staple";
const BASE = "https://www.govita.uz/api/1c/exchange";
const basic = `Basic ${Buffer.from(`${LOGIN}:${PASSWORD}`).toString("base64")}`;

const PRODUCT = "p-calcivit";
const ITEM = "onec-test-calcivit";

const importXml = `<?xml version="1.0" encoding="UTF-8"?>
<КоммерческаяИнформация ВерсияСхемы="2.08"><Каталог><Товары>
  <Товар><Ид>${ITEM}</Ид><Артикул>CALC-30</Артикул><Наименование>Calcivit 30 tab</Наименование></Товар>
  <Товар><Ид>onec-test-unmapped</Ид><Наименование>Faqat 1C da</Наименование></Товар>
</Товары></Каталог></КоммерческаяИнформация>`;

const offersXml = (qty: number, price: number) => `<?xml version="1.0" encoding="UTF-8"?>
<КоммерческаяИнформация ВерсияСхемы="2.08"><ПакетПредложений>
  <ТипыЦен><ТипЦены><Ид>ret</Ид><Наименование>Розничная</Наименование></ТипЦены></ТипыЦен>
  <Предложения>
    <Предложение><Ид>${ITEM}</Ид><Цены><Цена><ИдТипаЦены>ret</ИдТипаЦены><ЦенаЗаЕдиницу>${price}</ЦенаЗаЕдиницу></Цена></Цены><Количество>${qty}</Количество></Предложение>
    <Предложение><Ид>onec-test-unmapped</Ид><Количество>3</Количество></Предложение>
  </Предложения>
</ПакетПредложений></КоммерческаяИнформация>`;

describe.skipIf(!url)("1C exchange (Postgres)", () => {
  beforeAll(async () => {
    process.env.DATABASE_URL = url;
    process.env.ONEC_LOGIN = LOGIN;
    process.env.ONEC_PASSWORD = PASSWORD;
    // Vitest never starts Next, so the first-boot catalogue import must run here.
    const { autoSeedCatalog } = await import("@/lib/admin/seed");
    await autoSeedCatalog();
  });

  async function call(mode: string, type: string, init: { cookie?: string; body?: string; filename?: string; auth?: string } = {}) {
    const { handleExchange } = await import("./server");
    const q = new URLSearchParams({ type, mode, ...(init.filename ? { filename: init.filename } : {}) });
    const headers: Record<string, string> = {};
    if (init.cookie) headers.cookie = init.cookie;
    if (init.auth) headers.authorization = init.auth;
    const res = await handleExchange(new Request(`${BASE}?${q}`, { method: init.body ? "POST" : "GET", headers, body: init.body }));
    return res.text();
  }

  async function session(type: string): Promise<string> {
    const auth = await call("checkauth", type, { auth: basic });
    const [status, name, value] = auth.split("\n");
    expect(status).toBe("success");
    return `${name}=${value}`;
  }

  it("refuses everything while switched off, and a wrong password", async () => {
    const { getDb } = await import("@/lib/db/client");
    const { sql } = await import("drizzle-orm");
    await getDb().execute(sql`insert into site_settings (key, value) values ('integrations.onec', '{"enabled":false}') on conflict (key) do update set value = excluded.value`);
    expect(await call("checkauth", "catalog", { auth: basic })).toMatch(/^failure/);
    await getDb().execute(sql`insert into site_settings (key, value) values ('integrations.onec', '{"enabled":true,"priceFrom1c":true,"priceType":"Розничная","exportFrom":"2000-01-01"}') on conflict (key) do update set value = excluded.value`);
    const wrong = `Basic ${Buffer.from(`${LOGIN}:wrong-password-123`).toString("base64")}`;
    expect(await call("checkauth", "catalog", { auth: wrong })).toMatch(/^failure/);
    expect(await call("init", "catalog")).toMatch(/^failure/);
  });

  it("imports the catalogue: unknown items are listed, a mapped product takes 1C's count and price", async () => {
    const { getDb } = await import("@/lib/db/client");
    const { sql } = await import("drizzle-orm");
    const db = getDb();
    await db.execute(sql`delete from onec_items where onec_id like 'onec-test-%'`);
    await db.execute(sql`update products set stock_qty = null, in_stock = true where id = ${PRODUCT}`);
    await db.execute(sql`update orders set onec_exported_at = now() where onec_exported_at is null`);

    const cookie = await session("catalog");
    expect(await call("init", "catalog", { cookie })).toContain("zip=no");
    // A file in two chunks, as 1C sends a large one.
    const half = Math.floor(importXml.length / 2);
    expect(await call("file", "catalog", { cookie, filename: "import.xml", body: importXml.slice(0, half) })).toBe("success");
    expect(await call("file", "catalog", { cookie, filename: "import.xml", body: importXml.slice(half) })).toBe("success");
    expect(await call("file", "catalog", { cookie, filename: "import_files/aa/pic.jpg", body: "binary" })).toBe("success");
    expect(await call("import", "catalog", { cookie, filename: "import.xml" })).toBe("success");

    const items = (await db.execute(sql`select onec_id, name, article from onec_items where onec_id like 'onec-test-%' order by onec_id`)) as unknown as { onec_id: string; name: string; article: string }[];
    expect(items.map((i) => i.onec_id)).toEqual([ITEM, "onec-test-unmapped"]);

    const { mapOnecItem } = await import("./server");
    await mapOnecItem(ITEM, PRODUCT);

    expect(await call("file", "catalog", { cookie, filename: "offers.xml", body: offersXml(12, 255000) })).toBe("success");
    expect(await call("import", "catalog", { cookie, filename: "offers.xml" })).toBe("success");
    const [p] = (await db.execute(sql`select stock_qty, in_stock, price from products where id = ${PRODUCT}`)) as unknown as { stock_qty: number; in_stock: boolean; price: number }[];
    expect(p).toEqual({ stock_qty: 12, in_stock: true, price: 255000 });
    const [m] = (await db.execute(sql`select delta, reason from stock_movements where product_id = ${PRODUCT} order by id desc limit 1`)) as unknown as { delta: number; reason: string }[];
    expect(m).toEqual({ delta: 12, reason: "import" });
  });

  it("sends new site orders to 1C once, and holds their units back from 1C's count until 1C has them", async () => {
    const { getDb } = await import("@/lib/db/client");
    const { sql } = await import("drizzle-orm");
    const db = getDb();
    const [created] = (await db.execute(sql`
      insert into orders (status, total, customer, delivery, items, totals, locale, payment)
      values ('new', 510000,
        '{"name":"Test Mijoz","phone":"+998901112233"}'::jsonb,
        '{"region":"tashkentCity","address":"Toshkent","method":"courier"}'::jsonb,
        ${JSON.stringify([{ productId: PRODUCT, slug: "swiss-energy-calcivit-30", name: "Calcivit", quantity: 2, unitPrice: 255000 }])}::jsonb,
        '{"subtotal":510000,"discount":0,"shipping":0,"total":510000}'::jsonb, 'uz', '{"method":"cod"}'::jsonb)
      returning number`)) as unknown as { number: string }[];
    const number = created.number;

    // A catalogue run while the order is still only on the site: 12 in 1C, 2 owed to the order.
    const cookie = await session("catalog");
    await call("init", "catalog", { cookie });
    await call("file", "catalog", { cookie, filename: "offers.xml", body: offersXml(12, 255000) });
    await call("import", "catalog", { cookie, filename: "offers.xml" });
    let [p] = (await db.execute(sql`select stock_qty from products where id = ${PRODUCT}`)) as unknown as { stock_qty: number }[];
    expect(p.stock_qty).toBe(10);

    const sale = await session("sale");
    await call("init", "sale", { cookie: sale });
    const xml = await call("query", "sale", { cookie: sale });
    expect(xml).toContain(`<Номер>${number}</Номер>`);
    expect(xml).toContain(`<Ид>${ITEM}</Ид>`);
    expect(xml).toContain("<Значение>Наличные при получении</Значение>");
    expect(await call("success", "sale", { cookie: sale })).toBe("success");
    const [o] = (await db.execute(sql`select onec_exported_at is not null as done from orders where number = ${number}`)) as unknown as { done: boolean }[];
    expect(o.done).toBe(true);
    expect(await call("query", "sale", { cookie: sale })).not.toContain(number);

    // 1C has the order now and its count already reflects it: nothing is subtracted twice.
    await call("file", "catalog", { cookie, filename: "offers.xml", body: offersXml(10, 255000) });
    await call("import", "catalog", { cookie, filename: "offers.xml" });
    [p] = (await db.execute(sql`select stock_qty from products where id = ${PRODUCT}`)) as unknown as { stock_qty: number }[];
    expect(p.stock_qty).toBe(10);

    await db.execute(sql`delete from orders where number = ${number}`);
    await db.execute(sql`update onec_items set product_id = null where onec_id = ${ITEM}`);
    await db.execute(sql`update products set stock_qty = null, in_stock = true, price = 276000 where id = ${PRODUCT}`);
  });

  it("logs every step for /admin/onec", async () => {
    const { exchangeLog } = await import("./server");
    const log = await exchangeLog(40);
    expect(log.some((l) => l.mode === "import" && l.ok)).toBe(true);
    expect(log.some((l) => l.mode === "checkauth" && !l.ok)).toBe(true);
  });
});
