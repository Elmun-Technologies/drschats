"use client";

import { useId, useRef } from "react";
import { useT } from "@/lib/admin/i18n/client";
import { REPLY_TEMPLATES } from "@/lib/bot/support-templates";
import { smallButtonClass, textareaClass } from "./ui";

/** The answer field with ready texts above it. A ready text is put in, not sent: the operator still reads it. */
export function SupportReply({ locale }: { locale: "uz" | "ru" }) {
  const t = useT();
  const field = useRef<HTMLTextAreaElement>(null);
  const id = useId();
  return (
    <>
      <div role="group" aria-label={t("Tayyor javoblar")} className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {REPLY_TEMPLATES.map((template) => (
          <button
            key={template.label}
            type="button"
            className={`${smallButtonClass} shrink-0`}
            onClick={() => {
              if (!field.current) return;
              const typed = field.current.value.trim();
              field.current.value = typed ? `${typed}\n\n${template[locale]}` : template[locale];
              field.current.focus();
            }}
          >
            {t(template.label)}
          </button>
        ))}
      </div>
      <label htmlFor={id} className="sr-only">{t("Javob matni")}</label>
      <textarea id={id} ref={field} name="reply" required maxLength={3000} placeholder={t("Javobingizni yozing…")} className={`${textareaClass} min-h-32`} />
    </>
  );
}
