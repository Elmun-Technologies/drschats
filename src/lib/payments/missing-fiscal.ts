import { sql } from "drizzle-orm";

/** Shared by checkout, the integrations warning and its admin product filter. */
export const missingFiscalCodes = sql<boolean>`(coalesce(mxik_code, '') !~ '^[0-9]{17}$' or coalesce(package_code, '') !~ '^[0-9]{1,20}$')`;
