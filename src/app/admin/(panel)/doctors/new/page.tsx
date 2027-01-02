import Link from "next/link";
import { DoctorForm } from "@/components/admin/DoctorForm";
import { Card, PageHeader, secondaryButtonClass } from "@/components/admin/ui";
import { nextDoctorCode } from "@/lib/doctors/rules";
import { listDoctors, readDoctorSettings } from "@/lib/doctors/store";
import { requireAdmin } from "@/lib/admin/session";
import { adminTitle, t } from "@/lib/admin/i18n/server";

export const generateMetadata = () => adminTitle("Yangi doktor");

export default async function NewDoctorPage() {
  await requireAdmin();
  const [all, settings] = await Promise.all([listDoctors(), readDoctorSettings()]);
  return (
    <>
      <PageHeader eyebrow={t("Doktorlar")} title={t("Yangi doktor")} actions={<Link href="/admin/doctors" className={secondaryButtonClass}>{t("← Doktorlar")}</Link>} />
      <Card><DoctorForm nextCode={nextDoctorCode(all.map((d) => d.code))} defaultBonusPercent={settings.defaultBonusPercent} /></Card>
    </>
  );
}
