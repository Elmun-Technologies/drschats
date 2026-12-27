# Doktor QR kodlari (Picot) — 0056

Egasi soʻrovi (2026-12-27): 30–40 pediatrga shaxsiy QR kod; ular orqali kelgan xarid shu doktorga yozilsin va admin panelda boshqarilsin.

## Qanday ishlaydi

1. Doktor `/admin/doctors/new` da qoʻshiladi → kod (`DR-001`, keyingi boʻsh raqam) va QR beriladi.
2. QR `https://www.govita.uz/d/dr-001` ga olib boradi (`src/app/d/[code]/route.ts`, proxy matcher'dan chiqarilgan):
   skaner sanaladi (bitta qurilma + kun = 1, `doctor_scans`, faqat hash), `gv_doc` cookie (httpOnly) sozlamadagi muddatga
   (sukut 30 kun) qoʻyiladi va doktorning sahifasiga (sukut `/brands/picot`) `utm_source=doctor&utm_medium=qr&utm_content=dr-001`
   bilan yuboriladi. Nomaʼlum yoki oʻchirilgan kod — cookie'siz Picot sahifasi.
3. Buyurtma saqlangach (`checkout/actions.ts` → `creditOrderToDoctor`) doktor tanlanadi (`lib/doctors/rules.ts` `chooseDoctor`):
   kassada kiritilgan kod → QR cookie → telefonning doktori (takroriy xarid oynasi, sukut 6 oy). `orders.doctor_code` +
   `orders.doctor_via` (`code` / `qr` / `phone`). Bir marta yoziladi; xato buyurtmani yiqitmaydi.
4. Kassada «Shifokor kodingiz bormi?» maydoni — faqat savatda sut aralashmasi boʻlsa (`DoctorCodeField`). Kod mavjudligi
   mijozga aytilmaydi (kodlarni terib topish mumkin boʻlmasin).
5. Reklama, UTM va boshqa trafik doktorni almashtirmaydi — ular `orders.attribution` da alohida.

## Admin

- `/admin/doctors` — roʻyxat (skaner, buyurtma, konversiya, tushum, hisoblangan bonus), davr 7/30/90/365, qidiruv, qoidalar
  (cookie kunlari 1–180, takroriy xarid oylari 0–24, yangi doktor bonusi 0–30%) — `site_settings` `doctors.rules`.
- `/admin/doctors/[code]` — rasmli QR (Picot navy nuqtalar, markazda Picot quyonchasi, `lib/doctors/qr-svg.ts`, H darajali tuzatish — dekoder bilan tekshirilgan; SVG) va oddiy qora PNG, kunlik grafik, buyurtmalar (telefon yashirilgan), tahrirlash, oʻchirish.
- `/admin/doctors/[code]/card` — A6 kartochka (ikki tomon: Picot fotosurati, rasmli QR, quyoncha; orqasi Picot navy), brauzerda «Chop etish → PDF» (fon ranglari yoqilgan boʻlsin). Fotosurat kichik (684 px) — bosmada biroz yumshoq chiqadi; yuqori sifatli rasm boʻlsa almashtiring.
- Ruxsat: `marketing` (menejer va ega). Har saqlash `auditLog`.

## Anti-frod

- Doktorning oʻz telefonidan buyurtma unga yozilmaydi.
- Skaner bir qurilmadan kuniga bir marta sanaladi; link preview botlari sanalmaydi.
- Bonus faqat **yetkazilgan** buyurtmalar tushumidan hisoblanadi va faqat koʻrsatiladi — saytdan hech narsa toʻlanmaydi.

## Huquqiy eslatma (yurist tasdigʻi yoʻq)

Sut aralashmasi — ona suti oʻrnini bosuvchi mahsulot. OʻRQ-574 (23.10.2019) 0–3 yoshli bolalar uchun bunday mahsulot
reklamasini va onalarga reklama materiali tarqatishni cheklaydi; tibbiyot xodimlariga faqat ilmiy axborot. Doktor orqali
kartochka, undagi chaqaloq rasmi va savdodan bonus shu cheklovlarga tushishi mumkin (JSST kodeksi ham sut aralashmasi materiallarida chaqaloq rasmini cheklaydi) — ishga tushirishdan oldin yurist bilan tekshirilsin
(`docs/PICOT.md` bilan bir qatorda). Kartochka matni faqat buyurtma yoʻriqnomasi, «Ona suti — eng yaxshi ozuqa» qatori bilan.

## Keyingi qadamlar

- Bonus toʻlovlari (akt, holat) — faqat yurist tasdigʻidan keyin.
- Excel'dan ommaviy import va hamma QR'lar ZIP'da.
