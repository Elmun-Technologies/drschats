import { CopyButton } from "./CopyButton";
import { smallButtonClass } from "./ui";
import { t } from "@/lib/admin/i18n/server";
import { ONLINE_PROVIDER_LABELS } from "@/lib/config/payments";
import { receiptDate, receiptView } from "@/lib/payments/receipt";
import type { PaymentRow } from "@/lib/payments/store";

/*
  The fiscal receipt of a paid order: the tax office's own page, which nobody
  at the shop or at the customer's end can edit. Without one the operator is
  told why and gets the payment's full number to find it in the gateway's cabinet.
*/
export function FiscalReceipt({ payment }: { payment: PaymentRow }) {
  const view = receiptView(payment, Date.now());
  if (!view) return null;
  const { receipt, refund } = view;
  const provider = ONLINE_PROVIDER_LABELS[payment.provider];
  const facts = receipt
    ? [receipt.number && t("chek №{n}", { n: receipt.number }), receiptDate(receipt.date), receipt.terminal && t("terminal {n}", { n: receipt.terminal }), receipt.sign && t("fiskal belgi {n}", { n: receipt.sign })].filter(Boolean).join(" · ")
    : "";
  const why = {
    ready: "",
    refused: view.error ? t("Fiskal chek rasmiylashmadi: {error}", { error: view.error }) : t("Fiskal chek rasmiylashmadi."),
    waiting: t("Fiskal chek hali kelmadi. Toʻlovdan keyin bir necha daqiqada shu yerda chiqadi."),
    codes: t("Fiskal chek yuborilmadi: {error}", { error: view.error ?? "" }),
    absent: t("{provider} fiskal chekni bermagan. Toʻlov raqamini nusxalab, {provider} kabinetidan qidiring.", { provider }),
  }[view.state];
  return (
    <span className="flex flex-col gap-2">
      {why && <span className="text-ink-2">{why}</span>}
      <span className="flex flex-wrap items-center gap-2">
        {receipt?.link && <a href={receipt.link} target="_blank" rel="noopener noreferrer" className={smallButtonClass}>{t("Fiskal chekni koʻrish")}</a>}
        <CopyButton text={payment.providerTxId} label={t("Toʻlov raqamini nusxalash")} />
        {refund?.link && <a href={refund.link} target="_blank" rel="noopener noreferrer" className={smallButtonClass}>{t("Qaytarish cheki")}</a>}
      </span>
      {facts && <span>{facts}</span>}
    </span>
  );
}
