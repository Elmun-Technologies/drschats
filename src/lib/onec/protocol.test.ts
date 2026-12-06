import { describe, expect, it } from "vitest";
import {
  allocateDiscount,
  basicAuthOk,
  decodeXml,
  fileKind,
  issueToken,
  offersByItem,
  ordersXml,
  parseCommerceML,
  parseOnecConfig,
  retailPrice,
  siteStock,
  tokenOk,
  type ExportOrder,
} from "./protocol";

const IMPORT_XML = `<?xml version="1.0" encoding="UTF-8"?>
<КоммерческаяИнформация xmlns="urn:1C.ru:commerceml_2" ВерсияСхемы="2.08" ДатаФормирования="2026-11-29T10:00:00">
  <Классификатор><Ид>cls</Ид><Наименование>Классификатор</Наименование></Классификатор>
  <Каталог СодержитТолькоИзменения="false">
    <Ид>cat</Ид>
    <Товары>
      <Товар>
        <Ид>a1b2c3d4-0001</Ид>
        <Артикул>SE-NF-30</Артикул>
        <Наименование>Swiss Energy Neuroforce №30</Наименование>
        <БазоваяЕдиница Код="796" НаименованиеПолное="Штука">шт</БазоваяЕдиница>
        <Штрихкод>7640123450011</Штрихкод>
      </Товар>
      <Товар Статус="Удален">
        <Ид>a1b2c3d4-0002</Ид>
        <Наименование>Снятый товар &amp; Ко</Наименование>
      </Товар>
    </Товары>
  </Каталог>
</КоммерческаяИнформация>`;

const OFFERS_XML = `<?xml version="1.0" encoding="UTF-8"?>
<КоммерческаяИнформация ВерсияСхемы="2.08">
  <ПакетПредложений СодержитТолькоИзменения="false">
    <ТипыЦен>
      <ТипЦены><Ид>pt-opt</Ид><Наименование>Оптовая</Наименование><Валюта>UZS</Валюта></ТипЦены>
      <ТипЦены><Ид>pt-ret</Ид><Наименование>Розничная</Наименование><Валюта>UZS</Валюта></ТипЦены>
    </ТипыЦен>
    <Предложения>
      <Предложение>
        <Ид>a1b2c3d4-0001</Ид>
        <Наименование>Swiss Energy Neuroforce №30</Наименование>
        <Цены>
          <Цена><ИдТипаЦены>pt-opt</ИдТипаЦены><ЦенаЗаЕдиницу>80000.00</ЦенаЗаЕдиницу></Цена>
          <Цена><ИдТипаЦены>pt-ret</ИдТипаЦены><ЦенаЗаЕдиницу>96 000,00</ЦенаЗаЕдиницу></Цена>
        </Цены>
        <Количество>12.000</Количество>
      </Предложение>
      <Предложение>
        <Ид>a1b2c3d4-0003#v1</Ид>
        <Наименование>Вариант 1</Наименование>
        <Склад ИдСклада="s1" КоличествоНаСкладе="2"/>
        <Склад ИдСклада="s2" КоличествоНаСкладе="3"/>
      </Предложение>
      <Предложение>
        <Ид>a1b2c3d4-0003#v2</Ид>
        <Наименование>Вариант 2</Наименование>
        <Количество>4</Количество>
      </Предложение>
    </Предложения>
  </ПакетПредложений>
</КоммерческаяИнформация>`;

describe("1C settings and session", () => {
  it("reads the panel's JSON and keeps defaults for what is missing or wrong", () => {
    expect(parseOnecConfig(null)).toMatchObject({ enabled: false, subtractPending: true, exportOrders: true, currency: "UZS" });
    expect(parseOnecConfig('{"enabled":true,"priceFrom1c":true,"priceType":"Розничная","exportFrom":"2026-11-30"}')).toMatchObject({
      enabled: true,
      priceFrom1c: true,
      priceType: "Розничная",
      exportFrom: "2026-11-30",
    });
    expect(parseOnecConfig('{"exportFrom":"yesterday"}').exportFrom).toBe("");
    expect(parseOnecConfig("{not json").enabled).toBe(false);
  });

  it("checks Basic credentials exactly", () => {
    const header = `Basic ${Buffer.from("site:correct-horse-battery").toString("base64")}`;
    expect(basicAuthOk(header, "site", "correct-horse-battery")).toBe(true);
    expect(basicAuthOk(header, "site", "correct-horse-batterY")).toBe(false);
    expect(basicAuthOk(header, "", "")).toBe(false);
    expect(basicAuthOk(null, "site", "x")).toBe(false);
    expect(basicAuthOk(`Basic ${Buffer.from("site:pass:with:colons").toString("base64")}`, "site", "pass:with:colons")).toBe(true);
  });

  it("issues a session token that the password alone can check, and that expires", () => {
    const now = Date.UTC(2026, 10, 29, 10);
    const token = issueToken("correct-horse-battery", now);
    expect(tokenOk(token, "correct-horse-battery", now + 60_000)).toBe(true);
    expect(tokenOk(token, "another-password-12", now + 60_000)).toBe(false);
    expect(tokenOk(token, "correct-horse-battery", now + 3 * 60 * 60_000)).toBe(false);
    expect(tokenOk(`${token}x`, "correct-horse-battery", now)).toBe(false);
  });

  it("keeps XML files, drops pictures and refuses paths out of the exchange", () => {
    expect(fileKind("import.xml")).toBe("xml");
    expect(fileKind("offers0_1.xml")).toBe("xml");
    expect(fileKind("import_files/ab/abc.jpg")).toBe("image");
    expect(fileKind("../etc/passwd")).toBe("bad");
    expect(fileKind("/abs.xml")).toBe("bad");
  });

  it("decodes windows-1251 when the declaration says so", () => {
    const bytes = new Uint8Array([...Buffer.from('<?xml version="1.0" encoding="windows-1251"?><a>'), 0xd2, 0xee, 0xe2, 0xe0, 0xf0, ...Buffer.from("</a>")]);
    expect(decodeXml(bytes)).toContain("<a>Товар</a>");
    expect(decodeXml(new Uint8Array([0xef, 0xbb, 0xbf, ...Buffer.from("<a/>")]))).toBe("<a/>");
  });
});

