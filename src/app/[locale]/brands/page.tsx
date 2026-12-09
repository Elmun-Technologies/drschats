import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/lib/i18n/routing";
import { Link } from "@/lib/i18n/navigation";
import { shopflow } from "@/lib/shopflow";
import { getAllProducts } from "@/lib/shop/all-products";
import { SITE_URL } from "@/lib/seo/metadata";
import { JsonLd, itemListLd, breadcrumbLd } from "@/lib/seo/jsonld";
import { getBrandInfos, type BrandInfo } from "@/lib/content/brand-info";
import { PHARMACY_CHAINS } from "@/lib/content/pharmacies";
import { Chip } from "@/components/ui/Chip";
import { staticPageMetadata } from "@/lib/seo/page-meta";
import { cutoutOf } from "@/lib/catalog/product-facts";
import { cn } from "@/lib/utils";
import { ArrowIcon, BrandMark, BrandShelf, Kicker, LEAD_BRAND, LineList, brandLines } from "@/components/brands/BrandParts";
import { FactTiles } from "@/components/ui/FactTiles";

export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return staticPageMetadata(locale, "brands", "/brands");
}

/*
  Design v2: BrandsIndex. The head with the catalogue's own figures, the lead
  brand as a panel with its lines and pack shots on a shelf, the other brands
  as cards, and the import band. The country filter stays a URL (?country=).
*/
export default async function BrandsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: Locale }>;
  searchParams: Promise<{ country?: string }>;
}) {
  const { locale } = await params;
  const { country } = await searchParams;
  setRequestLocale(locale);

  const [t, tb, tp, listing, categories] = await Promise.all([
    getTranslations("pages.brands"),
    getTranslations("shop.brands"),
    getTranslations("product"),
    getAllProducts({ locale, sort: "popular" }),
    shopflow.getCategories(locale),
  ]);
  const brands = await getBrandInfos(locale, listing.items);
  const countries = [...new Set(brands.map((b) => b.country).filter((c): c is string => Boolean(c)))];
  const shown = country ? brands.filter((b) => b.country === country) : brands;
  const lead = country ? undefined : shown.find((b) => b.slug === LEAD_BRAND && b.products.length > 0);
  const others = shown.filter((b) => b !== lead);
  const leadLines = lead ? brandLines(lead.products, categories) : [];
  const productCount = brands.reduce((n, b) => n + b.products.length, 0);

  const facts = [
    { value: String(brands.length), label: tb("v2.brandsLabel", { n: brands.length }) },
    ...(countries.length > 0 ? [{ value: String(countries.length), label: tb("v2.countriesLabel", { n: countries.length, list: countries.join(", ") }) }] : []),
    { value: String(productCount), label: tb("inCatalog") },
    { value: tb("v2.officialValue"), label: tb("v2.officialLabel") },
  ];

  return (
    <div className="wrap flex flex-col pb-12 pt-1 lg:pb-24 lg:pt-[22px]">
      <JsonLd data={itemListLd(t("title"), brands.map((b) => ({ name: b.name, description: b.text ?? undefined })))} />
      <JsonLd data={breadcrumbLd([{ name: t("crumb"), url: `${SITE_URL}/${locale}/brands` }])} />
      <nav aria-label={tp("breadcrumbHome")} className="hidden gap-2 text-sm text-muted lg:flex">
        <Link href="/" className="hover:text-ink">{tp("breadcrumbHome")}</Link>
        <span aria-hidden>/</span>
        <span className="font-semibold text-ink">{t("crumb")}</span>
      </nav>

      <header className="flex flex-col gap-3 pt-2 lg:flex-row lg:items-end lg:justify-between lg:gap-10 lg:pt-[18px]">
        <h1 className="text-[40px] font-extrabold leading-[44px] tracking-[-0.03em] lg:text-[64px] lg:leading-[66px] lg:tracking-[-0.04em]">{t("title")}</h1>
        <p className="max-w-[460px] text-[15px] leading-[23px] text-ink-2 lg:text-[17px] lg:leading-[26px]">{t("subtitle")}</p>
      </header>

      <div className="mt-6 lg:mt-7">
        <FactTiles facts={facts} />
      </div>

      {lead && <LeadPanel brand={lead} lines={leadLines} cta={tb("v2.productsCount", { n: lead.products.length })} />}

      <section aria-labelledby="brands-others" className="flex flex-col gap-5 pt-12 lg:gap-7 lg:pt-24">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between lg:gap-8">
          <div className="flex flex-col gap-1.5 lg:gap-2">
            <Kicker>{tb("v2.othersKicker")}</Kicker>
            <h2 id="brands-others" className="text-[26px] font-extrabold leading-8 tracking-[-0.02em] lg:text-[40px] lg:leading-[46px] lg:tracking-[-0.025em]">
              {country ?? (lead ? tb("v2.othersTitle") : t("title"))}
            </h2>
          </div>
          {countries.length > 1 && (
            <nav aria-label={tb("v2.countryFilter")} className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:flex-wrap lg:justify-end lg:px-0">
              <Chip href="/brands" active={!country}>{tb("all")}</Chip>
              {countries.map((c) => (
                <Chip key={c} href={`/brands?country=${encodeURIComponent(c)}`} active={country === c}>
                  {c}
                </Chip>
              ))}
            </nav>
          )}
        </div>

        <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {others.map((b) => (
            <li key={b.slug} className="h-full">
              <BrandCard brand={b} count={tb("v2.productsCount", { n: b.products.length })} />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="brands-import" className="mt-12 grid overflow-hidden rounded-[24px] bg-ink text-white lg:mt-24 lg:grid-cols-2 lg:rounded-[32px]">
        <div className="relative h-[200px] lg:h-auto lg:min-h-[420px]">
          <Image src="/images/bank/warehouse-packing.webp" alt={tb("v2.importPhotoAlt")} fill sizes="(max-width: 1023px) 100vw, 648px" className="object-cover" />
        </div>
        <div className="flex flex-col gap-4 p-6 lg:gap-[18px] lg:p-[52px]">
          <span className="text-xs font-bold uppercase tracking-[0.08em] text-on-dark-2 lg:text-sm">{tb("importTitle")}</span>
          <h2 id="brands-import" className="text-[26px] font-extrabold leading-8 tracking-[-0.02em] lg:text-[38px] lg:leading-[44px] lg:tracking-[-0.025em]">
            {tb("v2.importHeading")}
          </h2>
          <ol className="border-t border-white/15">
            {[tb("v2.importStep1"), tb("v2.importStep2"), tb("v2.importStep3", { n: PHARMACY_CHAINS.length })].map((s, i) => (
              <li key={s} className="flex gap-4 border-b border-white/15 py-4 lg:gap-[18px]">
                <span aria-hidden className="min-w-7 text-[15px] font-bold text-on-dark-2">{String(i + 1).padStart(2, "0")}</span>
                <span className="text-[15px] leading-[23px] lg:text-base lg:leading-6">{s}</span>
              </li>
            ))}
          </ol>
          <p className="text-sm leading-[21px] text-on-dark-2">{tb("docsText")}</p>
          <div className="mt-1 flex flex-wrap gap-3">
            <Link href="/licenses" className="inline-flex h-[52px] items-center rounded-sm bg-bg px-6 text-[15px] font-bold text-ink transition-colors hover:bg-tile">
              {tb("docsCta")}
            </Link>
            <Link href="/partners" className="inline-flex h-[52px] items-center rounded-sm border border-white/30 px-6 text-[15px] font-bold text-white transition-colors hover:bg-white/10">
              {tb("v2.partnersCta")}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function LeadPanel({ brand, lines, cta }: { brand: BrandInfo; lines: ReturnType<typeof brandLines>; cta: string }) {
  return (
    <section aria-labelledby="brands-lead" className="mt-8 grid overflow-hidden rounded-[24px] border border-line lg:mt-9 lg:grid-cols-[420px_minmax(0,1fr)] lg:rounded-[32px]">
      <div className="flex flex-col gap-4 p-5 lg:p-11">
        <div className="flex items-center gap-4">
          <BrandMark slug={brand.slug} />
          <div className="flex flex-col">
            <h2 id="brands-lead" className="text-[30px] font-extrabold leading-[34px] tracking-[-0.03em] lg:text-[40px] lg:leading-[42px]">
              {brand.name}
            </h2>
            {brand.country && <span className="mt-1 text-sm font-semibold text-muted">{brand.country}</span>}
          </div>
        </div>
        {brand.text && <p className="text-base leading-6 text-ink-2 lg:text-[17px] lg:leading-[26px]">{brand.text}</p>}
        <LineList lines={lines} brandSlug={brand.slug} />
        <Link
          href={`/brands/${brand.slug}`}
          className="mt-2 inline-flex h-[52px] items-center gap-2.5 self-start rounded-sm bg-ink px-[22px] text-[15px] font-bold text-white transition-opacity hover:opacity-90 lg:mt-auto"
        >
          {cta}
          <ArrowIcon />
        </Link>
      </div>
      <BrandShelf lines={lines} className="lg:min-h-[400px]" />
    </section>
  );
}

function BrandCard({ brand, count }: { brand: BrandInfo; count: string }) {
  const shots = brand.products.map((p) => cutoutOf(p)).filter((s): s is string => Boolean(s)).slice(0, 3);
  const linked = brand.products.length > 0;
  const body = (
    <>
      <span aria-hidden className="flex h-[200px] items-end justify-center gap-1 bg-tile px-6 pt-6 lg:h-[260px] lg:pt-7">
        {shots.map((src) => (
          <span key={src} className={cn("relative h-[160px] lg:h-[200px]", shots.length === 1 ? "w-[60%]" : "w-[30%]")}>
            <Image src={src} alt="" fill sizes="(max-width: 767px) 30vw, 140px" className="object-contain object-bottom" />
          </span>
        ))}
      </span>
      <span className="flex flex-1 flex-col gap-2 px-5 pb-5 pt-5 lg:px-[26px] lg:pb-[26px] lg:pt-6">
        <span className="flex items-baseline justify-between gap-3">
          <span className="text-[22px] font-bold leading-7 tracking-[-0.02em] lg:text-2xl">{brand.name}</span>
          {brand.country && <span className="text-[13px] font-semibold text-muted">{brand.country}</span>}
        </span>
        {brand.text && <span className="text-[15px] leading-[22px] text-ink-2">{brand.text}</span>}
        {linked && (
          <span className="mt-auto flex items-center justify-between pt-3.5 text-sm font-bold">
            {count}
            <span aria-hidden className="flex h-10 w-10 items-center justify-center rounded-full bg-ink text-white">
              <ArrowIcon />
            </span>
          </span>
        )}
      </span>
    </>
  );
  const className = "flex h-full flex-col overflow-hidden rounded-[24px] border border-line bg-bg lg:rounded-[28px]";
  return linked ? (
    <Link href={`/brands/${brand.slug}`} className={cn(className, "transition-colors hover:border-line-strong")}>
      {body}
    </Link>
  ) : (
    <div className={className}>{body}</div>
  );
}
