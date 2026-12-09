import { requireAdmin } from "@/lib/admin/session";
import { adminTitle, labels, t } from "@/lib/admin/i18n/server";
import { isLeadKind, isLeadStatus, leadCounts, listLeads } from "@/lib/leads/store";
import { LEAD_KINDS, type LeadKind } from "@/lib/db/schema";
import { setLeadStatusAction } from "@/app/admin/_actions/leads";
import { PhoneReveal } from "@/components/admin/catalog/WaitlistControls";
import { Card, ChipNav, EmptyState, Metric, PageHeader, Pill, smallButtonClass, timeAgo } from "@/components/admin/ui";
import { formatNumber } from "@/lib/utils";

export const generateMetadata = () => adminTitle("Arizalar");
export const dynamic = "force-dynamic";

const KIND_LABEL: Record<LeadKind, string> = labels({ contact: "Xabar", partner: "Hamkorlik arizasi", consultation: "Konsultatsiya" });
const TYPE_LABEL: Record<string, string> = labels({ pharmacy: "Dorixona", distribution: "Distribyutor", corporate: "Korporativ" });
const METHOD_LABEL: Record<string, string> = labels({ telegram: "Telegram orqali", phone: "Telefon qoʻngʻirogʻi" });

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function maskPhone(phone: string): string {
  const d = phone.replace(/\D/g, "");
  if (d.length < 9) return "•••";
  return d.length === 12 ? `+${d.slice(0, 3)} ${d.slice(3, 5)} ••• •• ${d.slice(-2)}` : `••• •• ${d.slice(-2)}`;
}

export default async function LeadsPage({ searchParams }: { searchParams: Promise<{ status?: string | string[]; kind?: string | string[] }> }) {
  await requireAdmin("support");
  const params = await searchParams;
  const statusParam = first(params.status);
  const status = statusParam === "all" ? undefined : isLeadStatus(statusParam) ? statusParam : "new";
  const kindParam = first(params.kind);
  const kind = isLeadKind(kindParam) ? kindParam : undefined;
  const [counts, rows] = await Promise.all([leadCounts(), listLeads({ status, kind })]);

  const href = (next: { status?: string; kind?: string | null }) => {
    const search = new URLSearchParams();
    const s = next.status ?? status ?? "all";
    if (s !== "new") search.set("status", s);
    const k = next.kind === null ? undefined : (next.kind ?? kind);
    if (k) search.set("kind", k);
    const text = search.toString();
    return `/admin/leads${text ? `?${text}` : ""}`;
  };

  return (
    <>
      <PageHeader
        title={t("Arizalar")}
        lead={t("Saytdagi aloqa shakli, hamkorlik arizasi va konsultatsiya soʻrovlari. Ism va telefon faqat shu yerda saqlanadi (Telegram guruhiga ketmaydi) va 1 yildan keyin oʻchiriladi.")}
      />
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Metric label={t("Yangi")} value={formatNumber(counts.new)} />
        <Metric label={t("Koʻrib chiqilgan")} value={formatNumber(counts.done)} />
      </div>
      <div className="mb-4 flex flex-wrap gap-3">
        <ChipNav
          label={t("Holati")}
          items={[
            { href: href({ status: "new" }), label: t("Yangi"), active: status === "new", count: counts.new },
            { href: href({ status: "done" }), label: t("Koʻrib chiqilgan"), active: status === "done", count: counts.done },
            { href: href({ status: "all" }), label: t("Hammasi"), active: status === undefined },
          ]}
        />
        <ChipNav
          label={t("Turi")}
          items={[
            { href: href({ kind: null }), label: t("Hammasi"), active: !kind },
            ...LEAD_KINDS.map((k) => ({ href: href({ kind: k }), label: KIND_LABEL[k], active: kind === k })),
          ]}
        />
      </div>

      {rows.length === 0 ? (
        <EmptyState title={t("Arizalar yoʻq")}>{t("Yangi ariza kelganda shu yerda chiqadi.")}</EmptyState>
      ) : (
        <div className="grid gap-3">
          {rows.map((r) => (
            <Card key={r.id}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="mb-1 flex flex-wrap items-center gap-2">
                    <Pill tone={r.status === "new" ? "yellow" : "muted"}>{r.status === "new" ? t("Yangi") : t("Koʻrib chiqilgan")}</Pill>
                    <Pill>{KIND_LABEL[r.kind]}</Pill>
                    <span className="text-[13px] text-muted">№{r.id} · {timeAgo(r.createdAt)} · {r.locale.toUpperCase()}</span>
                  </div>
                  <p className="text-[17px] font-semibold text-ink">{r.company ? `${r.company} — ${r.name}` : r.name}</p>
                  <PhoneReveal masked={maskPhone(r.phone)} full={r.phone} />
                  {r.region ? <p className="text-[14px] text-ink-2">{r.region}</p> : null}
                  {r.extra ? (
                    <p className="text-[14px] text-ink-2">
                      {[
                        r.extra.type && (TYPE_LABEL[r.extra.type] ?? r.extra.type),
                        r.extra.branches && t("{n} ta filial", { n: r.extra.branches }),
                        r.extra.expert,
                        r.extra.method && (METHOD_LABEL[r.extra.method] ?? r.extra.method),
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  ) : null}
                  {r.message ? <p className="mt-2 whitespace-pre-wrap text-[15px] text-ink-2">{r.message}</p> : null}
                </div>
                <form action={setLeadStatusAction}>
                  <input type="hidden" name="id" value={r.id} />
                  <input type="hidden" name="status" value={r.status === "new" ? "done" : "new"} />
                  <button type="submit" className={smallButtonClass}>{r.status === "new" ? t("Koʻrib chiqildi") : t("Yangiga qaytarish")}</button>
                </form>
              </div>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
