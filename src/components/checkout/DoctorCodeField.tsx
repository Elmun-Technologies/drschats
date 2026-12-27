"use client";

import { useId, useState } from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { inputClass } from "@/components/ui/Field";
import { normalizeDoctorCode } from "@/lib/doctors/rules";

/*
  The code from a doctor's QR card (DR-001), for a family that orders from
  another phone than the one that scanned (lib/doctors). Collapsed until asked
  for. Only the format is checked here: whether the doctor exists is decided
  on the server and never told back, so the field cannot be used to list codes.
*/
export function DoctorCodeField({ value, onChange }: { value: string; onChange: (code: string) => void }) {
  const t = useTranslations("cart.v3.doctor");
  const [open, setOpen] = useState(Boolean(value));
  const inputId = useId();
  const hintId = `${inputId}-hint`;
  const normalized = normalizeDoctorCode(value);
  const invalid = value.trim() !== "" && !normalized;

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex min-h-11 items-center self-start text-[15px] font-semibold text-ink underline underline-offset-4 hover:no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ink"
      >
        {t("toggle")}
      </button>
    );
  }
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={inputId} className="text-sm font-medium text-ink-2">
        {t("label")}
      </label>
      <input
        id={inputId}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.preventDefault();
        }}
        placeholder="DR-001"
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        maxLength={12}
        aria-invalid={invalid || undefined}
        aria-describedby={hintId}
        className={cn(inputClass, "h-12 uppercase")}
      />
      <p id={hintId} aria-live="polite" className={cn("text-[13px] leading-[18px]", invalid ? "text-red" : "text-muted")}>
        {invalid ? t("invalid") : t("hint")}
      </p>
    </div>
  );
}
