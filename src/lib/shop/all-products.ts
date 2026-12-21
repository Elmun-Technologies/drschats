import { shopflow } from "@/lib/shopflow";
import type { CatalogueQuery, ProductListResult, ShopflowClient } from "@/lib/shopflow/types";

// Remote pages must agree on the total and make progress towards it. A repeated
// page must never replace a missing page, even when the item counts add up.
export async function collectProducts(source: ShopflowClient, params: CatalogueQuery): Promise<ProductListResult> {
  if (source.getAllProducts) return source.getAllProducts(params);

  const items: ProductListResult["items"] = [];
  const ids = new Set<string>();
  let total: number | undefined;
  for (let page = 1; ; page++) {
    const batch = await source.getProducts({ ...params, page, pageSize: 100 });
    total ??= batch.total;
    if (batch.incomplete || batch.page !== page || !Number.isSafeInteger(total) || total < 0 ||
        batch.total !== total || items.length + batch.items.length > total ||
        (!batch.items.length && items.length < total)) {
      throw new Error("Incomplete catalogue page " + page);
    }
    for (const item of batch.items) {
      if (ids.has(item.id)) throw new Error("Repeated catalogue item on page " + page);
      ids.add(item.id);
      items.push(item);
    }
    if (items.length === total) return { items, total, page: 1, pageSize: total };
  }
}

export async function getAllProducts(params: CatalogueQuery): Promise<ProductListResult> {
  try {
    return await collectProducts(shopflow, params);
  } catch (error) {
    console.error("[catalog] incomplete listing", error);
    return { items: [], total: 0, page: 1, pageSize: 0, incomplete: true };
  }
}
