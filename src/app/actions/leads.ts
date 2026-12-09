"use server";

import { headers } from "next/headers";
import { after } from "next/server";
import { z } from "zod";
import { clientIp, withinRateLimit } from "@/lib/rate-limit";
import { notifyOperator } from "@/lib/notifications/operator";
import { isDbConfigured } from "@/lib/db/client";
import { saveLead, type NewLead } from "@/lib/leads/store";
import { redactPhone } from "@/lib/privacy";
import { REGION_KEYS } from "@/lib/checkout/regions";

/*
  The public forms on the information pages: a partner application
  (/partners), a message to the shop (/contact) and an expert consultation
  request.

  Each is saved as a row in `leads` (lib/leads/store.ts, read in /admin/leads);
  the operator's Telegram group only hears that a request arrived — no name,
  no phone, no text (privacy policy 7.4). Without a database there is nowhere
  to keep the request, so the form answers `unavailable` and gives the phone
  number instead of thanking the visitor for a message nobody will read.
*/
const RATE = { limit: 5, windowMs: 10 * 60 * 1000 };

const phone = z
  .string()
  .trim()
  .min(9)
  .max(20)
  .regex(/^\+?[\d\s()-]+$/);

const partnerSchema = z.object({
  company: z.string().trim().min(2).max(160),
  kind: z.enum(["pharmacy", "distribution", "corporate"]),
  contact: z.string().trim().min(2).max(120),
  phone,
  region: z.enum(REGION_KEYS),
  branches: z.string().trim().max(10).regex(/^\d*$/).optional(),
  note: z.string().trim().max(1000).optional(),
});

const consultationSchema = z.object({
  expert: z.string().trim().min(2).max(160),
  name: z.string().trim().min(2).max(120),
  phone,
  method: z.enum(["telegram", "phone"]),
});

const contactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  phone,
  message: z.string().trim().min(5).max(2000),
});

export type PartnerLead = z.input<typeof partnerSchema>;
export type ContactMessage = z.input<typeof contactSchema>;
export type ConsultationRequest = z.input<typeof consultationSchema>;
export type LeadResult = { ok: true } | { ok: false; error: "invalid" | "rate_limited" | "unavailable" };

const KIND_TITLE: Record<NewLead["kind"], string> = {
  contact: "✉️ Saytdan xabar",
  partner: "🤝 Hamkorlik arizasi",
  consultation: "🩺 Konsultatsiya soʻrovi",
};

async function deliver(scope: string, lead: Omit<NewLead, "locale">): Promise<LeadResult> {
  const hdrs = await headers();
  if (!withinRateLimit(scope, clientIp(hdrs), RATE)) return { ok: false, error: "rate_limited" };

  if (!isDbConfigured) {
    console.warn(`[${scope}] dropped: no database. phone=${redactPhone(lead.phone)}`);
    return { ok: false, error: "unavailable" };
  }

  const locale = /\/ru(\/|$|\?)/.test(new URL(hdrs.get("referer") ?? "http://x/").pathname) ? "ru" : "uz";
  try {
    const id = await saveLead({ ...lead, locale });
    // Best effort: the row is the record, the ping only makes someone look at /admin/leads.
    after(() => notifyOperator(`${KIND_TITLE[lead.kind]}\n№${id} — /admin/leads`).catch(() => false));
    return { ok: true };
  } catch (err) {
    console.error(`[${scope}] not saved: ${(err as Error).message}. phone=${redactPhone(lead.phone)}`);
    return { ok: false, error: "unavailable" };
  }
}

export async function submitPartnerLead(input: PartnerLead, regionLabel: string): Promise<LeadResult> {
  const parsed = partnerSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid" };
  const d = parsed.data;
  return deliver("partner-lead", {
    kind: "partner",
    name: d.contact,
    phone: d.phone,
    company: d.company,
    region: regionLabel.slice(0, 60) || d.region,
    message: d.note || null,
    extra: { type: d.kind, ...(d.branches ? { branches: d.branches } : {}) },
  });
}

export async function submitContactMessage(input: ContactMessage): Promise<LeadResult> {
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid" };
  const d = parsed.data;
  return deliver("contact-message", { kind: "contact", name: d.name, phone: d.phone, message: d.message });
}

/** A consultation request from an expert's page; the operator calls or writes back from /admin/leads. */
export async function submitConsultationRequest(input: ConsultationRequest): Promise<LeadResult> {
  const parsed = consultationSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid" };
  const d = parsed.data;
  return deliver("consultation", {
    kind: "consultation",
    name: d.name,
    phone: d.phone,
    extra: { expert: d.expert, method: d.method },
  });
}
