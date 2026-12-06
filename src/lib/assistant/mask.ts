/*
  A customer's name never reaches the model (its provider is abroad): the first
  letter is enough to tell orders apart in one conversation. Pure, so it is tested
  without the database.
*/
export function maskName(name: string | null | undefined): string {
  const t = (name ?? "").trim();
  return t ? `${[...t][0]}***` : "";
}
