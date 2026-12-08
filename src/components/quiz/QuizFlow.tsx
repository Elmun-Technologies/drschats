"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { AnimatePresence, motion } from "framer-motion";
import { Link, useRouter } from "@/lib/i18n/navigation";
import { visibleQuestions, type QuizQuestion } from "@/lib/quiz/questions";
import { buildQuizResult, saveQuiz, type QuizAnswers } from "@/lib/quiz/engine";
import { encodeAnswers, QUIZ_ANSWERS_COOKIE } from "@/lib/quiz/answers-codec";
import { useProfile } from "@/lib/profile/store";
import { track } from "@/lib/analytics/events";
import { AUDIENCE_PHOTOS, audienceSubtitleKey } from "@/lib/content/audience";
import { topicImage, topicImageSrc } from "@/lib/content/topic-images";
import type { HealthTopicKind } from "@/lib/content/health-topics";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

export function QuizFlow({
  questions,
  initialAnswers,
}: {
  questions: QuizQuestion[];
  /** Pre-filled from the URL when the visitor arrived having already answered. */
  initialAnswers?: QuizAnswers;
}) {
  const t = useTranslations("quiz");
  const tv = useTranslations("quiz.v3");
  const tv2 = useTranslations("quiz.v2");
  const ta = useTranslations("home.audience");
  const router = useRouter();
  // Start past whatever arrived answered, so a shortcut saves a step instead
  // of re-asking what the visitor just told us.
  const [step, setStep] = useState(() => Object.keys(initialAnswers ?? {}).length);
  const [answers, setAnswers] = useState<QuizAnswers>(initialAnswers ?? {});
  const [submitting, setSubmitting] = useState(false);
  const optionsRef = useRef<HTMLDivElement>(null);
  const applyQuiz = useProfile((s) => s.applyQuiz);

  /*
    Recomputed from the answers rather than fixed up front, so going back and
    changing an earlier answer can bring a later question back as well as
    remove one. `step` indexes this list, and is clamped because the list can
    shrink under it.
  */
  const visible = useMemo(() => visibleQuestions(questions, answers), [questions, answers]);
  const stepIndex = Math.min(step, visible.length - 1);
  const question = visible[stepIndex];
  const selected = useMemo(() => answers[question.id] ?? [], [answers, question.id]);
  const progress = Math.round(((stepIndex + 1) / visible.length) * 100);
  const photos = question.options.every((o) => photoOf(o.id));
  const lead = question.hint ?? (stepIndex === 0 ? tv("lead") : undefined);
  const isLast = stepIndex === visible.length - 1;

  // A new question starts at its heading — on a phone the last one left the page scrolled down.
  const firstStep = useRef(true);
  useEffect(() => {
    if (firstStep.current) {
      firstStep.current = false;
      return;
    }
    if (window.scrollY > 0) window.scrollTo({ top: 0 });
  }, [stepIndex]);

  function toggle(optionId: string) {
    setAnswers((prev) => {
      const current = prev[question.id] ?? [];
      if (question.multiSelect) {
        const next = current.includes(optionId)
          ? current.filter((id) => id !== optionId)
          : [...current, optionId];
        return { ...prev, [question.id]: next };
      }
      return { ...prev, [question.id]: [optionId] };
    });
  }

  /*
    Arrow-key movement inside the radio group. The options already announce
    themselves as radios, so a screen-reader user arrives expecting arrows to
    move between them — without this the role promises a behaviour the widget
    doesn't have. Checkbox questions keep plain Tab, which is their pattern.
  */
  function onOptionKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (question.multiSelect) return;
    const keys = ["ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft"];
    if (!keys.includes(event.key)) return;
    const items = Array.from(
      optionsRef.current?.querySelectorAll<HTMLButtonElement>('[role="radio"]') ?? [],
    );
    if (items.length === 0) return;
    event.preventDefault();
    const from = items.findIndex((el) => el === document.activeElement);
    const forward = event.key === "ArrowDown" || event.key === "ArrowRight";
    const next = from < 0 ? 0 : (from + (forward ? 1 : -1) + items.length) % items.length;
    items[next].focus();
    toggle(question.options[next].id);
  }

  function goNext() {
    if (isLast) {
      finish();
      return;
    }
    track("quiz_step", { step: step + 1, question_id: question.id });
    setStep(() => Math.min(visible.length - 1, stepIndex + 1));
  }

  function finish() {
    setSubmitting(true);
    // Only the questions actually asked — a skipped one has no answer
    // and must not count against the answered total.
    const result = buildQuizResult(visible, answers);
    saveQuiz(answers, result);
    // The consultant's conclusion is also a statement about the visitor, so it
    // seeds the saved profile — otherwise someone who has just answered eleven
    // questions about themselves arrives on /profile to an empty page.
    applyQuiz(result.rankedTopics, result.rankedIngredients);
    track("quiz_complete", {
      answered: result.answeredCount,
      top_topic: result.rankedTopics[0] ?? null,
    });
    // Not in the URL: analytics tags would send the answers with every page view.
    document.cookie = `${QUIZ_ANSWERS_COOKIE}=${encodeURIComponent(encodeAnswers(answers))}; path=/; max-age=86400; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
    router.push("/quiz/result");
  }


  const arrow = (back: boolean) => (
    <svg viewBox="0 0 24 24" aria-hidden className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d={back ? "M19 12H5M11 6l-6 6 6 6" : "M5 12h14M13 6l6 6-6 6"} />
    </svg>
  );
  const pad = (n: number) => String(n).padStart(2, "0");
  // "Nima uchun bu muhim? …" — the question becomes the box's heading.
  const why = splitGuidance(question.guidance);

  return (
    <div className="flex flex-col gap-5 lg:gap-7">
      <div className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2 lg:hidden">
          <button
            type="button"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
            aria-label={t("back")}
            className="-ml-2.5 flex h-11 w-11 items-center justify-center rounded-sm disabled:opacity-30"
          >
            {arrow(true)}
          </button>
          <span className="text-[15px] font-semibold">
            {t("eyebrow")} · {t("stepOf", { step: stepIndex + 1, total: visible.length })}
          </span>
          <Link href="/" aria-label={tv("close")} className="-mr-2.5 flex h-11 w-11 items-center justify-center rounded-sm">
            <svg viewBox="0 0 24 24" aria-hidden className="h-[22px] w-[22px]" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </Link>
        </div>
        <div
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={t("progressLabel")}
          className="flex gap-1.5"
        >
          {visible.map((q, i) => (
            <span
              key={q.id}
              className={cn(
                "h-1.5 flex-1 rounded-full transition-colors",
                i < stepIndex ? "bg-ink" : i === stepIndex ? "bg-pantone-peri" : "bg-line",
              )}
            />
          ))}
        </div>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[340px_minmax(0,1fr)] lg:gap-10 xl:grid-cols-[400px_minmax(0,1fr)] xl:gap-12">
        {/* v2: the test's own map — where you are, what you said, why it is asked. */}
        <aside className="hidden flex-col gap-[22px] rounded-[32px] bg-tint-peri p-8 lg:flex">
          <span className="text-[13px] font-extrabold uppercase tracking-[0.08em] text-on-tint-peri">{t("eyebrow")}</span>
          <span className="flex items-baseline font-extrabold tracking-[-0.05em] text-pantone-peri" aria-hidden>
            <span className="text-[96px] leading-[84px]">{pad(stepIndex + 1)}</span>
            <span className="ml-1.5 text-[32px] tracking-[-0.02em] text-ink">/ {pad(visible.length)}</span>
          </span>
          <ol className="flex flex-col">
            {visible.map((q, i) => {
              const done = i < stepIndex;
              const now = i === stepIndex;
              const given = answers[q.id] ?? [];
              const value =
                done && given.length > 0
                  ? q.multiSelect
                    ? tv2("picked", { count: given.length })
                    : q.options.find((o) => o.id === given[0])?.label
                  : undefined;
              const row = (
                <>
                  <span
                    aria-hidden
                    className={cn(
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[13px] font-extrabold",
                      done ? "bg-ink text-white" : now ? "bg-pantone-peri text-white" : "bg-bg text-muted",
                    )}
                  >
                    {done ? (
                      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M5 12.5l4.5 4.5L19 7.5" />
                      </svg>
                    ) : (
                      i + 1
                    )}
                  </span>
                  <span className={cn("min-w-0 flex-1", now ? "text-base font-bold" : done ? "text-[15px] font-bold" : "text-[15px] font-semibold text-ink-2")}>
                    {tv2(`steps.${q.id}`)}
                  </span>
                  {value && <span className="max-w-[150px] truncate rounded-full bg-bg px-3 py-[5px] text-sm font-bold">{value}</span>}
                </>
              );
              return (
                <li key={q.id} className="border-t border-pantone-peri/25">
                  {done ? (
                    <button
                      type="button"
                      onClick={() => setStep(i)}
                      aria-label={`${t("back")}: ${tv2(`steps.${q.id}`)}${value ? ` — ${value}` : ""}`}
                      className="flex min-h-14 w-full items-center gap-3 rounded-sm py-3 text-left hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
                    >
                      {row}
                    </button>
                  ) : (
                    <div aria-current={now ? "step" : undefined} className="flex min-h-14 items-center gap-3 py-3">
                      {row}
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
          {why && (
            <p className="rounded-[20px] bg-bg px-[18px] py-4 text-sm leading-[21px] text-ink-2">
              {why.title && <b className="mb-1 block text-[15px] text-ink">{why.title}</b>}
              {why.body}
            </p>
          )}
        </aside>

        <div className="flex min-w-0 flex-col gap-5 lg:gap-7">
          <AnimatePresence mode="wait">
            <motion.div
              key={question.id}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col gap-5 lg:gap-7"
            >
              <div className="flex flex-col gap-2 lg:gap-3">
                <h1
                  id={`q-${question.id}`}
                  className="text-[28px] font-extrabold leading-[34px] tracking-[-0.02em] lg:text-[44px] lg:leading-[50px] lg:tracking-[-0.035em] xl:text-[52px] xl:leading-[58px]"
                >
                  {question.question}
                </h1>
                {lead && (
                  <p className="text-base leading-6 text-ink-2 lg:text-[17px] lg:leading-[26px] lg:text-muted">
                    {question.hint ?? (
                      <>
                        <span className="hidden lg:inline">{lead}</span>
                        <span className="lg:hidden">{tv("leadShort")}</span>
                      </>
                    )}
                  </p>
                )}
              </div>

              {/* role="radio" has to be owned by a radiogroup, or the radios lose
                  the "N of M" position a screen reader would announce. */}
              <div
                ref={optionsRef}
                role={question.multiSelect ? "group" : "radiogroup"}
                aria-labelledby={`q-${question.id}`}
                onKeyDown={onOptionKeyDown}
                className={cn(
                  "grid gap-2.5 lg:gap-3.5",
                  photos
                    ? cn("grid-cols-2", question.options.length > 6 ? "lg:grid-cols-3 xl:grid-cols-4" : "lg:grid-cols-3")
                    : question.options.length > 2
                      ? "grid-cols-2 lg:grid-cols-4"
                      : "lg:grid-cols-2",
                )}
              >
                {question.options.map((option, index) => {
                  const isSelected = selected.includes(option.id);
                  // Roving tabindex: Tab reaches the group once, arrows move within.
                  const roving = question.multiSelect
                    ? undefined
                    : isSelected || (selected.length === 0 && index === 0)
                      ? 0
                      : -1;
                  const photo = photos ? photoOf(option.id) : undefined;
                  const subtitle = AUDIENCE_PHOTOS[option.id] ? ta(audienceSubtitleKey(option.id)) : undefined;
                  const tint = TINTS[index % TINTS.length];
                  return (
                    <button
                      key={option.id}
                      type="button"
                      role={question.multiSelect ? "checkbox" : "radio"}
                      aria-checked={isSelected}
                      tabIndex={roving}
                      onClick={() => toggle(option.id)}
                      className={cn(
                        "relative flex overflow-hidden rounded-[18px] border-2 bg-bg text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2 lg:rounded-[22px]",
                        photo ? "flex-col" : "min-h-[88px] flex-col justify-end p-4 pr-12 lg:min-h-[132px] lg:p-5 lg:pr-14",
                        isSelected ? cn("border-ink", !photo && tint) : "border-line hover:border-line-strong",
                      )}
                    >
                      {photo && (
                        <span className="relative block h-[104px] w-full shrink-0 bg-tile lg:h-[150px]">
                          <Image
                            src={photo.src}
                            alt=""
                            fill
                            sizes="(max-width: 1023px) 50vw, 260px"
                            className="object-cover"
                            style={{ objectPosition: photo.position }}
                          />
                        </span>
                      )}
                      <span
                        className={cn(
                          "flex min-w-0 flex-1 flex-col gap-0.5",
                          photo && "px-3 pb-3.5 pt-3 transition-colors lg:px-4 lg:pb-4 lg:pt-3.5",
                          photo && isSelected && tint,
                        )}
                      >
                        <span className={cn("font-bold", photo ? "text-[15px] leading-5 lg:text-base lg:leading-[21px]" : "text-[17px] leading-[22px] lg:text-[24px] lg:leading-[29px] lg:font-extrabold lg:tracking-[-0.01em]")}>
                          {option.label}
                        </span>
                        {subtitle && <span className="text-[13px] leading-[18px] text-ink-2 lg:text-sm lg:leading-[19px]">{subtitle}</span>}
                      </span>
                      <Indicator selected={isSelected} multi={question.multiSelect} photo={Boolean(photo)} />
                    </button>
                  );
                })}
              </div>

              {why && (
                <p className="rounded-[16px] bg-tint-peri px-4 py-3.5 text-sm leading-5 text-ink-2 lg:hidden">
                  {why.title && <b className="text-ink">{why.title} </b>}
                  {why.body}
                </p>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Phones: the two forward actions sit in a fixed bar above the tab bar;
              `data-buy-bar` makes the footer and toasts step around it. */}
          <div
            data-buy-bar
            className="fixed inset-x-0 bottom-[var(--tab-bar)] z-40 flex h-[var(--buy-bar)] items-center gap-2.5 border-t border-line bg-bg px-4 lg:static lg:h-auto lg:justify-between lg:gap-4 lg:border-0 lg:px-0"
          >
            <Button
              variant="light"
              size="lg"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0}
              className="hidden px-6 disabled:opacity-40 lg:inline-flex"
            >
              {arrow(true)}
              {t("back")}
            </Button>
            {question.multiSelect && (
              <span aria-live="polite" className="hidden text-[15px] text-muted lg:inline">
                {selected.length > 0 ? tv2("selected", { count: selected.length }) : null}
              </span>
            )}
            <div className="flex flex-1 gap-2.5 lg:flex-none lg:gap-2">
              <Button variant="light" size="lg" onClick={goNext} className="min-w-0 flex-1 px-4 lg:flex-none lg:bg-transparent lg:px-5 lg:hover:bg-tile">
                <span className="lg:hidden">{tv("skipShort")}</span>
                <span className="hidden lg:inline">{t("skip")}</span>
              </Button>
              <Button size="lg" onClick={goNext} disabled={selected.length === 0 || submitting} className="min-w-0 flex-[1.6] px-4 lg:flex-none lg:px-7">
                {isLast ? t("finish") : t("next")}
                <span className={cn(isLast && "max-lg:hidden")}>{arrow(false)}</span>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* A selected card takes a light Pantone tint — the v2 board colours its label strip. */
const TINTS = ["bg-tint-flame", "bg-tint-blue", "bg-tint-peri", "bg-tint-peach", "bg-tint-magenta", "bg-tint-mocha"];

/*
  Photos for the option cards. "Who" has its own audience photos; each concern
  borrows the licensed shot of the health topic it scores highest — the picture
  the visitor meets again on that topic's page.
*/
const CONCERN_TOPICS: Record<string, [HealthTopicKind, string]> = {
  fatigue: ["symptom", "fatigue"],
  sleep: ["symptom", "insomnia"],
  stress: ["goal", "stress"],
  colds: ["symptom", "frequent-colds"],
  "hair-skin": ["symptom", "hair-loss"],
  bones: ["goal", "joints"],
  heart: ["goal", "heart"],
  focus: ["goal", "brain"],
};

function photoOf(optionId: string): { src: string; position?: string } | undefined {
  const audience = AUDIENCE_PHOTOS[optionId];
  if (audience) return audience;
  const topic = CONCERN_TOPICS[optionId];
  const image = topic ? topicImage(topic[0], topic[1]) : null;
  return image ? { src: topicImageSrc(image), position: image.position } : undefined;
}

function splitGuidance(text: string | undefined): { title?: string; body: string } | null {
  if (!text) return null;
  const at = text.indexOf("? ");
  return at > 0 && at < 60 ? { title: text.slice(0, at + 1), body: text.slice(at + 2) } : { body: text };
}

function Indicator({ selected, multi, photo }: { selected: boolean; multi: boolean; photo: boolean }) {
  const check = (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
  return (
    <span
      aria-hidden
      className={cn(
        "flex shrink-0 items-center justify-center",
        photo
          ? cn(
              "absolute right-2.5 top-2.5 h-[30px] w-[30px] bg-bg ring-1 ring-ink/10 lg:right-3 lg:top-3",
              multi ? "rounded-[9px]" : "rounded-full",
            )
          : cn("absolute right-3.5 top-3.5 h-6 w-6 border-2 lg:right-4 lg:top-4", multi ? "rounded-[7px]" : "rounded-full", selected ? "border-ink" : "border-control"),
        selected && (photo || multi) && "bg-ink text-white",
      )}
    >
      {selected && (multi || photo ? check : <span className="h-3 w-3 rounded-full bg-ink" />)}
    </span>
  );
}
