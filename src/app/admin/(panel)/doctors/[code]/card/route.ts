import { NextResponse, type NextRequest } from "next/server";
import { SITE_URL } from "@/lib/config/site";
import { requireAdmin } from "@/lib/admin/session";
import { doctorLinkPath } from "@/lib/doctors/rules";
import { getDoctor, readDoctorSettings } from "@/lib/doctors/store";
import { brandedQrSvg } from "@/lib/doctors/qr-svg";

/*
  The doctor's A6 card (105 × 148 mm, two sides) as a print-ready page: the
  browser's "Print → Save as PDF" makes the file for the printer. Text is
  the order instructions only, no health claim; formula carries the
  breastfeeding line (docs/PICOT.md).
*/

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

const TEXT = {
  uz: {
    pill: "Shifokor tavsiyasi",
    title: "Picot’ni uyga<br>yetkazib beramiz",
    scan: "Kamerani QR’ga qarating yoki kassada kodni kiriting:",
    doctor: "Shifokor",
    how: "Qanday buyurtma qilinadi",
    steps: ["Old tomondagi QR’ni telefon kamerasi bilan skanerlang", "govita.uz’da kerakli Picot mahsulotini savatga qoʻshing", "Buyurtmani rasmiylashtiring — kuryer uyga olib keladi"],
    other: "Boshqa telefondan buyurtma qilsangiz, kassada kiriting",
    breast: "Ona suti — eng yaxshi ozuqa",
    valid: (d: number) => `Kod ${d} kun<br>amal qiladi`,
    print: "Chop etish / PDF",
    hint: "A6, 105 × 148 mm · ikki tomon · chekka 0 · fon ranglari yoqilgan boʻlsin",
  },
  ru: {
    pill: "Рекомендация врача",
    title: "Доставим Picot<br>к вам домой",
    scan: "Наведите камеру на QR или введите код при оформлении заказа:",
    doctor: "Врач",
    how: "Как заказать",
    steps: ["Отсканируйте QR на лицевой стороне камерой телефона", "Добавьте нужный продукт Picot в корзину на govita.uz", "Оформите заказ — курьер доставит домой"],
    other: "Заказываете с другого телефона? Введите код при оформлении",
    breast: "Грудное молоко — лучшее питание",
    valid: (d: number) => `Код действует<br>${d} дней`,
    print: "Печать / PDF",
    hint: "A6, 105 × 148 мм · две стороны · без полей · включите печать фона",
  },
} as const;

