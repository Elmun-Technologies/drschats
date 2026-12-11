"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useCart } from "@/lib/cart/store";
import { SHOW_SAMPLE_SOCIAL_PROOF } from "@/lib/content/sample-social-proof";
import { useCommerce } from "@/lib/commerce/context";
import { isMiniApp } from "@/lib/telegram/mini-app";
import type { FirstOrderOffer } from "@/lib/promo/rules";
import type { LiveCampaign } from "@/lib/promo/campaign";

/*
  These widgets sit in the layout but none of them can be seen on first paint:
  the cart drawer waits for a click, the add-to-cart toast for an add, the
  back-to-top button for two screens of scrolling, the exit-intent popup for
  the pointer to leave the window, the purchase toast for a 35-second timer. Shipping their
  code in the initial chunk costs every visitor bytes they will mostly never
  execute.

  They are therefore imported on the first idle callback — early enough that
  the drawer is ready long before anyone reaches the cart button, late enough
  that it never competes with first paint. `isOpen` is still honoured directly
  so a click inside that first idle window cannot leave the drawer unmounted.
*/

const CartDrawer = dynamic(
  () => import("@/components/cart/CartDrawer").then((m) => m.CartDrawer),
  { ssr: false },
);
const ExitIntentPopup = dynamic(
  () => import("@/components/exit-intent/ExitIntentPopup").then((m) => m.ExitIntentPopup),
  { ssr: false },
);
const WelcomeOffer = dynamic(
  () => import("@/components/marketing/WelcomeOffer").then((m) => m.WelcomeOffer),
  { ssr: false },
);
const CampaignOffer = dynamic(
  () => import("@/components/marketing/CampaignOffer").then((m) => m.CampaignOffer),
  { ssr: false },
);
const QuizNudge = dynamic(
  () => import("@/components/marketing/QuizNudge").then((m) => m.QuizNudge),
  { ssr: false },
);
const Toaster = dynamic(
  () => import("@/components/ui/Toaster").then((m) => m.Toaster),
  { ssr: false },
);
const BackToTop = dynamic(
  () => import("@/components/ui/BackToTop").then((m) => m.BackToTop),
  { ssr: false },
);
const LivePurchaseToast = dynamic(
  () => import("@/components/social-proof/LivePurchaseToast").then((m) => m.LivePurchaseToast),
  { ssr: false },
);

/**
 * `firstOrder` — what the welcome card may promise (lib/promo/offer.ts); off means no card.
 * `campaign` — the running campaign code (lib/promo/campaign-store.ts): its card takes the welcome slot, and the exit card repeats the code.
 */
export function DeferredUi({ firstOrder, campaign }: { firstOrder: FirstOrderOffer; campaign: LiveCampaign | null }) {
  const [ready, setReady] = useState(false);
  // Inside Telegram the shop has no cookie wall, no exit-intent popup and no
  // welcome modal: a Mini App is a session the customer started on purpose.
  const [miniApp, setMiniApp] = useState(false);
  const cartOpen = useCart((s) => s.isOpen);
  // A popup switched off in /admin/commerce is not even loaded.
  const { popups } = useCommerce();

  useEffect(() => {
    const schedule =
      typeof window.requestIdleCallback === "function"
        ? window.requestIdleCallback
        : (cb: () => void) => window.setTimeout(cb, 200);
    const handle = schedule(() => setReady(true));
    setMiniApp(isMiniApp());

    return () => {
      if (typeof window.cancelIdleCallback === "function" && typeof handle === "number") {
        window.cancelIdleCallback(handle);
      }
    };
  }, []);

  if (!ready && !cartOpen) return null;

  return (
    <>
      <CartDrawer />
      <Toaster />
      <BackToTop />
      {!miniApp && popups.exit.enabled && <ExitIntentPopup campaign={campaign} />}
      {!miniApp && popups.welcome.enabled && campaign && <CampaignOffer campaign={campaign} />}
      {!miniApp && popups.welcome.enabled && !campaign && firstOrder.mode !== "off" && <WelcomeOffer offer={firstOrder} />}
      {!miniApp && popups.quiz.enabled && <QuizNudge />}
      {/* The toast narrates purchases nobody made until the flag says a demo
          deployment wants to see it working. Kept out of the dynamic import
          above so its bundle is not even fetched when it will never render. */}
      {!miniApp && SHOW_SAMPLE_SOCIAL_PROOF && <LivePurchaseToast />}
    </>
  );
}
