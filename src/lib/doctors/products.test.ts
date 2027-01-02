import { describe, expect, it } from "vitest";
import { mergeProductRows } from "./products";

describe("doctor product table", () => {
  it("adds up purchases across doctors and names the one who sold most", () => {
    const rows = mergeProductRows(
      [
        { slug: "picot-trilacta-1-400g", name: "Picot 1 Trilacta 400 g", doctor_code: "DR-006", orders: 2, quantity: 3, revenue: "507000" },
        { slug: "picot-trilacta-1-400g", name: "Picot 1 Trilacta 400 g", doctor_code: "DR-008", orders: 1, quantity: 5, revenue: 845000 },
        { slug: "picot-ar-1-400g", name: "Picot AR 1 400 g", doctor_code: "DR-006", orders: 1, quantity: 1, revenue: 188000 },
      ],
      [
        { slug: "picot-trilacta-1-400g", name: "Picot 1 Trilacta 400 g", viewers: 12, carts: 6 },
        { slug: "picot-pepti-junior-riz-800g", name: null, viewers: 4, carts: 1 },
      ],
    );
    expect(rows.map((r) => r.slug)).toEqual(["picot-trilacta-1-400g", "picot-ar-1-400g", "picot-pepti-junior-riz-800g"]);
    expect(rows[0]).toMatchObject({ orders: 3, quantity: 8, revenue: 1352000, doctors: 2, topDoctor: "DR-008", viewers: 12, carts: 6 });
    expect(rows[1]).toMatchObject({ quantity: 1, topDoctor: "DR-006", viewers: 0 });
    // Looked at and put in the cart, never bought: still listed, named by its slug.
    expect(rows[2]).toMatchObject({ name: "picot-pepti-junior-riz-800g", quantity: 0, carts: 1, topDoctor: null });
  });

  it("breaks a tie between doctors by the lower code", () => {
    const [row] = mergeProductRows(
      [
        { slug: "a", name: "A", doctor_code: "DR-010", orders: 1, quantity: 2, revenue: 1 },
        { slug: "a", name: "A", doctor_code: "DR-003", orders: 1, quantity: 2, revenue: 1 },
      ],
      [],
    );
    expect(row.topDoctor).toBe("DR-003");
  });
});