export async function GET(request: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  await requireAdmin("marketing");
  const [doctor, settings] = await Promise.all([getDoctor((await params).code), readDoctorSettings()]);
  if (!doctor) return new NextResponse(null, { status: 404 });
  const qr = await brandedQrSvg(`${SITE_URL}${doctorLinkPath(doctor.code)}`);
  const L = TEXT[request.nextUrl.searchParams.get("lang") === "ru" ? "ru" : "uz"];
  // A printed batch (0063) starts as «Doktor DR-0xx»: the card then leaves a line for the name, written by hand.
  const unnamed = doctor.fullName === `Doktor ${doctor.code}`;
  const role = [doctor.specialty, doctor.district].filter(Boolean).map((s) => esc(s!)).join(" · ");
  const code = esc(doctor.code);
  const html = `<!doctype html><html lang="${L === TEXT.ru ? "ru" : "uz"}"><head><meta charset="utf-8"><title>${code} — kartochka</title>
<style>
@font-face{font-family:Onest;src:url(/fonts/onest-v11/onest-latin.woff2) format("woff2");font-weight:100 900}
@page{size:105mm 148mm;margin:0}
*{box-sizing:border-box}body{margin:0;font-family:Onest,Arial,sans-serif;color:#17191B;background:#F1F3F0}
.bar{display:flex;gap:12px;align-items:center;padding:16px 24px;font-size:14px}.bar button{height:44px;padding:0 18px;border:0;border-radius:12px;background:#17191B;color:#fff;font:600 15px Onest,Arial,sans-serif;cursor:pointer}
.sheets{display:flex;flex-wrap:wrap;gap:24px;padding:0 24px 24px}
.card{position:relative;width:105mm;height:148mm;padding:6.4mm;display:flex;flex-direction:column;gap:3.4mm;background:#fff;page-break-after:always;break-after:page;overflow:hidden;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.photo{position:relative;height:50mm;border-radius:4.8mm;background:url(/brand/picot/baby-blanket.webp) 35% 50%/cover}
.logos{position:absolute;left:3.2mm;top:3.2mm;display:flex;align-items:center;gap:2.6mm;padding:2.2mm 3.4mm;border-radius:99px;background:#fff}.logos img{height:5.4mm}.logos i{width:.26mm;height:5.3mm;background:#E4E6E8}
.pill{align-self:flex-start;padding:1.3mm 2.6mm;border-radius:99px;background:#FFD43B;font-size:2.9mm;font-weight:600}
h1{margin:0;font-size:6.6mm;line-height:1.15;letter-spacing:-.02em;color:#1F3B6F}
.qrrow{display:flex;gap:4mm;align-items:center}.qr{flex:none;width:39mm;height:39mm;border:.3mm solid #D6DEEC;border-radius:4.8mm;padding:1mm}.qr svg{width:100%;height:100%;display:block}
.muted{color:#63686E;font-size:3.2mm;line-height:1.35}.code{font-size:5.8mm;font-weight:700;letter-spacing:.04em;color:#1F3B6F}
.bunny{position:absolute;right:5mm;bottom:20mm;height:22mm}
.who{margin-top:auto;border-top:.26mm solid #E4E6E8;padding-top:3.2mm}.who b{display:block;font-size:4mm}.who span{font-size:3.2mm;color:#63686E}
.back{background:#1F3B6F;color:#fff;padding:7.4mm;gap:4.2mm}.back>img.logo{height:6.4mm;align-self:flex-start}
h2{margin:0;font-size:5.8mm;line-height:1.25}
ol{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:3.7mm}li{display:flex;gap:3.7mm;font-size:3.7mm;line-height:1.4;color:#DCE4F2}li i{flex:none;width:7.9mm;height:7.9mm;border-radius:50%;background:#FFD43B;color:#17191B;font:700 3.7mm/7.9mm Onest,Arial;text-align:center;font-style:normal}
.box{width:62mm;background:#2C4C86;border-radius:4.2mm;padding:4.2mm}.box .code{color:#FFD43B}.box span{font-size:3.2mm;color:#DCE4F2}
.back .bunny{right:3mm;bottom:22mm;height:40mm}
.foot{margin-top:auto;display:flex;justify-content:space-between;font-size:3.2mm;color:#C8D2E6}
@media print{body{background:#fff}.bar{display:none}.sheets{padding:0;gap:0}}
</style></head><body>
<div class="bar"><button type="button" onclick="window.print()">${L.print}</button><span>${L.hint}</span></div>
<div class="sheets">
<section class="card"><div class="photo"><div class="logos"><img src="/brand/govita-logo.svg" alt="govita"><i></i><img src="/brand/picot/logo-navy.png" alt="Picot"></div></div>
<span class="pill">${L.pill}</span><h1>${L.title}</h1>
<div class="qrrow"><div class="qr">${qr}</div><div><div class="muted">${L.scan}</div><div class="code">${code}</div></div></div>
<img class="bunny" src="/brand/picot/lapin.webp" alt="">
<div class="who">${unnamed ? `<span>${L.doctor}:</span><b style="border-bottom:.26mm solid #C9CDD1;height:6mm"></b>` : `<b>${esc(doctor.fullName)}</b><span>${role}</span>`}</div></section>
<section class="card back"><img class="logo" src="/brand/picot/logo-white.png" alt="Picot"><h2>${L.how}</h2>
<ol>${L.steps.map((st, i) => `<li><i>${i + 1}</i>${st}</li>`).join("")}</ol>
<div class="box"><span>${L.other}</span><div class="code">${code}</div></div>
<img class="bunny" src="/brand/picot/lapin.webp" alt="">
<div class="foot"><span>govita.uz<br>${L.breast}</span><span style="text-align:right">${L.valid(settings.cookieDays)}</span></div></section>
</div></body></html>`;
  return new NextResponse(html, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
}
