import { describe, expect, it } from "vitest";
import {
  defineCampaign,
  offerAvailable,
  offerOpen,
  routeOffer as c,
  savingsFor,
  sourceContext,
} from "@shared/routeMembership";

const at = (iso: string) => new Date(iso);

describe("Crestview neighborhood offer", () => {
  it("keeps the approved $99 12-month and $119 flexible rates", () => {
    expect(c.rates).toEqual({ annual: 99, flexible: 119 });
    expect(savingsFor(c)).toEqual({ monthly: 20, yearly: 240, percent: 16.8 });
  });

  it("lists only the three approved services", () => {
    expect([...c.scope]).toEqual([
      "Biweekly mowing during the growing season",
      "Fall and winter leaf care",
      "Personalized seasonal landscaping",
    ]);
    expect(c.scope.join(" ")).not.toMatch(/boost|robot|reward|referral|up to|sq ft|minutes/i);
  });

  it("never enables enrollment, referral rewards or booking", () => {
    expect(c.enrollmentEnabled).toBe(false);
    expect(c.referral.enabled).toBe(false);
    expect(c.booking).toBeNull();
    expect(c.intake.mode).toBe("website");
    for (const patch of [
      { enrollmentEnabled: true },
      { referral: { eligible: "flexible", enabled: true } },
      { rates: { annual: 119, flexible: 99 } },
    ])
      expect(() => defineCampaign({ ...c, ...patch } as never)).toThrow();
  });

  it("keeps the offer open after the December bonus window ends", () => {
    expect(offerOpen(c, at("2026-12-20T12:00:00-06:00"))).toBe(true);
    expect(offerAvailable(c, at("2026-12-20T12:00:00-06:00"))).toBe(true);
    expect(offerOpen(c, at("2026-12-31T17:00:00-06:00"))).toBe(true);
    expect(offerAvailable(c, at("2026-12-31T17:00:00-06:00"))).toBe(false);
    expect(offerOpen(c, at("2027-04-01T09:00:00-05:00"))).toBe(true);
    expect(offerOpen(c, at("2026-11-30T23:59:00-06:00"))).toBe(false);
  });

  it("attributes the shared business card link", () => {
    expect(sourceContext("?via=card")).toBe("shared card");
    expect(sourceContext("")).toBe("direct or unknown");
  });
});
