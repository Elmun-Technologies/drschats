import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

if (!process.env.TEST_DATABASE_URL?.trim()) {
  throw new Error("Set TEST_DATABASE_URL to a migrated disposable PostgreSQL database");
}
const vitest = fileURLToPath(new URL("../../node_modules/vitest/vitest.mjs", import.meta.url));
const result = spawnSync(process.execPath, [
  vitest, "run", ".db.test.ts", "--no-file-parallelism", "--testTimeout=60000", "--hookTimeout=60000",
], { stdio: "inherit" });
process.exitCode = result.status ?? 1;
