"use client";

import { saveDoctor } from "@/app/admin/_actions/doctors";
import { ActionForm } from "./ActionForm";
import { Field, inputClass } from "./ui";
import { useT } from "@/lib/admin/i18n/client";
import type { DoctorRow } from "@/lib/doctors/store";

/* Create or edit a doctor (lib/doctors). A new doctor gets the next free code unless one is typed. */
export function DoctorForm({ doctor, nextCode, defaultBonusPercent }: { doctor?: DoctorRow; nextCode?: string; defaultBonusPercent: number }) {
  const t = useT();
  return (
    <ActionForm action={saveDoctor} submitLabel={doctor ? t("Saqlash") : t("Saqlash va QR yaratish")} className="grid gap-4 sm:grid-cols-2">
      {doctor && <input type="hidden" name="original" value={doctor.code} />}
      <Field label={t("Ism va familiya")}>
        <input name="fullName" required minLength={3} maxLength={120} defaultValue={doctor?.fullName ?? ""} placeholder="Dr. Kamola Rahimova" className={inputClass} />
      </Field>
      <Field label={t("Mutaxassislik")}>
        <input name="specialty" maxLength={80} defaultValue={doctor?.specialty ?? ""} placeholder={t("Pediatr")} className={inputClass} />
      </Field>
      <Field label={t("Klinika")}>
        <input name="clinic" maxLength={160} defaultValue={doctor?.clinic ?? ""} className={inputClass} />
      </Field>
      <Field label={t("Shahar · tuman")}>
        <input name="district" maxLength={120} defaultValue={doctor?.district ?? ""} placeholder={t("Toshkent · Yunusobod")} className={inputClass} />
      </Field>
      <Field label={t("Telefon")} hint={t("Ichki aloqa uchun; bu raqamdan buyurtma doktorga yozilmaydi")}>
        <input name="phone" inputMode="tel" maxLength={20} defaultValue={doctor?.phone9 ? `+998 ${doctor.phone9}` : ""} placeholder="+998 90 123 45 67" className={inputClass} />
      </Field>
      <Field label={t("Doktor kodi")} hint={doctor ? t("Kod oʻzgarmaydi — u QR va kartochkada bosilgan") : t("Boʻsh qoldiring — {code} beriladi", { code: nextCode ?? "DR-001" })}>
        <input name="code" maxLength={12} defaultValue={doctor?.code ?? ""} disabled={Boolean(doctor)} placeholder={nextCode} className={`${inputClass} uppercase`} />
      </Field>
      <Field label={t("QR qaysi sahifaga olib boradi")} hint={t("Sayt ichidagi yoʻl, tilsiz")}>
        <input name="landingPath" maxLength={160} defaultValue={doctor?.landingPath ?? "/brands/picot"} className={inputClass} />
      </Field>
      <Field label={t("Bonus foizi")} hint="0–30">
        <input name="bonusPercent" inputMode="numeric" required defaultValue={doctor?.bonusPercent ?? defaultBonusPercent} className={inputClass} />
      </Field>
      <Field label={t("Izoh (ichki)")} className="sm:col-span-2">
        <input name="note" maxLength={300} defaultValue={doctor?.note ?? ""} className={inputClass} />
      </Field>
      {doctor && (
        <label className="flex min-h-12 items-center gap-3 text-[15px] font-semibold text-ink">
          <input type="checkbox" name="active" defaultChecked={doctor.active} className="h-5 w-5 accent-ink" />
          {t("Faol — QR ishlaydi va buyurtmalar yoziladi")}
        </label>
      )}
    </ActionForm>
  );
}
