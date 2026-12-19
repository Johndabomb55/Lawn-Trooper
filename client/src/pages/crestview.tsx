import { useEffect, useState } from "react";
import { ArrowDown, Check, Phone, CalendarDays } from "lucide-react";
import johnSmall from "@/media/john-crestview-360.webp";
import johnLarge from "@/media/john-crestview-720.webp";
import SiteHeader from "@/components/SiteHeader";
import {
  NeighborhoodRecon,
  NeighborhoodCall,
} from "@/components/NeighborhoodRecon";
import NeighborhoodMap from "@/components/NeighborhoodMap";
import { special } from "@shared/neighborhoodSpecial";
import {
  verifiedFormUrl,
  seasonalGreetingActive,
  offerOpen,
  routeOffer as offer,
  savingsFor,
  quoteTerms as copy,
} from "@shared/routeMembership";

const savings = savingsFor(offer);
const intakeReady = Boolean(verifiedFormUrl(offer));
const linkStyle =
  "flex min-h-12 min-w-0 items-center justify-center gap-2 rounded-xl border border-[#bad1bc]/65 px-2 py-2 text-center text-base font-semibold hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2";

export default function CrestviewPage() {
  const [open, setOpen] = useState(() => offerOpen(offer));
  const [seasonal, setSeasonal] = useState(() => seasonalGreetingActive(offer));
  const [call, setCall] = useState(false);
  function request(callback: boolean) {
    setCall(callback);
    requestAnimationFrame(() => {
      document.getElementById("quote-title")?.focus({ preventScroll: true });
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
      const active = seasonalGreetingActive(offer);
      setOpen(offerOpen(offer));
      setSeasonal(active);
      document.title = active
        ? "Crestview " + offer.headline + " | Lawn Trooper"
        : "Athens neighborhood lawn care | Lawn Trooper";
    }
    refresh();
    const ms = Date.parse(offer.closes) - Date.now();
    const expiry =
      ms > 0 && ms <= 2147483647 ? window.setTimeout(refresh, ms) : undefined;
    const timer = window.setInterval(refresh, 15000);
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(expiry);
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
              <div className="mx-auto grid max-w-5xl items-center gap-4 px-4 py-5 md:grid-cols-[.94fr_1.06fr] md:gap-9 md:px-8 md:py-9">
                <div>
                  <p
                    className="text-center text-base font-semibold text-[#fbe2a6] md:text-left md:text-xl"
                    data-testid="greeting"
                  >
                    {seasonal ? offer.greeting : "Hello, Neighbor!"}
                  </p>
                  <h1 className="mt-1 text-balance text-center text-[1.8rem] font-bold normal-case leading-[1.15] md:text-left md:text-[2.5rem]">
                    {offer.headline} from {"$"}
                    {offer.rates.annual}/month
                  </h1>
                  <div className="mt-3 flex items-center gap-3 md:mt-5 md:flex-col md:items-start md:gap-4">
                    <img
                      data-testid="john-photo"
                      src={johnSmall}
                      srcSet={`${johnSmall} 360w, ${johnLarge} 720w`}
                      sizes="(min-width: 768px) 216px, (min-width: 500px) 160px, 32vw"
                      width={360}
                      height={480}
                      fetchPriority="high"
                      decoding="async"
                      alt="John Claxton, your neighbor and the owner of Lawn Trooper, in his green cap and uniform"
                      className="h-auto w-[32vw] max-w-40 shrink-0 rounded-xl ring-1 ring-white/30 md:w-[216px] md:max-w-none"
                    />
                    <p className="text-[0.9375rem] leading-snug text-[#f7f4e8] sm:text-base md:max-w-md md:text-lg">
                      {offer.intro}
                    </p>
                  </div>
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
                      12-month plan. That’s ${savings.yearly} over a year.
                    </p>
                    {intakeReady ? (
                      <button
                        type="button"
                        data-testid="get-quote"
                        onClick={() => request(false)}
                        className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#245633] px-2 py-3 font-bold leading-snug text-white hover:bg-[#153c2a] focus-visible:outline-offset-2"
                      >
                        {special.cta}
                        <ArrowDown size={17} aria-hidden />
                      </button>
                    ) : (
                      <a
                        data-testid="call-quote"
                        className="mt-3 flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#245633] px-3 py-3 font-bold text-white"
                        href={"tel:" + special.phone}
                      >
                        <Phone aria-hidden size={17} /> Call for a neighborhood
                        quote
                      </a>
                    )}
                    <p className="mt-2 text-sm leading-5">
                      {copy.qualification}
                    </p>
                  </div>
                  {intakeReady && (
                    <div className="mt-3 grid gap-2">
                      <a href={"tel:" + special.phone} className={linkStyle}>
                        <Phone aria-hidden size={17} />
                        {copy.phone} — 256-795-2949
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
                  )}
                </div>
              </div>
            </section>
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
                Both options cover the same personalized care plan for your
                yard.
              </p>
            </section>
          </>
        ) : (
          <section className="mx-auto max-w-2xl space-y-3 px-4 pt-8">
            <h1 className="text-3xl font-bold normal-case">
              Neighborhood lawn care in Athens
            </h1>
            <p>Call us to talk about lawn care for your yard.</p>
            <NeighborhoodCall />
          </section>
        )}
        <div className="mx-auto max-w-2xl space-y-4 px-4 pt-5">
          {open && <NeighborhoodRecon callback={call} />}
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
                {special.phone.replace(
                  /^\+1(\d{3})(\d{3})(\d{4})$/,
                  "$1-$2-$3",
                )}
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
