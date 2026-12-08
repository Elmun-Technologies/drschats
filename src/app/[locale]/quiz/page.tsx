import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/lib/i18n/routing";
import { getQuizQuestions } from "@/lib/quiz/questions";
import { staticPageMetadata } from "@/lib/seo/page-meta";
import { SITE_URL } from "@/lib/seo/metadata";
import { JsonLd, breadcrumbLd } from "@/lib/seo/jsonld";
import { QuizFlow } from "@/components/quiz/QuizFlow";
import { Disclaimer } from "@/components/legal/Disclaimer";
import { Link } from "@/lib/i18n/navigation";

export const revalidate = 3600;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return staticPageMetadata(locale, "quiz", "/quiz");
}

export default async function QuizPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: Locale }>;
  searchParams: Promise<{ who?: string }>;
}) {
  const { locale } = await params;
  const { who } = await searchParams;
  setRequestLocale(locale);
  const questions = getQuizQuestions(locale);
  const [tn, tc, tp] = await Promise.all([getTranslations("nav"), getTranslations("common"), getTranslations("product")]);

  /* The home page offers the first question as its own set of cards, so
     arriving from one of those means it has already been answered — asking it
     again would make the shortcut cost a step instead of saving one. */
  const firstQuestion = questions[0];
  const preset =
    who && firstQuestion?.options.some((o) => o.id === who)
      ? { [firstQuestion.id]: [who] }
      : undefined;

  return (
    <div className="wrap pb-9 pt-2 lg:pb-20 lg:pt-[22px]">
      <JsonLd data={breadcrumbLd([{ name: tn("quiz"), url: `${SITE_URL}/${locale}/quiz` }])} />
      <nav aria-label={tp("breadcrumb")} className="mb-5 hidden gap-2 text-sm text-muted lg:flex">
        <Link href="/" className="hover:text-ink">{tn("home")}</Link>
        <span aria-hidden>/</span>
        <span aria-current="page" className="font-semibold text-ink">{tc("quiz")}</span>
      </nav>
      <QuizFlow questions={questions} initialAnswers={preset} />
      <Disclaimer variant="product" className="mt-8 lg:mt-14" />
    </div>
  );
}
