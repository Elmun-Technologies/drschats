"use client";

import { useActionState, useEffect, useRef, type ReactNode } from "react";
import { unstable_isUnrecognizedActionError, unstable_rethrow } from "next/navigation";
import type { FormState } from "@/app/admin/_actions/catalog";
import { Notice } from "./ui";
import { SubmitButton } from "./SubmitButton";
import { useT } from "@/lib/admin/i18n/client";

/*
  A form bound to a server action that answers { ok } or { error }.

  A call that never reached the action — the tab is older than the last deploy,
  or the connection dropped — is shown here, above what was typed, instead of
  replacing the page with the error screen.

  React resets the form after every action. After an error that would wipe what
  was typed, so the reset is stopped; after a success the selects keep the
  chosen option, because a reset returns them to the one the page loaded with
  and the next save would store it.
*/
export function ActionForm({
  action,
  children,
  submitLabel,
  className,
}: {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  children: ReactNode;
  submitLabel?: string;
  className?: string;
}) {
  const t = useT();
  const form = useRef<HTMLFormElement>(null);
  const failed = useRef(false);
  const [state, formAction] = useActionState<FormState, FormData>(async (previous, data) => {
    let result: FormState;
    try {
      result = await action(previous, data);
    } catch (err) {
      unstable_rethrow(err);
      if ((err as { digest?: string }).digest) throw err;
      result = {
        error: unstable_isUnrecognizedActionError(err)
          ? t("Sayt yangilandi, bu sahifa esa eski. Hech narsa saqlanmadi: sahifani yangilang (F5) va qayta kiriting.")
          : t("Serverdan javob kelmadi. Sahifani yangilang (F5) va oʻzgarish saqlangan-saqlanmaganini tekshiring."),
      };
    }
    failed.current = Boolean(result?.error);
    return result;
  }, undefined);

  // A native listener: React's own onReset does not fire for the reset React makes itself.
  useEffect(() => {
    const element = form.current;
    if (!element) return;
    const onReset = (event: Event) => {
      if (failed.current) {
        event.preventDefault();
        return;
      }
      const chosen = [...element.querySelectorAll("select")].map((select) => [select, select.value] as const);
      queueMicrotask(() => chosen.forEach(([select, value]) => (select.value = value)));
    };
    element.addEventListener("reset", onReset);
    return () => element.removeEventListener("reset", onReset);
  }, []);

  return (
    <form ref={form} action={formAction} className={className}>
      {state?.error && <div className="col-span-full"><Notice tone="error">{state.error}</Notice></div>}
      {state?.ok && <div className="col-span-full"><Notice tone="ok">{state.ok}</Notice></div>}
      {children}
      <div className="col-span-full">
        <SubmitButton>{submitLabel ?? t("Saqlash")}</SubmitButton>
      </div>
    </form>
  );
}
