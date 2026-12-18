import { useEffect, useState } from "react";
import {
  ArrowDown,
  Check,
  Gift,
  Phone,
  CalendarDays,
  TreePine,
} from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import {
  NeighborhoodRecon,
  NeighborhoodCall,
  NeighborhoodWelcome,
} from "@/components/NeighborhoodRecon";
import NeighborhoodMap from "@/components/NeighborhoodMap";
import { special } from "@shared/neighborhoodSpecial";
import {
  enrollmentDeadline,
  offerAvailable,
  offerOpen,
  routeOffer as offer,
  savingsFor,
  quoteTerms as copy,
} from "@shared/routeMembership";

const savings = savingsFor(offer);
const deadline = enrollmentDeadline(offer);
const linkStyle =
  "flex min-h-12 min-w-0 items-center justify-center gap-2 rounded-xl border border-[#bad1bc]/65 px-2 py-2 text-center text-base font-semibold hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";

export default function CrestviewPage() {
  const [open, setOpen] = useState(() => offerOpen(offer));
  const [bonus, setBonus] = useState(() => offerAvailable(offer));
  const [call, setCall] = useState(false);
  function request(callback: boolean) {
    setCall(callback);
    requestAnimationFrame(() => {
      document.getElementById("quote-name")?.focus({ preventScroll: true });
      document.getElementById("quote")?.scrollIntoView({ block: "start" });
    });
  }
  useEffect(() => {
    const oldTitle = document.title;
    const viewport = document.querySelector('meta[name="viewport"]');
    const prior = viewport?.getAttribute("content");
    viewport?.setAttribute("content", "width=device-width, initial-scale=1");
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex,follow";
    document.head.append(meta);
    function refresh() {
      const active = offerAvailable(offer);
      setOpen(offerOpen(offer));
      setBonus(active);
      document.title = active
        ? offer.headline + " | Lawn Trooper"
        : "Athens neighborhood lawn care | Lawn Trooper";
    }
    refresh();
    const timer = window.setInterval(refresh, 15000);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
      document.title = oldTitle;
      meta.remove();
      if (prior != null) viewport?.setAttribute("content", prior);
    };
  }, []);
  return (
    <div className="bg-[#faf8ef] [&>header]:!bg-background">
      <SiteHeader />
      <main className="min-h-screen bg-[#faf8ef] pb-10 text-[#193929]">
        {open ? (
          <>
            <section className="bg-[#163c2b] text-white">
              <div className="mx-auto grid max-w-5xl items-center gap-5 px-4 py-6 md:grid-cols-[.92fr_1.08fr] md:gap-10 md:px-8 md:py-12">
                <div className="text-center md:text-left">
                  <p className="flex items-center justify-center gap-2 text-sm font-bold text-[#fbe2a6] md:justify-start">
                    <TreePine aria-hidden size={18} />
                    {bonus ? offer.headline : "Neighborhood Lawn Care"}
                  </p>
                  <h1 className="mt-2 text-balance text-[2rem] font-bold normal-case leading-[1.07] tracking-tight md:text-5xl">
                    {bonus ? offer.greeting : "Hello, Neighbor!"}
                  </h1>
                  <p className="mx-auto mt-2 max-w-sm text-balance leading-snug text-[#f7f4e8] md:mx-0 md:text-xl">
                    {offer.intro}
                  </p>
                </div>
                <div className="min-w-0 text-center">
                  <div className="rounded-2xl bg-[#fffbf0] px-4 pt-3 pb-4 text-[#153c2a]">
                    <h2 className="text-lg font-bold normal-case">
                      One care plan, two ways to join
                    </h2>
                    <div
                      data-testid="annual-rate"
                      className="my-2 flex flex-wrap items-center justify-between gap-1.5 rounded-xl bg-[#e3ecd9] px-3 py-3 text-left"
                    >
                      <p className="text-base font-bold leading-tight">
                        <span className="text-4xl tracking-tight">
                          ${offer.rates.annual}
                        </span>
                        /month
                      </p>
                      <p className="text-base font-bold">{copy.annual}</p>
                    </div>
                    <div
                      data-testid="flex-rate"
                      className="flex flex-wrap items-center justify-between gap-1.5 px-3 pb-2 text-left"
                    >
                      <p className="font-bold">
                        <span className="text-3xl tracking-tight">
                          ${offer.rates.flexible}
                        </span>
                        /month
                      </p>
                      <p className="font-bold">
                        Flexible · {copy.flexible.toLowerCase()}
                      </p>
                      <p className="w-full text-sm text-[#3e5446]">
                        {copy.notice}
                      </p>
                    </div>
                    <p className="border-t border-[#dadacb] pt-2 text-sm leading-5">
                      Save <strong>${savings.monthly} a month</strong> with the
                      12-month plan. That’s ${savings.yearly} over a year (
                      {savings.percent}%).
                    </p>
                    <button
                      type="button"
                      data-testid="get-quote"
                      onClick={() => request(false)}
                      className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#245633] px-2 py-3 font-bold leading-snug text-white hover:bg-[#153c2a] focus-visible:outline-offset-2"
                    >
                      {special.cta}
                      <ArrowDown size={17} aria-hidden />
                    </button>
                    <p className="mt-2 text-sm leading-5">
                      {copy.qualification}
                    </p>
                  </div>
                  <div className="mt-3 grid gap-2">
                    <a href={"tel:" + special.phone} className={linkStyle}>
                      <Phone aria-hidden size={17} />
                      {copy.phone}
                    </a>
                    {offer.booking ? (
                      <a className={linkStyle} href={offer.booking.url}>
                        <CalendarDays aria-hidden size={18} />
                        {copy.booking}
                      </a>
                    ) : (
                      <button
                        data-testid="request-call"
                        className={linkStyle}
                        type="button"
                        onClick={() => request(true)}
                      >
                        <CalendarDays aria-hidden size={18} />
                        {copy.callback}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </section>
            <NeighborhoodWelcome />
            <section
              data-testid="seasonal-benefits"
              className="mx-auto max-w-2xl px-5 pt-6"
            >
              <p className="text-base font-semibold leading-snug">
                {copy.promise}
              </p>
              <h2 className="mt-5 text-2xl font-bold normal-case leading-tight tracking-tight">
                {copy.services}
              </h2>
              <ul className="my-4 space-y-2">
                {offer.scope.map((s) => (
                  <li key={s} className="flex items-start gap-3">
                    <Check
                      aria-hidden
                      size={18}
                      strokeWidth={3}
                      className="mt-1 shrink-0 text-[#426332]"
                    />
                    {s}
                  </li>
                ))}
              </ul>
              <p className="mb-4 text-sm">
                We pull weeds by hand where needed. John will confirm the work
                for your yard.
              </p>
              {bonus && offer.incentive.kind !== "none" && (
                <div className="rounded-xl border border-[#ddc896] bg-[#fff3d7] p-4">
                  <h3 className="mb-1 flex items-center gap-2 font-bold normal-case tracking-normal text-[#873329]">
                    <Gift aria-hidden size={20} />
                    {offer.incentive.label}
                  </h3>
                  <p>{offer.incentive.detail}</p>
                  <p className="mt-2 text-sm">
                    Enroll by {deadline}. Cleanup dates depend on availability.
                    Requesting a quote doesn’t reserve a rate or bonus.
                  </p>
                </div>
              )}
            </section>
          </>
        ) : (
          <section className="mx-auto max-w-2xl space-y-3 px-4 pt-8">
            <h1 className="text-3xl font-bold normal-case">
              Neighborhood lawn care in Athens
            </h1>
            <p>
              Call us to talk about lawn care for your yard.
            </p>
            <NeighborhoodCall />
          </section>
        )}
        <div className="mx-auto max-w-2xl space-y-4 px-4 pt-5">
          <NeighborhoodRecon open={open} callback={call} />
          {open && <NeighborhoodMap />}
          <aside
            className="rounded-xl border border-[#c7cdbb] p-4 text-base"
            aria-label="Existing customer help"
          >
            <h2 className="text-lg font-bold normal-case">
              Need help with current service?
            </h2>
            <p className="mt-1">
              For an urgent yard issue, call{" "}
              <a
                className="font-semibold underline"
                href={"tel:" + special.phone}
              >
                256-795-2949
              </a>{" "}
              and ask for John. You can also{" "}
              <a
                className="font-semibold underline"
                href="mailto:John@lawn-trooper.com?subject=Current%20service%20issue"
              >
                email the office
              </a>
              .
            </p>
          </aside>
          <a
            href="/#builder"
            className="flex min-h-11 items-center justify-center text-center font-semibold underline underline-offset-4"
          >
            Compare regular plans
          </a>
          <p className="text-center font-bold">Your yard. Our mission.</p>
        </div>
      </main>
    </div>
  );
}
