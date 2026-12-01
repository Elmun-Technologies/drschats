"use client";

import { forwardRef, type ComponentProps } from "react";
import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

const nav = createNavigation(routing);
const BaseLink = nav.Link;

type Props = ComponentProps<typeof BaseLink>;

/*
  Next prefetches every link that scrolls into view. The home page has ~140
  of them, and each prefetch parses a full page payload on the main thread:
  on a mid-range phone that alone held the page unresponsive for seconds.
  Links now prefetch on intent (pointer over, touch start, keyboard focus),
  which still lands well before the click. `prefetch` passed explicitly wins.
*/
export const IntentLink = forwardRef<HTMLAnchorElement, Props>(function IntentLink(
  { prefetch, onMouseEnter, onTouchStart, onFocus, ...props },
  ref,
) {
  const router = nav.useRouter();
  if (prefetch !== undefined) {
    return <BaseLink ref={ref} prefetch={prefetch} onMouseEnter={onMouseEnter} onTouchStart={onTouchStart} onFocus={onFocus} {...props} />;
  }
  const warm = () => {
    try {
      router.prefetch(props.href as Parameters<typeof router.prefetch>[0]);
    } catch {
      // A prefetch is a hint; navigation still works without it.
    }
  };
  return (
    <BaseLink
      ref={ref}
      prefetch={false}
      onMouseEnter={(e) => {
        warm();
        onMouseEnter?.(e);
      }}
      onTouchStart={(e) => {
        warm();
        onTouchStart?.(e);
      }}
      onFocus={(e) => {
        warm();
        onFocus?.(e);
      }}
      {...props}
    />
  );
});
