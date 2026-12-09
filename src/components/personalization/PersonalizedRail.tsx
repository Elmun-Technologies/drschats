"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ProductCard } from "@/components/product/ProductCard";
import type { Locale } from "@/lib/i18n/routing";
import type { CardProduct, RailProduct } from "@/components/product/card-product";
import { getUserProfile } from "@/lib/personalization/tracker";
import { getRecommendations } from "@/lib/personalization/engine";
import { useProfile } from "@/lib/profile/store";
import { hasSignal } from "@/lib/profile/types";
import { getPersonalOffers } from "@/app/actions/personalOffers";
import { useCart } from "@/lib/cart/store";
import { useRecoTracking } from "./RecoTracking";
import { cn } from "@/lib/utils";
import { H2, MARK, Marked } from "@/components/home/home-ui";

interface Props {
  allProducts: RailProduct[];
  excludeSlugs?: string[];
}

interface Entry {
  product: CardProduct;
  reasons: string[];
}

/*
  One "for you" rail, two sources, in this order:

  1. What the visitor *told* us — goals and ingredients saved on /profile or
     carried over from the quiz. These come back from the server with the
     topic and ingredient names that earned each place, so the rail can say
     why a product is there.
  2. What they *did* — the behavioural recommender, used when there is no
     saved profile yet. It cannot explain itself, so it shows no reasons.

  Two rails would compete for the same screen and the same products; the
  stated preference simply wins.
*/
export function PersonalizedRail({ allProducts, excludeSlugs = [] }: Props) {
  const t = useTranslations("home.forYou");
  const locale = useLocale() as Locale;
  const profile = useProfile((s) => s.profile);
  // What is already in the cart is not a recommendation.
  const inCart = useCart((s) => s.lines.map((l) => l.slug).join(","));
  const exclude = [...excludeSlugs, ...(inCart ? inCart.split(",") : [])];
  const [entries, setEntries] = useState<Entry[]>([]);
  const [stated, setStated] = useState(false);
  const tracking = useRecoTracking<HTMLDivElement>(
    "home_for_you",
    entries.map((e) => e.product),
  );

  useEffect(() => {
    let cancelled = false;

    async function resolve() {
      if (hasSignal(profile)) {
        const offers = await getPersonalOffers(
          { goals: profile.goals, ingredients: profile.focusIngredients, excludeSlugs: exclude },
          locale,
        );
        if (!cancelled && offers.length >= 2) {
          setEntries(offers);
          setStated(true);
          return;
        }
      }

      const behaviour = getUserProfile();
      // Fewer than two views is noise, not a preference.
      if (!behaviour || behaviour.views.length < 2) return;
      const recs = getRecommendations(allProducts, behaviour, exclude, 8);
      if (!cancelled && recs.length >= 2) {
        setEntries(recs.map((product) => ({ product, reasons: [] })));
        setStated(false);
      }
    }

    resolve();
    return () => {
      cancelled = true;
    };
    // `excludeSlugs` is a fresh array on every render from most callers, so it
    // is compared by content rather than identity.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allProducts, exclude.join(","), locale, profile]);

  if (entries.length === 0) return null;

  // Whole rows only, as in the home page's curated grid: eight picks on six
  // columns left two cards alone on a second, mostly empty line.
  const four = entries.length >= 4 ? entries.length - (entries.length % 4) : entries.length;
  const six = entries.length >= 6 ? entries.length - (entries.length % 6) : entries.length;

  return (
    <section aria-labelledby="for-you" className="wrap flex flex-col gap-3.5 lg:gap-6">
      <div className="flex flex-col gap-1">
        <h2 id="for-you" className={H2}>
          <Marked text={t("title")} part={t("titleHl")} className={MARK} />
        </h2>
        <p className="text-sm text-muted lg:text-[15px]">{stated ? t("subtitleStated") : t("subtitle")}</p>
      </div>
      <div ref={tracking.ref} onClickCapture={tracking.onClickCapture} className="no-scrollbar -mx-4 flex gap-2.5 overflow-x-auto px-4 md:mx-0 md:grid md:grid-cols-4 md:gap-x-3 md:gap-y-6 md:overflow-visible md:px-0 xl:grid-cols-6">
        {entries.map((entry, i) => (
          <div
            key={entry.product.id}
            className={cn(
              "flex h-full w-40 shrink-0 flex-col gap-2 md:w-auto",
              i >= four && "md:max-xl:hidden",
              i >= six && "xl:hidden",
            )}
          >
            {/* The card stretches; the reason line keeps its own height, so
                cards stay aligned whether or not they have one. */}
            <div className="flex-1">
              <ProductCard product={entry.product} index={i} />
            </div>
            {entry.reasons.length > 0 && (
              <p className="px-1 text-[13px] leading-snug text-ink-2">
                <span className="font-semibold text-ink">{t("because")}</span> {entry.reasons.join(" · ")}
              </p>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
