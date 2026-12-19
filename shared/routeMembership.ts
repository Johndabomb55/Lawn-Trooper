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
  incentive: { kind: "none"; label: ""; detail: "" };
  opens: string;
  closes: string;
  capacity: number | null;
  video: { base: string; heading: string };
  intake: {
    mode: "native";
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
    settings.intake.mode !== "native" ||
    !/^[A-Za-z0-9]{20}$/.test(settings.intake.formId) ||
    (settings.id === "crestview" &&
      (settings.opens !== december.opens ||
        settings.closes !== december.closes ||
        settings.incentive.kind !== "none" ||
        settings.incentive.label !== "" ||
        settings.incentive.detail !== "")) ||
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
  revision: "LT-CRESTVIEW-2026-12-19-RC4",
  name: "Crestview",
  town: "Athens, AL",
  path: december.path,
  segments: blocks,
  source: "crestview_page",
  detail: "neighborhood_request",
  greeting: special.greeting,
  intro: special.intro,
  headline: december.headline,
  rates: Object.freeze({ annual: 99, flexible: 119 }),
  // Approved services only. No allowances or Boost revision on the public page.
  scope: [
    "Biweekly mowing during the growing season",
    "Fall and winter leaf care",
    "Personalized seasonal landscape care",
  ],
  // No link to the regular membership incentive or billing.
  incentive: { kind: "none", label: "", detail: "" },
  opens: december.opens,
  closes: december.closes,
  capacity: null,
  video: {
    base: "crestview-holiday",
    heading: "A Christmas Message From Your Neighbor, John",
  },
  // Set only in the reviewed build, never by a visitor or query string.
  // A missing or stale attestation must never route a neighbor to general sales.
  intake: {
    mode: "native",
    formId: "voPIW9CXsl9t1GWP89K7",
    verifiedRevision: import.meta.env.VITE_CRESTVIEW_FORM_RELEASE || null,
  },
  booking: null,
  referral: { eligible: "flexible", enabled: false },
  enrollmentEnabled: false,
});
// Bind sign-off to the campaign revision AND the exact HighLevel form.
// The signature is an operator checklist reference, never a customer input.
export function verifiedFormUrl(c: Campaign): string | null {
  if (
    c.intake.mode !== "native" ||
    c.intake.verifiedRevision !== c.revision + "/" + c.intake.formId
  )
    return null;
  return "https://api.leadconnectorhq.com/widget/form/" + c.intake.formId;
}

export function savingsFor(c: Campaign) {
  const monthly = c.rates.flexible - c.rates.annual;
  return {
    monthly,
    yearly: 12 * monthly,
    percent: Number(((100 * monthly) / c.rates.flexible).toFixed(1)),
  };
}
// The holiday greeting expires. Both neighborhood options continue.
export function offerOpen(c: Campaign, now = new Date()) {
  return now.getTime() >= Date.parse(c.opens);
}
// Use Central-time offsets from the campaign, independent of the visitor’s clock zone.
export function seasonalGreetingActive(c: Campaign, now = new Date()) {
  return (
    now.getTime() >= Date.parse(c.opens) && now.getTime() < Date.parse(c.closes)
  );
}
export const quoteTerms = {
  promise:
    "Same monthly rate when mowing season starts, subject to your accepted terms and unchanged yard-care plan.",
  qualification:
    "For qualifying homes. John will confirm your yard care and cancellation terms in a written agreement before you enroll.",
  annual: "12-month commitment",
  flexible: "Month to month",
  notice: "30 calendar days’ notice to cancel.",
  card: "🎄 Crestview Neighborhood Special — From $99/month",
  phone: "Call Lawn Trooper",
  callback: "Request a Call from John",
  booking: "Book a Call with John",
  callbackNote:
    "Add your preferred time (Central) under Additional information. John will confirm availability. This is a callback request, not a booking.",
  permission:
    "I agree that Lawn Trooper may call me or use my optional email about this request.",
  received: "Thanks, neighbor! John will be in touch to discuss your yard.",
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
