// Public quote copy only. The internal agreement and allowances stay separate.
export const december = Object.freeze({
  key: "dec26",
  revision: "LT-CHRISTMAS-2026-DRAFT-4",
  headline: "December Neighborhood Special",
  opens: "2026-12-01T00:00:00-06:00",
  bookingEnds: "2026-12-18T17:00:00-06:00",
  closes: "2026-12-31T17:00:00-06:00",
  incentive: "light-leaf",
  treatmentApproved: false,
  enrollmentEnabled: false,
  experienceVerified: false,
  path: "/crestview",
  phone: "+12567952949",
  cta: "Get My Neighborhood Quote",
});
// A signed office record from trusted storage only. Never use a URL or customer input.
// Extensions can add time on Dec 31 only. A January program needs a new billing calendar.
export type Decision = {
  owner: "John";
  evidence: string;
  revision: string;
  until: string;
  quoteId?: string;
};
export function windowFor(approval?: Decision, id?: string) {
  const normal = Date.parse(december.closes);
  if (
    !approval ||
    approval.owner !== "John" ||
    !approval.evidence.trim() ||
    approval.revision !== december.revision ||
    (approval.quoteId !== undefined && (!id || approval.quoteId !== id))
  )
    return normal;
  const end = Date.parse(approval.until);
  return end > normal && end <= Date.parse("2027-01-01T00:00:00-06:00")
    ? end
    : normal;
}
// Enter an owner-authorized blanket extension here only after archiving the prior revision.
// An individual exception goes in the private office record and is never shipped to a browser.
export const publicWindow: Decision | undefined = undefined;

export function campaignOpen(now = new Date()) {
  return (
    now.getTime() >= Date.parse(december.opens) &&
    now.getTime() < windowFor(publicWindow)
  );
}
export const special = Object.freeze({
  ...december,
  version: "LT-NEIGHBOR-QUOTE-2026-12-17",
  monthly: 99,
  greeting: "Merry Christmas, Neighbor!",
  intro: "A beautiful yard begins with preparation. Leave that to us.",
  promise: "Same price when mowing season starts.",
  services: [
    "Biweekly mowing during the growing season",
    "Fall and winter leaf care",
    "Annual shrub trimming and seasonal small-tree care",
    "Flower Bed & Weed Boost",
    "Mulch refresh",
    "Spring Lawn Boost",
  ],
  bonus:
    "Pay for January now and receive an extra light-leaf cleanup included with your January membership.",
  qualification:
    "Available for qualifying neighborhood properties. We’ll personally review your yard and confirm your care plan before enrollment.",
  contact:
    "I agree that Lawn Trooper may call me or use the email I provide about this quote.",
  thanks:
    "Thanks, neighbor! John will be in touch to discuss your yard and get you ready for spring.",
  video: "A Christmas message from your neighbor, John",
  card: "🎄 Merry Christmas, Neighbor! — $99 Monthly Lawn Care",
  url: "https://thelawntrooper.com/crestview",
});
