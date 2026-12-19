import { describe, expect, it } from "vitest";
import {
  defineCampaign,
  verifiedFormUrl,
  seasonalGreetingActive,
  quoteTerms,
  offerOpen,
  routeOffer as c,
  savingsFor,
  sourceContext,
} from "@shared/routeMembership";

const at = (iso: string) => new Date(iso);

describe("Crestview neighborhood offer", () => {
  it("keeps the $99 12-month and $119 flexible rates", () => {
    expect(c.rates).toEqual({ annual: 99, flexible: 119 });
    expect(savingsFor(c)).toEqual({ monthly: 20, yearly: 240, percent: 16.8 });
  });

  it("lists only the three approved services", () => {
    expect([...c.scope]).toEqual([
      "Biweekly mowing during the growing season",
      "Fall and winter leaf care",
      "Personalized seasonal landscape care",
    ]);
    expect(c.scope.join(" ")).not.toMatch(
      /boost|robot|reward|referral|up to|sq ft|minutes/i,
    );
  });

  it("keeps the general promotion separate from the neighborhood quote", () => {
    expect(c.incentive).toEqual({ kind: "none", label: "", detail: "" });
    expect(c.scope.join(" ")).not.toMatch(/bonus|extra|january|pay for/i);
    expect(c.scope).toContain("Fall and winter leaf care");
    expect(() =>
      defineCampaign({
        ...c,
        incentive: {
          kind: "light-leaf",
          label: "Offer",
          detail: "Pay for January",
        },
      } as never),
    ).toThrow();
    expect(quoteTerms.card).toBe(
      "🎄 Crestview Neighborhood Special — From $99/month",
    );
    expect(c.intro).toContain("homeowners and renters");
  });

  it("never enables enrollment, referral rewards or booking", () => {
    expect(c.enrollmentEnabled).toBe(false);
    expect(c.referral.enabled).toBe(false);
    expect(c.booking).toBeNull();
    expect(c.intake.mode).toBe("native");
    for (const patch of [
      { enrollmentEnabled: true },
      { referral: { eligible: "flexible", enabled: true } },
      { rates: { annual: 119, flexible: 99 } },
    ])
      expect(() => defineCampaign({ ...c, ...patch } as never)).toThrow();
  });

  it("keeps the offer open after the holiday greeting ends", () => {
    expect(offerOpen(c, at("2026-12-20T12:00:00-06:00"))).toBe(true);
    expect(seasonalGreetingActive(c, at("2026-12-20T12:00:00-06:00"))).toBe(
      true,
    );
    expect(offerOpen(c, at("2026-12-31T17:00:00-06:00"))).toBe(true);
    expect(seasonalGreetingActive(c, at("2026-12-31T17:00:00-06:00"))).toBe(
      false,
    );
    expect(offerOpen(c, at("2027-04-01T09:00:00-05:00"))).toBe(true);
    expect(offerOpen(c, at("2026-11-30T23:59:00-06:00"))).toBe(false);
  });

  it("stays phone-only until the right provider form and revision are verified", () => {
    for (const verifiedRevision of [
      null,
      c.revision,
      "previous/" + c.intake.formId,
    ]) {
      expect(
        verifiedFormUrl(
          defineCampaign({
            ...c,
            intake: { ...c.intake, verifiedRevision },
          }),
        ),
      ).toBeNull();
    }
    const intake = {
      ...c.intake,
      verifiedRevision: c.revision + "/" + c.intake.formId,
    };
    expect(verifiedFormUrl(defineCampaign({ ...c, intake }))).toBe(
      "https://api.leadconnectorhq.com/widget/form/voPIW9CXsl9t1GWP89K7",
    );
    expect(
      verifiedFormUrl(
        defineCampaign({ ...c, intake: { ...intake, formId: "A".repeat(20) } }),
      ),
    ).toBeNull();
    expect(
      verifiedFormUrl(defineCampaign({ ...c, revision: "future", intake })),
    ).toBeNull();
  });

  it("blocks the ordinary webhook and substituted bonus text", () => {
    expect(() =>
      defineCampaign({
        ...c,
        intake: { ...c.intake, mode: "website" },
      } as never),
    ).toThrow();
    expect(() =>
      defineCampaign({
        ...c,
        incentive: { ...c.incentive, detail: "extra" } as never,
      }),
    ).toThrow();
  });

  it("expires the greeting at the Central cutoff even on a different device timezone", () => {
    expect(seasonalGreetingActive(c, at("2026-12-31T22:59:59Z"))).toBe(true);
    expect(seasonalGreetingActive(c, at("2026-12-31T23:00:00Z"))).toBe(false);
    expect(offerOpen(c, at("2026-12-31T23:00:00Z"))).toBe(true);
  });

  it("expires only the holiday presentation at the Central cutoff", () => {
    expect(c.incentive.kind).toBe("none");
    expect(seasonalGreetingActive(c, at("2026-12-31T22:59:59.999Z"))).toBe(
      true,
    );
    expect(seasonalGreetingActive(c, at("2027-01-01T00:00:00Z"))).toBe(false);
    expect(offerOpen(c, at("2027-01-01T00:00:00Z"))).toBe(true);
    expect(() =>
      defineCampaign({ ...c, closes: "2027-01-31T17:00:00-06:00" }),
    ).toThrow();
  });

  it("keeps the same native form and shares no data with the generic sales endpoint", () => {
    const verified = defineCampaign({
      ...c,
      intake: {
        ...c.intake,
        verifiedRevision: c.revision + "/" + c.intake.formId,
      },
    });
    expect(verifiedFormUrl(verified)).toBe(
      "https://api.leadconnectorhq.com/widget/form/voPIW9CXsl9t1GWP89K7",
    );
    expect(verifiedFormUrl(verified)).not.toContain("/api/leads");
    expect(verified.enrollmentEnabled).toBe(false);
  });

  it("attributes the shared business card link", () => {
    expect(sourceContext("?via=card")).toBe("shared card");
    expect(sourceContext("")).toBe("direct or unknown");
  });
});
