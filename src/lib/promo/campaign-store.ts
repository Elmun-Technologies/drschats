import "server-only";

import { unstable_cache } from "next/cache";
import { inArray } from "drizzle-orm";
import { getDb, isDbConfigured } from "@/lib/db/client";
import { promoCodes } from "@/lib/db/schema";
import { SITE_SETTINGS_TAG } from "@/lib/integrations/site-settings";
import { ORDERS_IN_DB } from "@/lib/shopflow";
import type { Locale } from "@/lib/i18n/routing";
import { liveCampaign, NEW_YEAR_CAMPAIGN, type CampaignRow, type CartCampaign, type LiveCampaign } from "./campaign";

/* Dates do not survive unstable_cache's JSON round trip, so the cache holds ISO strings. */
const cachedRows = unstable_cache(
  async (): Promise<CampaignRow[]> => {
    const rows = await getDb()
      .select()
      .from(promoCodes)
      .where(inArray(promoCodes.code, Object.values(NEW_YEAR_CAMPAIGN.codes)));
    return rows.map((r) => ({
      code: r.code,
      kind: r.kind,
      value: r.value,
      startsAt: r.startsAt?.toISOString() ?? null,
      endsAt: r.endsAt?.toISOString() ?? null,
      active: r.active,
      maxUses: r.maxUses,
      uses: r.uses,
      phone9: r.phone9,
      productSlugs: r.productSlugs,
    }));
  },
  ["promo-campaign-v2"],
  { tags: [SITE_SETTINGS_TAG], revalidate: 300 },
);

/** The New Year code with the products it covers, for the cart — null without a database, on a read error, or after it ends. */
export async function getCartCampaign(locale: Locale): Promise<CartCampaign | null> {
  if (!ORDERS_IN_DB || !isDbConfigured) return null;
  try {
    return liveCampaign(await cachedRows(), locale);
  } catch {
    return null;
  }
}

/** What every page's popup and banner need: the code without its product list, which would only add weight to the HTML. */
export async function getLiveCampaign(locale: Locale): Promise<LiveCampaign | null> {
  const campaign = await getCartCampaign(locale);
  if (!campaign) return null;
  const { code, display, percent, endsAt, href } = campaign;
  return { code, display, percent, endsAt, href };
}
