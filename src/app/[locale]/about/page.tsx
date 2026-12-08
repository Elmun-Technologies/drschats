import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/lib/i18n/routing";
import { SITE_URL } from "@/lib/seo/metadata";
import { JsonLd, organizationLd, breadcrumbLd } from "@/lib/seo/jsonld";
import { BRAND } from "@/lib/brand";
import { cn } from "@/lib/utils";
import { HeadLink, SectionHead2, TONES } from "@/components/editorial/Editorial";
import { COMMERCE } from "@/lib/config/commerce";
import { getAllProducts } from "@/lib/shop/all-products";
import { Link } from "@/lib/i18n/navigation";
import { InfoShell } from "@/components/info/InfoShell";
import { staticPageMetadata } from "@/lib/seo/page-meta";
import { brandOf } from "@/lib/catalog/product-facts";

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return staticPageMetadata(locale, "about", "/about");
}

export default async function AboutPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("pages.v3");

  // Counted from the live catalogue, so the numbers cannot drift from it.
  const catalogue = await getAllProducts({ locale });
  const brandCounts = new Map<string, { slug: string; name: string; count: number }>();
  for (const p of catalogue.items) {
    const b = brandOf(p);
    if (!b) continue;
    const hit = brandCounts.get(b.name);
    if (hit) hit.count += 1;
    else brandCounts.set(b.name, { slug: b.slug, name: b.name, count: 1 });
  }
  const brandList = [...brandCounts.values()].sort((a, b) => b.count - a.count);
  const brands = brandList.map((b) => b.name);
  const hours = COMMERCE.delivery.tashkent.hours;
  const days = COMMERCE.returns.unopenedWindowDays;
  const stats = [
    { value: String(brands.length), label: t("about.statBrands") },
    { value: String(catalogue.total), label: t("about.statProducts") },
    { value: t("about.hours", { hours }), label: t("about.statDelivery") },
    { value: t("about.days", { days }), label: t("about.statReturns") },
  ];
  const values = t.raw("about.values") as { title: string; text: string }[];
  const valueTones = ["blue", "peach", "peri"] as const;
  const path = (t.raw("about.path") as { title: string; text: string }[]).map((s) => ({
    ...s,
    text: s.text.replace("{hours}", String(hours)),
  }));
  const pending = t("about.pending");
  const requisites = [
    { label: t("about.reqName"), value: BRAND.legalName },
    { label: t("about.reqImporter"), value: BRAND.legal.importer },
    { label: t("about.reqAddress"), value: locale === "ru" ? BRAND.legal.addressRu : BRAND.legal.address },
    { label: t("about.reqStir"), value: BRAND.legal.stir },
    { label: t("about.reqLicence"), value: BRAND.legal.licence || pending, muted: !BRAND.legal.licence },
    { label: t("about.reqPhone"), value: BRAND.contact.phone, href: `tel:${BRAND.contact.phoneHref}` },
    { label: t("about.reqEmail"), value: BRAND.contact.email, href: `mailto:${BRAND.contact.email}` },
  ];

  return (
    <InfoShell active="about" crumb={t("nav.about")}>
      <JsonLd data={organizationLd(locale)} />
      <JsonLd data={breadcrumbLd([{ name: t("nav.about"), url: `${SITE_URL}/${locale}/about` }])} />

      <div className="flex flex-col gap-8 lg:gap-10">
        <header className="flex flex-col gap-3 lg:gap-4">
          <h1 className="text-[34px] font-extrabold leading-[38px] tracking-[-0.02em] lg:text-[64px] lg:leading-[66px] lg:tracking-[-0.035em]">
            {t("about.title", { name: BRAND.name })}
          </h1>
          <p className="max-w-[660px] text-base leading-6 text-ink-1 lg:text-lg lg:leading-7">{t("about.lead")}</p>
          <p className="max-w-[660px] text-[15px] leading-6 text-ink-2 lg:text-base lg:leading-[26px]">
            {t("about.body", { brands: brands.join(", "), importer: BRAND.legal.importer })}
          </p>
        </header>

        <dl className="grid grid-cols-2 gap-x-4 gap-y-6 border-t-2 border-ink pt-5 lg:grid-cols-4 lg:gap-6 lg:pt-6">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col-reverse gap-1">
              <dt className="text-sm text-muted">{s.label}</dt>
              <dd className="text-[30px] font-extrabold leading-9 tracking-[-0.02em] lg:text-[46px] lg:leading-[50px]">{s.value}</dd>
            </div>
          ))}
        </dl>

        <div className="relative grid gap-3 overflow-hidden rounded-[24px] bg-ink p-6 text-white lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-8 lg:rounded-[32px] lg:px-11 lg:py-12">
          <span className="text-[13px] font-bold uppercase tracking-[0.08em] text-on-dark-2">{t("about.missionLabel")}</span>
          <p className="pr-6 text-[22px] font-extrabold leading-[30px] tracking-[-0.01em] lg:pr-14 lg:text-[30px] lg:leading-[40px]">{t("about.mission")}</p>
          <span aria-hidden className="absolute bottom-6 right-6 h-4 w-4 rounded-full bg-yellow lg:bottom-12 lg:right-12 lg:h-6 lg:w-6" />
        </div>
      </div>

      <section aria-labelledby="about-values" className="flex flex-col gap-5 lg:gap-7">
        <SectionHead2 id="about-values" eyebrow={t("about.valuesEyebrow")} title={t("about.valuesTitle")} />
        <div className="grid gap-3 md:grid-cols-3 lg:gap-4">
          {values.map((v, i) => (
            <div key={v.title} className={cn("flex flex-col gap-2 rounded-[24px] p-5 lg:p-7", TONES[valueTones[i % valueTones.length]].tint)}>
              <h3 className="text-xl font-extrabold lg:text-[22px]">{v.title}</h3>
              <p className="text-[15px] leading-[23px] text-ink-2">{v.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="about-path" className="flex flex-col gap-5 lg:gap-7">
        <SectionHead2 id="about-path" eyebrow={t("about.pathEyebrow")} title={t("about.pathTitle")} />
        <ol className="grid grid-cols-2 gap-x-4 gap-y-6 border-t-2 border-ink pt-5 lg:grid-cols-5 lg:gap-x-6 lg:pt-7">
          {path.map((s, i) => (
            <li key={s.title} className="flex flex-col gap-1.5">
              <span aria-hidden className="text-[34px] font-extrabold leading-10 tracking-[-0.02em] text-on-tint-mocha lg:text-[44px] lg:leading-[48px]">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-1 text-[17px] font-bold">{s.title}</h3>
              <p className="text-sm leading-[21px] text-ink-2">{s.text}</p>
            </li>
          ))}
        </ol>
        <p className="text-[15px] text-muted">{t("about.pathLead")}</p>
      </section>

      {brandList.length > 0 && (
        <section aria-labelledby="about-brands" className="flex flex-col gap-5 lg:gap-7">
          <SectionHead2 id="about-brands" eyebrow={t("about.brandsEyebrow")} title={t("about.brandsTitle", { count: brandList.length })} />
          <ul className="flex flex-wrap gap-2.5">
            {brandList.map((b) => (
              <li key={b.slug}>
                <Link
                  href={`/brands/${b.slug}`}
                  className="inline-flex h-12 items-center gap-2.5 rounded-sm bg-tile px-4 text-base font-bold hover:bg-tile-hover"
                >
                  {b.name}
                  <span className="text-[15px] font-semibold text-muted">{b.count}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="about-req" className="flex flex-col gap-5 lg:gap-7">
        <SectionHead2
          id="about-req"
          eyebrow={t("about.reqTitle")}
          title={t("about.reqHead")}
          aside={<HeadLink href="/requisites">{t("about.reqAll")}</HeadLink>}
        />
        <dl className="overflow-hidden rounded-[20px] border border-line">
          {requisites.map((r) => (
            <div key={r.label} className="flex flex-col gap-1 border-b border-line px-5 py-3.5 last:border-b-0 sm:grid sm:grid-cols-[240px_minmax(0,1fr)] sm:items-center sm:gap-6 lg:px-6 lg:py-4">
              <dt className="text-[15px] text-ink-2">{r.label}</dt>
              <dd className={cn("text-[15px] font-bold", "muted" in r && r.muted && "text-muted")}>
                {r.href ? <a href={r.href} className="hover:underline">{r.value}</a> : r.value}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </InfoShell>
  );
}
