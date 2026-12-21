"use client";

import dynamic from "next/dynamic";
import type { Config } from "sanity";

const Studio = dynamic(() => import("sanity").then((mod) => mod.Studio), { ssr: false });

export function StudioFrame({ config }: { config: Config }) {
  return (
    <div id="sanity" style={{ height: "100dvh", overflow: "auto", overscrollBehavior: "none" }}>
      <Studio config={config} />
    </div>
  );
}
