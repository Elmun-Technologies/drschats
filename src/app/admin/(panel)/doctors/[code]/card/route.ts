import QRCode from "qrcode";
import { NextResponse, type NextRequest } from "next/server";
import { SITE_URL } from "@/lib/config/site";
import { requireAdmin } from "@/lib/admin/session";
import { doctorLinkPath } from "@/lib/doctors/rules";
import { getDoctor, readDoctorSettings } from "@/lib/doctors/store";

/*
  The doctor's A6 card (105 × 148 mm, two sides) as a print-ready page: the
  browser's "Print → Save as PDF" makes the file for the printer. Text is
  the order instructions only, no health claim; formula carries the
  breastfeeding line (docs/PICOT.md).
*/

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function GET(_: NextRequest, { params }: { params: Promise<{ code: string }> }) {
  await requireAdmin("marketing");
  const [doctor, settings] = await Promise.all([getDoctor((await params).code), readDoctorSettings()]);
  if (!doctor) return new NextResponse(null, { status: 404 });
  const qr = await QRCode.toString(`${SITE_URL}${doctorLinkPath(doctor.code)}`, { type: "svg", errorCorrectionLevel: "M", margin: 4, color: { dark: "#17191B", light: "#FFFFFF" } });
  const role = [doctor.specialty, doctor.district].filter(Boolean).map((s) => esc(s!)).join(" · ");
  const code = esc(doctor.code);
  const html = `<!doctype html><html lang="uz"><head><meta charset="utf-8"><title>${code} — kartochka</title>
<style>
@font-face{font-family:Onest;src:url(/fonts/onest-v11/onest-latin.woff2) format("woff2");font-weight:100 900}
@page{size:105mm 148mm;margin:0}
*{box-sizing:border-box}body{margin:0;font-family:Onest,Arial,sans-serif;color:#17191B;background:#F1F3F0}
.bar{display:flex;gap:12px;align-items:center;padding:16px 24px;font-size:14px}.bar button{height:44px;padding:0 18px;border:0;border-radius:12px;background:#17191B;color:#fff;font:600 15px Onest,Arial,sans-serif;cursor:pointer}
.sheets{display:flex;flex-wrap:wrap;gap:24px;padding:0 24px 24px}
.card{width:105mm;height:148mm;padding:7.4mm;display:flex;flex-direction:column;justify-content:space-between;background:#fff;page-break-after:always;break-after:page}
.back{background:#1C1F22;color:#fff}
.top{display:flex;justify-content:space-between;align-items:center}.top img{height:7.4mm}
.pill{display:inline-block;padding:1.3mm 2.6mm;border-radius:99px;background:#FFD43B;font-size:2.9mm;font-weight:600}
h1{margin:1.6mm 0 0;font-size:6.9mm;line-height:1.15;letter-spacing:-.02em}
.qrrow{display:flex;gap:4.2mm;align-items:center}.qr{width:50mm;height:50mm;border:.26mm solid #E4E6E8;border-radius:4.2mm;padding:1.6mm}.qr svg{width:100%;height:100%;display:block}
.muted{color:#63686E;font-size:3.2mm;line-height:1.35}.code{font-size:6.4mm;font-weight:700;letter-spacing:.04em}
.who{border-top:.26mm solid #E4E6E8;padding-top:3.7mm}.who b{display:block;font-size:4mm}.who span{font-size:3.2mm;color:#63686E}
h2{margin:0;font-size:5.8mm;line-height:1.25}
ol{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:4.2mm}li{display:flex;gap:3.7mm;font-size:3.7mm;line-height:1.4;color:#C9CDD1}li i{flex:none;width:7.9mm;height:7.9mm;border-radius:50%;background:#FFD43B;color:#17191B;font:700 3.7mm/7.9mm Onest,Arial;text-align:center;font-style:normal}
.box{background:#26292D;border-radius:4.2mm;padding:4.2mm}.box .code{color:#FFD43B}.box span{font-size:3.2mm;color:#C9CDD1}
.foot{display:flex;justify-content:space-between;font-size:3.2mm;color:#C9CDD1}
@media print{body{background:#fff}.bar{display:none}.sheets{padding:0;gap:0}}
</style></head><body>
<div class="bar"><button type="button" onclick="window.print()">Chop etish / PDF</button><span>A6, 105 × 148 mm · ikki tomon · chekka 0</span></div>
<div class="sheets">
<section class="card"><div class="top"><img src="/brand/govita-logo.svg" alt="govita"><img src="/brand/picot/logo-navy.png" alt="Picot"></div>
<div><span class="pill">Shifokor tavsiyasi</span><h1>Picot’ni uyga yetkazib beramiz</h1></div>
<div class="qrrow"><div class="qr">${qr}</div><div><div class="muted">Kamerani QR’ga qarating yoki kassada kodni kiriting:</div><div class="code">${code}</div></div></div>
<div class="who"><b>${esc(doctor.fullName)}</b><span>${role}</span></div></section>
<section class="card back"><h2>Qanday buyurtma qilinadi</h2>
<ol><li><i>1</i>Old tomondagi QR’ni telefon kamerasi bilan skanerlang</li><li><i>2</i>govita.uz’da kerakli Picot mahsulotini savatga qoʻshing</li><li><i>3</i>Buyurtmani rasmiylashtiring — kuryer uyga olib keladi</li></ol>
<div class="box"><span>Boshqa telefondan buyurtma qilsangiz, kassada kodni kiriting</span><div class="code">${code}</div></div>
<div class="foot"><span>govita.uz<br>Ona suti — eng yaxshi ozuqa</span><span style="text-align:right">Kod ${settings.cookieDays} kun<br>amal qiladi</span></div></section>
</div></body></html>`;
  return new NextResponse(html, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
}
