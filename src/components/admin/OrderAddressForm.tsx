"use client";

import { useState } from "react";
import { updateOrderAddress } from "@/app/admin/_actions/orders";
import { ActionForm } from "@/components/admin/ActionForm";
import { Field, inputClass } from "@/components/admin/ui";
import { districtsOf, matchDistrict } from "@/lib/checkout/districts";
import { REGION_KEYS, REGION_NAMES, isRegionKey } from "@/lib/checkout/regions";
import { useAdminLocale, useT } from "@/lib/admin/i18n/client";

export interface EditableAddress {
  region: string;
  district?: string;
  street?: string;
  house?: string;
  apartment?: string;
  landmark?: string;
  hasPin: boolean;
}

/** The operator's correction of a courier address, with the same lists as the order form. */
export function OrderAddressForm({ number, address }: { number: string; address: EditableAddress }) {
  const t = useT();
  const locale = useAdminLocale();
  const [region, setRegion] = useState(isRegionKey(address.region) ? address.region : "");
  const known = matchDistrict(address.region, address.district);
  // Open from the start when the district is not one we deliver to; saving does not snap it shut over the answer.
  const [startsOpen] = useState(!known);
  return (
    <details className="mt-3 rounded-[12px] bg-tile px-4 py-1" open={startsOpen}>
      <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-3 text-[15px] font-semibold text-ink">{t("Manzilni tuzatish")}<span aria-hidden>▾</span></summary>
      <ActionForm action={updateOrderAddress} submitLabel={t("Manzilni saqlash")} className="flex flex-col gap-3 pb-4 pt-1">
        <input type="hidden" name="number" value={number} />
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label={t("Viloyat")}>
            <select name="region" required value={region} onChange={(e) => setRegion(e.target.value)} className={inputClass}>
              <option value="">{t("Viloyatni tanlang")}</option>
              {REGION_KEYS.map((key) => <option key={key} value={key}>{REGION_NAMES[key][locale]}</option>)}
            </select>
          </Field>
          <Field label={t("Tuman yoki shahar")}>
            <select key={region} name="district" required defaultValue={region === address.region ? (known ?? "") : ""} className={inputClass}>
              <option value="">{t("Tumanni tanlang")}</option>
              {districtsOf(region).map((d) => <option key={d.value} value={d.value}>{d[locale]}</option>)}
            </select>
          </Field>
        </div>
        <Field label={t("Koʻcha va uy")}>
          <input name="street" required minLength={3} maxLength={160} autoComplete="off" defaultValue={[address.street, address.house].filter(Boolean).join(", ")} className={inputClass} />
        </Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label={t("Xonadon")}><input name="apartment" maxLength={40} autoComplete="off" defaultValue={address.apartment ?? ""} className={inputClass} /></Field>
          <Field label={t("Moʻljal")}><input name="landmark" maxLength={200} autoComplete="off" defaultValue={address.landmark ?? ""} className={inputClass} /></Field>
        </div>
        {address.hasPin && (
          <label className="flex min-h-11 items-start gap-3 text-[14px] leading-5 text-ink">
            <input type="checkbox" name="dropPin" className="mt-0.5 h-5 w-5 shrink-0 accent-ink" />
            <span>{t("Xaritadagi nuqta notoʻgʻri — olib tashlansin")}</span>
          </label>
        )}
      </ActionForm>
    </details>
  );
}
