import { Suspense } from "react";
import { COUPLES_HREF } from "@/lib/catalog/adult";
import "@/styles/globals.css";
import type { ReactNode } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
import { setRequestLocale, getMessages, getTranslations } from "next-intl/server";
import { routing, isLocale, localeHtmlLang, type Locale } from "@/lib/i18n/routing";
import { pickMessages } from "@/lib/i18n/client-messages";
import { shopflow } from "@/lib/shopflow";
import { PromotionsProvider } from "@/lib/cart/promotions-context";
import { populatedTopicPaths } from "@/lib/content/nav-sections";
import { MotionPreferences } from "@/components/animation/MotionPreferences";
import { TopBar } from "@/components/layout/TopBar";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CookieConsent } from "@/components/layout/CookieConsent";
import { DeferredUi } from "@/components/layout/DeferredUi";
import { TelegramMiniApp } from "@/components/telegram/TelegramMiniApp";
import { Analytics } from "@/components/analytics/Analytics";
import { SITE_NAME, SITE_URL } from "@/lib/seo/metadata";
import { MobileBottomNav } from "@/components/nav/MobileBottomNav";
import { toMenuDeal } from "@/components/layout/menu-deal";
import { ServiceWorkerRegistration } from "@/components/pwa/ServiceWorkerRegistration";
import { RouteAnalytics } from "@/components/analytics/RouteAnalytics";
import { CartJourney } from "@/components/analytics/CartJourney";
import { getPublicSettings } from "@/lib/integrations/site-settings";
import { firstOrderOffer } from "@/lib/promo/offer";
import { getLiveCampaign } from "@/lib/promo/campaign-store";
import { getAnnouncements, getBanners, liveExperiments } from "@/lib/merch/store";
import { abHeadScript } from "@/lib/merch/ab";
import { CONSENT_HEAD_SCRIPT } from "@/lib/analytics/consent-head";
import { ReferralCapture } from "@/components/checkout/ReferralCapture";
import { PromoStrip } from "@/components/marketing/AnnouncementBar";
import { getCommerceSettings } from "@/lib/commerce/server";
import { getOnlineProviders } from "@/lib/payments/availability";
import { CommerceProvider } from "@/lib/commerce/context";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

/*
  Search Console / Yandex.Webmaster / Bing ownership tokens, entered in
  /admin/integrations (the deploy env still works as a fallback). An unset
  one emits nothing rather than an empty tag.
*/
export async function generateMetadata(): Promise<Metadata> {
  const saved = await getPublicSettings();
  const google = saved["verify.google"] ?? process.env.GOOGLE_SITE_VERIFICATION;
  const yandex = saved["verify.yandex"] ?? process.env.YANDEX_VERIFICATION;
  const bing = saved["verify.bing"];
  return {
    metadataBase: new URL(SITE_URL),
    /*
      A page that names only itself ("Tanlanganlar", the checkout success
      screen) still reads as the shop in a tab or a result. page-meta titles
      already carry the brand and set an absolute title, so it is never doubled.
    */
    title: { default: SITE_NAME, template: `%s — ${SITE_NAME}` },
    verification: {
      ...(google ? { google } : {}),
      ...(yandex ? { yandex } : {}),
      ...(bing ? { other: { "msvalidate.01": bing } } : {}),
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  setRequestLocale(locale);

  // Categories are layout data now that the header's catalogue menu lists
  // them; the read is cached and revalidated like the promotions beside it.
  const [messages, promotions, categories, topicPaths, tc, deals, firstOrder, announcements, strips, commerce, experiments, onlineProviders, campaign] = await Promise.all([
    getMessages(),
    shopflow.getPromotions(locale as Locale).catch(() => []),
    shopflow.getCategories(locale as Locale).catch(() => []),
    populatedTopicPaths(),
    getTranslations("common"),
    shopflow
      .getProducts({ locale: locale as Locale, assortment: "core", sort: "deals", pageSize: 1 })
      .catch(() => null),
    firstOrderOffer(),
    getAnnouncements(locale as Locale),
    getBanners("strip", locale as Locale),
    getCommerceSettings(),
    liveExperiments(locale as Locale),
    getOnlineProviders().catch(() => []),
    getLiveCampaign(locale as Locale),
  ]);
  const navPaths = [...topicPaths, COUPLES_HREF];
  const weeklyDeal = toMenuDeal(deals?.items[0]);

  return (
    // suppressHydrationWarning: the head scripts below set data-ab (lib/merch/ab.ts) and data-consented on <html> before React hydrates.
    <html lang={localeHtmlLang[locale as Locale]} suppressHydrationWarning>
      <head>
        {/* The cookie bar is in the HTML so it paints with the page (it was the
            phone LCP at 5 s when it mounted after hydration); a visitor who
            already answered never sees it — this hides it before the first paint. */}
        <script dangerouslySetInnerHTML={{ __html: CONSENT_HEAD_SCRIPT }} />
        {/* Picks each running banner test's variant from the gv_ab cookie before the first paint — no layout shift, the page stays cached. */}
        {experiments.length > 0 && <script dangerouslySetInnerHTML={{ __html: abHeadScript(experiments) }} />}
        <link rel="manifest" href="/manifest.json" />
        {/* Latin Onest is on every first paint, and Cyrillic Onest on every
            /ru one; the other subsets load only when a page needs their
            characters. The wordmark is an image (BRAND.logo), not a font. */}
        <link rel="preload" href="/fonts/onest-v11/onest-latin.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        {locale === "ru" && (
          <link rel="preload" href="/fonts/onest-v11/onest-cyrillic.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        )}
        <meta name="theme-color" content="#ffffff" />
      </head>
      <body className="grain min-h-screen antialiased">
        <NextIntlClientProvider messages={pickMessages(messages)}>
          <PromotionsProvider promotions={promotions}>
          <CommerceProvider settings={commerce}>
            <a
              href="#main-content"
              className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
            >
              {tc("skipToContent")}
            </a>
            <MotionPreferences>
              <TopBar announcements={announcements} />
              <Header categories={categories} topicPaths={navPaths} deal={weeklyDeal} announcements={announcements} />
              {strips.length > 0 && <PromoStrip banners={strips} />}
              {/* The tab bar is fixed, so its height is reserved twice: here, so
                  the seam between main and footer never rests under it, and
                  again at the end of the footer, which is what actually runs
                  beneath it when scrolled to the bottom. */}
              <main id="main-content" className="pb-[var(--bottom-nav)]">{children}</main>
              <Footer categories={categories} topicPaths={navPaths} onlineProviders={onlineProviders} />
              <CookieConsent />
              <MobileBottomNav categories={categories} topicPaths={navPaths} />
              <DeferredUi firstOrder={firstOrder} campaign={campaign} />
            </MotionPreferences>
          </CommerceProvider>
          </PromotionsProvider>
          <TelegramMiniApp />
        </NextIntlClientProvider>
        <Analytics />
        <CartJourney />
        {/* useSearchParams: its own Suspense boundary so static pages stay static. */}
        <Suspense fallback={null}>
          <RouteAnalytics />
          <ReferralCapture />
        </Suspense>
        <ServiceWorkerRegistration />
      </body>
    </html>
  );
}
