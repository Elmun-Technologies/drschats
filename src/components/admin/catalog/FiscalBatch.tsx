"use client";

import { useActionState, useState } from "react";
import { saveFiscalBatch, type FormState } from "@/app/admin/_actions/catalog";
import { useT } from "@/lib/admin/i18n/client";
import { Card, Notice, inputClass } from "@/components/admin/ui";
import { SubmitButton } from "@/components/admin/SubmitButton";

type Item = { id: string; name: string; mxikCode: string | null; packageCode: string | null };

export function FiscalBatch({ items }: { items: Item[] }) {
  const t = useT();
  const [state, action] = useActionState<FormState, FormData>(saveFiscalBatch, undefined);
  const [draft, setDraft] = useState<Record<string, string>>({});
  return (
    <Card className="mb-4" title={t("Fiskal chek (Payme, Click)")} lead={t("1C yoki hisob-fakturadagi kodlarni kiriting. Faqat oʻzgartirilgan qatorlar saqlanadi.")}>
      <form action={action} className="grid gap-3">
        {items.map((item) => (
          <div key={item.id} className="grid items-center gap-2 border-b border-black/10 pb-3 md:grid-cols-3">
            <span className="text-sm font-semibold">{item.name}</span>
            <input type="hidden" name="id" value={item.id} />
            {(["mxikCode", "packageCode"] as const).map((key) => {
              const field = item.id + ":" + key;
              return (
                <label key={key} className="text-sm">
                  {key === "mxikCode" ? t("MXIK (IKPU) kodi") : t("Qadoq kodi")}
                  <input type="hidden" name={"old:" + field} value={item[key] ?? ""} />
                  <input className={inputClass} name={field} inputMode="numeric" autoComplete="off"
                    value={draft[field] ?? item[key] ?? ""}
                    onChange={(e) => setDraft({ ...draft, [field]: e.target.value })} />
                </label>
              );
            })}
          </div>
        ))}
        {state?.error && <Notice tone="error">{state.error}</Notice>}
        {state?.ok && <Notice tone="ok">{state.ok}</Notice>}
        <SubmitButton className="justify-self-start">{t("Saqlash")}</SubmitButton>
      </form>
    </Card>
  );
}
