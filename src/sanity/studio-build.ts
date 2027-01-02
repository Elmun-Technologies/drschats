/**
 * Whether the production image needs the Sanity Studio bundle.
 *
 * NEXT_PUBLIC_SANITY_PROJECT_ID is inlined at build time, so an image built
 * without a real id can never open the Studio: /studio answers 404 and
 * /admin/content/studio shows its "not configured" notice, whatever the runtime
 * flags say. Compiling the editor there only costs memory on the server that builds it.
 */
export function studioInBuild(env: Record<string, string | undefined>): boolean {
  if (env.BUILD_STANDALONE !== "1") return true;
  const projectId = env.NEXT_PUBLIC_SANITY_PROJECT_ID?.trim();
  return Boolean(projectId) && projectId !== "placeholder";
}
