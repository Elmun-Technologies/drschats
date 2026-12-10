import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/lib/i18n/routing";
import { InfoShell } from "@/components/info/InfoShell";
import { staticPageMetadata } from "@/lib/seo/page-meta";
import type { Metadata } from "next";
import { legalText } from "@/lib/legal/load";
import { LegalMarkdown } from "@/lib/legal/markdown";

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return staticPageMetadata(locale, "offer", "/offer");
}

/* The public offer: the contract the customer accepts by placing an order (src/content/legal/<locale>/offer.md). */
export default async function OfferPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const f = await getTranslations("footer");
  return (
    <InfoShell crumb={f("offer")}>
      <LegalMarkdown source={legalText(locale === "ru" ? "ru" : "uz", "offer")} />
    </InfoShell>
  );
}
