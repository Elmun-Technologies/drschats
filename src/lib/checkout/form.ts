import type { FieldErrors, Resolver } from "react-hook-form";
import { regexes } from "zod/v4/core";
import { normalizeUzPhone } from "@/lib/phone";
import type { AddressParts } from "./address";
import { ONLINE_PROVIDER_IDS, type OnlineProviderId } from "@/lib/config/payments";

export interface FormValues extends AddressParts {
  name: string;
  phone: string;
  email?: string;
  region?: string;
  note?: string;
  method: "courier" | "pickup";
  payment: "online" | "cod";
  provider?: OnlineProviderId;
  subscribe?: boolean;
  smsConsent?: boolean;
}

type Message = (key: "errorRequired" | "errorPhone" | "errorEmail") => string;

// Keep the server's full order schema out of the initial cart bundle.
// Use the same email rule as Zod and the same phone normalizer as the server.
export function checkoutErrors(values: FormValues, t: Message): FieldErrors<FormValues> {
  const errors: FieldErrors<FormValues> = {};
  const required = () => ({ type: "required", message: t("errorRequired") });
  if ((values.name?.trim().length ?? 0) < 2) errors.name = required();
  if (!normalizeUzPhone(values.phone ?? "")) errors.phone = { type: "validate", message: t("errorPhone") };
  if (values.email && !regexes.email.test(values.email)) errors.email = { type: "validate", message: t("errorEmail") };
  if (values.method === "courier") {
    for (const field of ["region", "district", "street"] as const) {
      if (!values[field]?.trim()) errors[field] = required();
    }
  } else if (values.method !== "pickup") errors.method = required();
  if (values.payment === "online") {
    if (!values.provider || !ONLINE_PROVIDER_IDS.includes(values.provider)) errors.provider = required();
  } else if (values.payment !== "cod") errors.payment = required();
  return errors;
}

export function checkoutResolver(t: Message): Resolver<FormValues> {
  return (values, _, options) => {
    const errors = checkoutErrors(values, t);
    for (const field of Object.keys(errors) as (keyof FormValues)[]) {
      const error = errors[field];
      if (error) error.ref = options.fields[field]?.ref;
    }
    if (Object.keys(errors).length) return { values: {}, errors };
    return { values: { ...values, name: values.name.trim() }, errors: {} };
  };
}
