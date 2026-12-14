import { llmsTxt } from "@/lib/seo/llms";

// Hourly at runtime: the build has no database, so a static file would list the built-in catalogue and default delivery terms.
export const revalidate = 3600;

export async function GET() {
  return new Response(await llmsTxt(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
