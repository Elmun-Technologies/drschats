"use client";

import { StudioFrame } from "@/components/admin/StudioFrame";
import config from "../../../sanity.config";

const embeddedConfig = { ...config, basePath: "/admin/content/studio" };

/** Sanity editor hosted inside the authenticated govita admin shell. */
export function AdminSanityStudio() {
  return <StudioFrame config={embeddedConfig} />;
}
