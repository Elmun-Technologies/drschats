import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";
import { IntentLink } from "./IntentLink";

export const { redirect, usePathname, useRouter, getPathname } = createNavigation(routing);

/** The locale-aware link; prefetches on intent, not on scroll (IntentLink). */
export const Link = IntentLink;
