import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/lib/i18n/navigation";
import { BRAND } from "@/lib/brand";
import { cn } from "@/lib/utils";
import { Crumbs, SectionHead2 } from "@/components/editorial/Editorial";

/*
  Design: InfoNavV3, restyled to the v2 Delivery board. Every information page
  sits in one layout: a sidebar of the two groups on the left from xl (the
  current page a black pill, a grey help card under it), a scrolling chip row
  above the content below that.
*/
const GROUPS = [
  { key: "buyers", items: ["delivery", "payment", "guarantee", "loyalty"] },
  { key: "company", items: ["about", "licenses", "partners", "blog", "contact"] },
] as const;

export type InfoSection = (typeof GROUPS)[number]["items"][number];

const HREF: Record<InfoSection, string> = {
  delivery: "/delivery",
  payment: "/payment",
  guarantee: "/guarantee",
  loyalty: "/loyalty",
  about: "/about",
  licenses: "/licenses",
  partners: "/partners",
  blog: "/blog",
  contact: "/contact",
};

export async function InfoShell({
  active,
  crumb,
  children,
}: {
  /** Omit on pages outside the menu (requisites, offer, privacy). */
  active?: InfoSection;
  crumb: string;
  children: ReactNode;
}) {
  const t = await getTranslations("pages.v3");
  const all = GROUPS.flatMap((g) => g.items);

  return (
    <div className="wrap pb-12 pt-3 lg:pb-24 lg:pt-6">
      <Crumbs label={t("nav.home")} items={[{ href: "/", label: t("nav.home") }, { label: crumb }]} />

      <nav aria-label={t("nav.sections")} className="no-scrollbar -mx-4 mb-6 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:mt-6 lg:flex-wrap lg:px-0 xl:hidden">
        {all.map((key) => (
          <Link
            key={key}
            href={HREF[key]}
            aria-current={key === active ? "page" : undefined}
            className={cn(
              "inline-flex h-11 shrink-0 items-center rounded-sm px-4 text-[15px] font-semibold",
              key === active ? "bg-ink text-white" : "bg-tile text-ink hover:bg-tile-hover",
            )}
          >
            {t(`nav.${key}Short`)}
          </Link>
        ))}
      </nav>

      <div className="grid items-start gap-12 xl:mt-7 xl:grid-cols-[260px_minmax(0,1fr)] xl:gap-10">
        <aside className="hidden flex-col gap-8 xl:sticky xl:top-[calc(var(--header-sticky)+24px)] xl:flex">
          <nav aria-label={t("nav.sections")} className="flex flex-col gap-5">
            {GROUPS.map((group) => (
              <div key={group.key} className="flex flex-col gap-0.5">
                <span className="px-3.5 pb-1.5 text-[13px] font-bold uppercase tracking-[0.08em] text-muted">
                  {t(`nav.${group.key}`)}
                </span>
                {group.items.map((key) => (
                  <Link
                    key={key}
                    href={HREF[key]}
                    aria-current={key === active ? "page" : undefined}
                    className={cn(
                      "flex min-h-11 items-center rounded-sm px-3.5 text-[15px] font-semibold",
                      key === active ? "bg-ink text-white" : "text-ink-1 hover:bg-tile",
                    )}
                  >
                    {t(`nav.${key}`)}
                  </Link>
                ))}
              </div>
            ))}
          </nav>
          <div className="flex flex-col gap-1 rounded-[20px] bg-tile p-5">
            <span className="text-lg font-extrabold">{t("help.title")}</span>
            <a href={`tel:${BRAND.contact.phoneHref}`} className="inline-flex min-h-11 items-center text-[15px] font-semibold hover:underline">
              {BRAND.contact.phone}
            </a>
            <span className="text-sm text-ink-2">{t("contact.hours")}</span>
            <a
              href={BRAND.social.telegram}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex h-11 items-center self-start rounded-sm bg-ink px-5 text-[15px] font-bold text-white hover:bg-ink-2"
            >
              {t("contact.telegram")}
            </a>
          </div>
        </aside>
        <div className="flex min-w-0 flex-col gap-10 lg:gap-16">{children}</div>
      </div>
    </div>
  );
}

/** Page title and lead, same on every info page. */
export function InfoHeader({ title, lead, leadShort }: { title: string; lead?: string; leadShort?: string }) {
  return (
    <header className="flex flex-col gap-3 lg:gap-4">
      <h1 className="text-[34px] font-extrabold leading-[38px] tracking-[-0.02em] lg:text-[64px] lg:leading-[66px] lg:tracking-[-0.035em]">{title}</h1>
      {lead && (
        <p className="max-w-[660px] text-base leading-6 text-ink-2 lg:text-lg lg:leading-7">
          {leadShort ? (
            <>
              <span className="hidden lg:inline">{lead}</span>
              <span className="lg:hidden">{leadShort}</span>
            </>
          ) : (
            lead
          )}
        </p>
      )}
    </header>
  );
}

/**
  "Savol-javob" — title on the left from lg, questions on the right. Every
  answer stays visible: a closed accordion would hide copy from readers and
  from the FAQ JSON-LD it mirrors.
*/
export function InfoFaq({
  title,
  eyebrow,
  items,
}: {
  title: string;
  eyebrow?: string;
  items: { question: string; answer: string }[];
}) {
  if (items.length === 0) return null;
  return (
    <section aria-labelledby="info-faq" className="grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-10">
      <SectionHead2 id="info-faq" eyebrow={eyebrow} title={title} className="self-start" />
      <dl className="flex flex-col border-t-2 border-ink">
        {items.map((item) => (
          <div key={item.question} className="flex flex-col gap-2 border-b border-line py-5 lg:py-6">
            <dt className="text-[17px] font-bold leading-6 lg:text-lg">{item.question}</dt>
            <dd className="text-[15px] leading-[23px] text-ink-2 lg:text-base lg:leading-[25px]">{item.answer}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
