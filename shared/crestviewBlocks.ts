// Athens–Limestone Public/MapServer/8, reviewed Dec 17 2026. Public centerline
// ranges are a screening aid only. They include numbers with no occupied home.
// [GIS object ID, name, low, high]. No residents, parcels or accepted quotes.
export const blocks = [
  [2558, "crestview", 300, 329],
  [2559, "crestview", 399, 410],
  [2560, "morningview", 400, 420],
  [2561, "ryan", 1100, 1199],
  [2562, "ryan", 1200, 1249],
  [2563, "ryan", 1250, 1298],
  [2555, "hoffman", 299, 400],
  [2556, "hoffman", 401, 416],
  [4421, "shaw", 303, 416],
  [2565, "spring", 100, 199],
  [2566, "spring", 200, 205],
  [3505, "spring", 298, 323],
  [2567, "spring", 400, 500],
  [2427, "east washington", 1000, 1007],
  [2428, "east washington", 1100, 1150],
  [2429, "east washington", 1199, 1250],
  [2430, "east washington", 1251, 1298],
] as const;

export type StreetSections = readonly (readonly [
  number,
  string,
  number,
  number,
])[];
export function checkBlock(
  input: string,
  sections: StreetSections = blocks,
): "nearby" | "review" {
  const normalized = input
    .toLowerCase()
    .trim()
    .replace(/[.,]/g, " ")
    .replace(/\s+/g, " ")
    .replace(/\bmorning view\b/, "morningview")
    .replace(/\be washington\b/, "east washington")
    .replace(/\bwashington (st|street) (e|east)\b/, "east washington $1");
  const parts =
    /^([1-9][0-9]{2,3}) ([a-z ]+) (?:st|street) athens(?: al| alabama)? 35611(?:-\d{4})?$/.exec(
      normalized,
    );
  if (!parts) return "review";
  return sections.some(
    ([, street, lo, hi]) =>
      street === parts[2] && +parts[1] >= lo && +parts[1] <= hi,
  )
    ? "nearby"
    : "review";
}
