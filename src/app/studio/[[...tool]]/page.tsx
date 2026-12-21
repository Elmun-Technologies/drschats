"use client";

import { StudioFrame } from "@/components/admin/StudioFrame";
import config from "../../../../sanity.config";

export const dynamic = "force-dynamic";

export default function StudioPage() {
  return <StudioFrame config={config} />;
}
