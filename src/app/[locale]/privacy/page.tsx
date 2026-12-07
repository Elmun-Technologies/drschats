import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/lib/i18n/routing";
import { staticPageMetadata } from "@/lib/seo/page-meta";
import { SITE_URL } from "@/lib/seo/metadata";
import { JsonLd, breadcrumbLd } from "@/lib/seo/jsonld";
import { InfoShell } from "@/components/info/InfoShell";
import { legalText } from "@/lib/legal/load";
import { LegalMarkdown } from "@/lib/legal/markdown";

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return staticPageMetadata(locale, "privacy", "/privacy");
}

/*
  The privacy policy and the consent texts (the forms the site shows) are one
  page: the policy first, the consents after it under their own heading.
  Wording comes from the lawyer's files (src/content/legal), not from messages.
*/
export default async function PrivacyPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("privacy");
  const lang = locale === "ru" ? "ru" : "uz";

  return (
    <InfoShell crumb={t("title")}>
      <JsonLd data={breadcrumbLd([{ name: t("title"), url: `${SITE_URL}/${locale}/privacy` }])} />
      <LegalMarkdown source={legalText(lang, "privacy")} />
      <div id="rozilik" className="scroll-mt-24 border-t border-line pt-6">
        <LegalMarkdown source={legalText(lang, "consents")} sectionTitle />
      </div>
    </InfoShell>
  );
}
