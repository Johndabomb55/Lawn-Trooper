// Public description and intake settings only. Neither the browser nor a URL can
// approve a yard, start billing, select a referral winner or amend a signed plan.
import { blocks, type StreetSections } from "./crestviewBlocks";
import { december, special } from "./neighborhoodSpecial";

type Campaign = {
  id: string;
  revision: string;
  name: string;
  path: string;
  town: string;
  segments: StreetSections;
  source: string;
  detail: string;
  greeting: string;
  intro: string;
  headline: string;
  rates: Readonly<{ flexible: number; annual: number }>;
  scope: readonly string[];
  incentive: { kind: "light-leaf" | "none"; label: string; detail: string };
  opens: string;
  closes: string;
  capacity: number | null;
  video: { base: string; heading: string };
  intake: {
    mode: "website" | "native";
    formId: string;
    verifiedRevision: string | null;
  };
  booking: null | { url: string; host: "John Claxton"; confirmed: true };
  referral: { eligible: "flexible"; enabled: false };
  enrollmentEnabled: false;
};
export function defineCampaign(settings: Campaign): Readonly<Campaign> {
  const { flexible, annual } = settings.rates;
  if (
    !/^[a-z0-9-]+$/.test(settings.id) ||
    !/^\/[a-z0-9-]+$/.test(settings.path) ||
    !settings.revision ||
    !settings.scope.length ||
    !settings.segments.length ||
    settings.segments.some(
      ([id, street, lo, hi]) =>
        !Number.isInteger(id) ||
        !street.trim() ||
        !Number.isInteger(lo) ||
        !Number.isInteger(hi) ||
        lo > hi,
    ) ||
    !["website", "native"].includes(settings.intake.mode) ||
    !/^[A-Za-z0-9]{20}$/.test(settings.intake.formId) ||
    (settings.intake.mode === "native" &&
      settings.intake.verifiedRevision !== settings.revision) ||
    !settings.source ||
    !settings.detail ||
    settings.referral.eligible !== "flexible" ||
    ![settings.opens, settings.closes].every((d) =>
      /(?:Z|[+-]\d{2}:\d{2})$/.test(d),
    ) ||
    !Number.isInteger(flexible) ||
    !Number.isInteger(annual) ||
    !(flexible > annual && annual > 0) ||
    !(Date.parse(settings.opens) < Date.parse(settings.closes)) ||
    (settings.capacity !== null &&
      (!Number.isInteger(settings.capacity) || settings.capacity < 1)) ||
    settings.referral.enabled !== false ||
    settings.enrollmentEnabled !== false ||
    (settings.booking &&
      (!settings.booking.confirmed ||
        settings.booking.host !== "John Claxton" ||
        !/^https:\/\/api\.leadconnectorhq\.com\/widget\/booking\/[A-Za-z0-9]+$/.test(
          settings.booking.url,
        )))
  )
    throw Error("Check service, rate, calendar or campaign configuration");
  return Object.freeze({
    ...settings,
    rates: Object.freeze({ ...settings.rates }),
    scope: Object.freeze([...settings.scope]),
    incentive: Object.freeze({ ...settings.incentive }),
    intake: Object.freeze({ ...settings.intake }),
    referral: Object.freeze({ ...settings.referral }),
    video: Object.freeze({ ...settings.video }),
    segments: Object.freeze(
      settings.segments.map((section) => Object.freeze([...section] as const)),
    ),
    booking: settings.booking && Object.freeze({ ...settings.booking }),
  });
}
export const routeOffer = defineCampaign({
  id: "crestview",
  revision: "LT-CRESTVIEW-2026-12-17-R5",
  name: "Crestview",
  town: "Athens, AL",
  path: december.path,
  segments: blocks,
  source: "crestview_page",
  detail: "december_neighborhood_request",
  greeting: special.greeting,
  intro: special.intro,
  headline: december.headline,
  rates: Object.freeze({ annual: 99, flexible: 119 }),
  // Approved services only. No allowances or Boost revision on the public page.
  scope: [
    "Biweekly mowing during the growing season",
    "Fall and winter leaf care",
    "Personalized seasonal landscaping",
  ],
  incentive: {
    kind: "light-leaf",
    label: "December bonus",
    detail:
      "Prepay for January in December and get one extra light-leaf cleanup. We’ll confirm eligibility, timing and scope in writing before you pay.",
  },
  opens: december.opens,
  closes: december.closes,
  capacity: null,
  video: {
    base: "crestview-welcome",
    heading: "A Christmas Message From Your Neighbor, John",
  },
  // Switch only after matching the exact copy, notification and consent in HighLevel.
  intake: {
    mode: "website",
    formId: "voPIW9CXsl9t1GWP89K7",
    verifiedRevision: null,
  },
  booking: null,
  referral: { eligible: "flexible", enabled: false },
  enrollmentEnabled: false,
});
export function savingsFor(c: Campaign) {
  const monthly = c.rates.flexible - c.rates.annual;
  return {
    monthly,
    yearly: 12 * monthly,
    percent: Number(((100 * monthly) / c.rates.flexible).toFixed(1)),
  };
}
export function enrollmentDeadline(c: Campaign) {
  return (
    new Intl.DateTimeFormat("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      timeZone: "America/Chicago",
    }).format(new Date(c.closes)) + " Central"
  );
}
// The neighborhood membership offer stays open after the December window.
// Printed door hangers keep working; only the December bonus expires.
export function offerOpen(c: Campaign, now = new Date()) {
  return now.getTime() >= Date.parse(c.opens);
}
// December bonus window (opens .. closes).
export function offerAvailable(c: Campaign, now = new Date()) {
  return (
    now.getTime() >= Date.parse(c.opens) && now.getTime() < Date.parse(c.closes)
  );
}
export const quoteTerms = {
  promise:
    "Same monthly rate when mowing season starts, subject to your accepted terms and unchanged yard-care plan.",
  qualification:
    "For qualifying neighborhood properties. John will review your yard and confirm your care plan in writing before enrollment.",
  annual: "12-month commitment",
  flexible: "Month to month",
  notice: "30 calendar days’ notice to cancel.",
  card: "🎄 Merry Christmas, Neighbor! • Get My Neighborhood Quote",
  phone: "Talk to Our AI Receptionist",
  callback: "Request a Call with John",
  booking: "Book a Call with John",
  callbackNote:
    "Choose a preferred time. John will confirm availability. This request doesn’t book an appointment.",
  permission:
    "I agree that Lawn Trooper may call me or use my optional email about this request.",
  received:
    "Thanks, neighbor! John will be in touch to discuss your yard and get you ready for spring.",
  services: "Our neighborhood yard-care memberships include",
} as const;
export function sourceContext(raw: string) {
  const via = new URLSearchParams(raw).get("via");
  return via === "card"
    ? "shared card"
    : via === "website"
      ? "website"
      : "direct or unknown";
}