describe("1C catalogue files", () => {
  it("reads items from import.xml, the deleted one marked", () => {
    const parsed = parseCommerceML(IMPORT_XML);
    expect(parsed.items).toHaveLength(2);
    expect(parsed.items[0]).toEqual({
      id: "a1b2c3d4-0001",
      name: "Swiss Energy Neuroforce №30",
      article: "SE-NF-30",
      barcode: "7640123450011",
      unit: "шт",
      deleted: false,
    });
    expect(parsed.items[1]).toMatchObject({ name: "Снятый товар & Ко", deleted: true });
    expect(parsed.offers).toEqual([]);
  });

  it("reads quantities and the chosen retail price from offers.xml", () => {
    const parsed = parseCommerceML(OFFERS_XML);
    expect(parsed.priceTypes.map((p) => p.name)).toEqual(["Оптовая", "Розничная"]);
    const first = parsed.offers[0];
    expect(first.quantity).toBe(12);
    expect(retailPrice(first, parsed.priceTypes, "Розничная")).toBe(96000);
    expect(retailPrice(first, parsed.priceTypes, "")).toBe(80000);
    expect(retailPrice(first, parsed.priceTypes, "Нет такой")).toBeNull();
    expect(parsed.offers[1].quantity).toBe(5);
  });

  it("adds variant offers up to their item", () => {
    const parsed = parseCommerceML(OFFERS_XML);
    const byItem = offersByItem(parsed.offers, new Set(["a1b2c3d4-0001", "a1b2c3d4-0003"]));
    expect(byItem.get("a1b2c3d4-0001")?.quantity).toBe(12);
    expect(byItem.get("a1b2c3d4-0003")?.quantity).toBe(9);
  });

  it("reads CommerceML 3 rests", () => {
    const xml = `<КоммерческаяИнформация><ПакетПредложений><Предложения><Предложение><Ид>x</Ид>
      <Остатки><Остаток><Склад><Ид>s</Ид><Количество>7</Количество></Склад></Остаток></Остатки>
    </Предложение></Предложения></ПакетПредложений></КоммерческаяИнформация>`;
    expect(parseCommerceML(xml).offers[0].quantity).toBe(7);
  });

  it("gives the site 1C's count less what site orders still hold, never below zero", () => {
    expect(siteStock(12, 3, true)).toBe(9);
    expect(siteStock(12, 3, false)).toBe(12);
    expect(siteStock(2, 5, true)).toBe(0);
    expect(siteStock(4.7, 0, true)).toBe(4);
  });
});

describe("orders for 1C", () => {
  const order: ExportOrder = {
    number: "GV-000014",
    createdAt: new Date("2026-11-29T18:10:00Z"),
    status: "new",
    paymentStatus: "paid",
    paymentMethod: "online",
    paymentProvider: "payme",
    source: "site",
    customer: { name: "Aziz <Test>", phone: "+998901234567" },
    delivery: { method: "courier", region: "samarkand", address: "Samarqand, Registon 1", discreet: true },
    lines: [
      { onecId: "a1b2c3d4-0001", slug: "neuroforce", name: "Neuroforce", quantity: 2, unitPrice: 50000 },
      { onecId: null, slug: "omega-3", name: "Omega-3", quantity: 1, unitPrice: 30000 },
    ],
    shipping: 30000,
    total: 147000,
  };

  it("spreads the order discount over the lines so they add up to what was paid", () => {
    const allocated = allocateDiscount(order.lines, order.shipping, order.total);
    const lines = allocated.reduce((sum, a) => sum + a.sum, 0);
    expect(lines + order.shipping).toBe(order.total);
    expect(allocated.reduce((sum, a) => sum + a.discount, 0)).toBe(13000);
    expect(allocateDiscount(order.lines, 0, 130000).every((a) => a.discount === 0)).toBe(true);
  });

  it("writes a CommerceML document 1C imports as «Заказ клиента», escaped and in Tashkent time", () => {
    const xml = ordersXml([order], "UZS", new Date("2026-11-29T19:00:00Z"));
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(xml).toContain("<Номер>GV-000014</Номер>");
    expect(xml).toContain("<Дата>2026-11-29</Дата>");
    expect(xml).toContain("<Время>23:10:00</Время>");
    expect(xml).toContain("<Сумма>147000.00</Сумма>");
    expect(xml).toContain("<Ид>a1b2c3d4-0001</Ид>");
    expect(xml).toContain("<Ид>site-omega-3</Ид>");
    expect(xml).toContain("<Ид>ORDER_DELIVERY</Ид>");
    expect(xml).toContain("Aziz &lt;Test&gt;");
    expect(xml).toContain("<Значение>Payme</Значение>");
    expect(xml).toContain("ЧЁРНЫЙ ПАКЕТ");
    // It parses back: well-formed XML with one document and three lines.
    const back = parseCommerceML(xml);
    expect(back).toBeTruthy();
    expect((xml.match(/<Товар>/g) ?? []).length).toBe(3);
  });
});
