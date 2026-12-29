import "server-only";

import { readPublicSettings, savePublicSettings } from "@/lib/integrations/site-settings";
import { parseYandexConfig, type YandexConfig } from "./protocol";

export async function readYandexConfig(): Promise<YandexConfig> {
  return parseYandexConfig((await readPublicSettings())["shipping.yandex"]);
}

export async function saveYandexConfig(config: YandexConfig, adminUserId: number): Promise<void> {
  await savePublicSettings({ "shipping.yandex": JSON.stringify(config) }, adminUserId);
}
