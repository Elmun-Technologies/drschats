/*
  The doctor reports' product table, folded in plain TypeScript so it can be
  tested without a database (./store.ts runs the two queries).
*/

export interface DoctorProductRow {
  slug: string;
  name: string;
  /** Families credited to a doctor who opened the product page (visitors who allowed analytics cookies). */
  viewers: number;
  /** …and who put it in the cart. */
  carts: number;
  orders: number;
  quantity: number;
  revenue: number;
  /** How many doctors' families bought it. */
  doctors: number;
  /** The doctor whose families bought the most of it (by quantity). */
  topDoctor: string | null;
}

/** Pure: folds per-doctor purchase rows and interest rows into one row per product. Pure, tested. */
export function mergeProductRows(
  bought: { slug: string; name: string | null; doctor_code: string; orders: number; quantity: number; revenue: string | number }[],
  interest: { slug: string; name: string | null; viewers: number; carts: number }[],
): DoctorProductRow[] {
  const bySlug = new Map<string, DoctorProductRow & { topQty: number }>();
  const row = (slug: string, name: string | null) => {
    let r = bySlug.get(slug);
    if (!r) {
      r = { slug, name: name || slug, viewers: 0, carts: 0, orders: 0, quantity: 0, revenue: 0, doctors: 0, topDoctor: null, topQty: 0 };
      bySlug.set(slug, r);
    } else if (name && r.name === slug) {
      r.name = name;
    }
    return r;
  };
  for (const b of bought) {
    if (!b.slug) continue;
    const r = row(b.slug, b.name);
    const qty = Number(b.quantity);
    r.orders += Number(b.orders);
    r.quantity += qty;
    r.revenue += Number(b.revenue);
    r.doctors += 1;
    if (qty > r.topQty || (qty === r.topQty && r.topDoctor && b.doctor_code < r.topDoctor)) {
      r.topQty = qty;
      r.topDoctor = b.doctor_code;
    }
  }
  for (const i of interest) {
    if (!i.slug) continue;
    const r = row(i.slug, i.name);
    r.viewers += Number(i.viewers);
    r.carts += Number(i.carts);
  }
  return [...bySlug.values()]
    .map(({ topQty: _topQty, ...r }) => r)
    .sort((a, b) => b.quantity - a.quantity || b.carts - a.carts || b.viewers - a.viewers || a.name.localeCompare(b.name));
}

