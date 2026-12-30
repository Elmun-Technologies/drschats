import { refundOctobank } from "@/app/admin/_actions/payments";
import { ActionForm } from "@/components/admin/ActionForm";
import { Card, Notice } from "@/components/admin/ui";
import { t } from "@/lib/admin/i18n/server";

/** Octobank has no cabinet step for the shop to wait on: the refund is one request from here. */
export function OctoRefund({ paymentId, number, amount, refund, error }: { paymentId: number; number: string; amount: string; refund: "pending" | "failed" | null; error: string | null }) {
  return (
    <Card title={t("Pulni qaytarish — Octobank")} lead={t("{amount} mijoz kartasiga toʻliq qaytadi. Buyurtma holatini alohida oʻzgartiring.", { amount })}>
      {refund === "pending" && <Notice>{t("Qaytarish soʻrovi Octobankʼda — natija kutilmoqda.")}</Notice>}
      {refund === "failed" && error && <div className="mb-4"><Notice tone="error">{t(error)}</Notice></div>}
      {refund !== "pending" && <ActionForm action={refundOctobank} submitLabel={t("Pulni qaytarish")} className="flex flex-col gap-4">
        <input type="hidden" name="paymentId" value={paymentId} />
        <input type="hidden" name="number" value={number} />
        <label className="flex min-h-11 items-center gap-3 text-[14px] leading-5 text-ink">
          <input type="checkbox" name="sure" required className="h-5 w-5 shrink-0 accent-ink" />
          <span>{t("Ha, pul mijozga qaytsin")}</span>
        </label>
      </ActionForm>}
    </Card>
  );
}
