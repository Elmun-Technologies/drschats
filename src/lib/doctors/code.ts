/*
  The card stands on the doctor's desk: the patient scans it and types the
  product the doctor named, so /d/<code> leads to the search page, with
  utm_source=doctor, utm_medium=qr and the code in utm_content. The browser
  keeps the code with the order's attribution (lib/analytics/attribution.ts).
  Pure module: read by the browser, the server and the tests.
*/

/** Letters and digits that cannot be mistaken for each other on paper. */
export const DOCTOR_CODE_RE = /^[2-9a-hjkmnp-z]{7}$/;

export const cardNumber = (n: number) => String(n).padStart(2, "0");

export function doctorLanding(number: number, code: string): string {
  return `/uz/search?${new URLSearchParams({ utm_source: "doctor", utm_medium: "qr", utm_campaign: `doctor-${cardNumber(number)}`, utm_content: code })}`;
}

export function doctorCodeOf(search: string): string | undefined {
  const params = new URLSearchParams(search);
  const code = params.get("utm_content") ?? "";
  return params.get("utm_source") === "doctor" && params.get("utm_medium") === "qr" && DOCTOR_CODE_RE.test(code) ? code : undefined;
}
