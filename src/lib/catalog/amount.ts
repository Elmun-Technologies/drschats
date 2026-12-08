/** «250 mg» → { value: "250", unit: "mg" }; anything that is not «number unit» is printed as written (null). */
export function splitAmount(amount: string): { value: string; unit: string } | null {
  const m = /^\s*(\d[\d\s.,]*?)\s*([^\d\s][^\d]{0,7}?)\s*$/u.exec(amount);
  return m ? { value: m[1], unit: m[2] } : null;
}
