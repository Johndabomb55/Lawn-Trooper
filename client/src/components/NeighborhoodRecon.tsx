import { useRef, useState, type FormEvent } from "react";
import { Phone, Play, CheckCircle2 } from "lucide-react";
import { checkBlock } from "@shared/crestviewBlocks";
import {
  quoteTerms as copy,
  routeOffer as route,
  offerAvailable,
  offerOpen,
  sourceContext,
} from "@shared/routeMembership";
import { special } from "@shared/neighborhoodSpecial";
import badge from "@assets/lawn-trooper-logo-badge-2026-transparent.png";

export function NeighborhoodCall() {
  return (
    <a
      href={"tel:" + special.phone}
      className="flex min-h-11 items-center justify-center gap-2 font-semibold underline underline-offset-4"
    >
      <Phone aria-hidden size={16} />
      Call Lawn Trooper
    </a>
  );
}

const inputStyle =
  "mt-1 block w-full rounded-lg border border-[#929e90] bg-white px-3 py-2.5 text-base font-normal text-[#183c2c] focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#285936]";
const sanitize = (s: string) =>
  s
    .replace(/[\u0000-\u001f<>]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
type State =
  | "ready"
  | "pending"
  | "received"
  | "uncertain"
  | "closed"
  | "invalid";

// Select one surface for the entire request. Never post an embedded lead a
// second time, interpret a frame load as success or pass customer data via URL.
export function NeighborhoodRecon(props: {
  open: boolean;
  callback?: boolean;
}) {
  if (route.intake.mode !== "native") return <WebsiteRequest {...props} />;
  if (!props.open || route.intake.verifiedRevision !== route.revision)
    return null;
  const src =
    "https://api.leadconnectorhq.com/widget/form/" + route.intake.formId;
  return (
    <section
      id="quote"
      aria-labelledby="quote-title"
      className="scroll-mt-20 rounded-xl border border-[#c7cdbb] bg-white p-3"
    >
      <h2 id="quote-title" className="text-xl font-bold normal-case">
        {props.callback ? copy.callback : "Get a free neighborhood quote"}
      </h2>
      <p className="my-2">
        {props.callback
          ? "Please add your preferred call time in the message. John will confirm availability."
          : "John will review your yard with you. No payment or photos needed."}
      </p>
      <div className="flex flex-wrap items-center justify-between gap-1 text-sm">
        <a
          className="inline-flex min-h-11 items-center font-semibold underline"
          href={src}
          referrerPolicy="no-referrer"
        >
          Open form full screen
        </a>
        <NeighborhoodCall />
      </div>
      {/* The old chat dismissal rule also hides all LeadConnector frames.
          Keep this one provider form visible without showing the chat popup. */}
      <style>
        {"#quote > iframe#quote-name { display: block !important; }"}
      </style>
      <iframe
        id="quote-name"
        title="Lawn Trooper neighborhood quote request"
        width="100%"
        height="1200"
        className="block w-full border-0"
        src={src}
        referrerPolicy="no-referrer"
      />
    </section>
  );
}

function WebsiteRequest({
  open,
  callback = false,
}: {
  open: boolean;
  callback?: boolean;
}) {
  const [state, setState] = useState<State>("ready");
  const sending = useRef(false);
  const result = useRef<HTMLDivElement>(null);
  const busy = state === "pending";
  function finish(status: State) {
    setState(status);
    requestAnimationFrame(() => {
      result.current?.focus({ preventScroll: true });
      result.current?.scrollIntoView({ block: "center" });
    });
  }
  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending.current) return;
    if (!offerOpen(route)) return finish("closed");
    const form = e.currentTarget;
    const raw = new FormData(form);
    const get = (key: string) => sanitize(String(raw.get(key) ?? ""));
    const phone = get("phone")
      .replace(/\D/g, "")
      .replace(/^1(?=\d{10}$)/, "");
    const name = get("name"),
      address = get("address"),
      email = get("email");
    const bad =
      name.length < 2
        ? ["name", "Please enter your name."]
        : !/^\d{10}$/.test(phone) || /[^\d +().-]/.test(get("phone"))
          ? ["phone", "Please enter a 10-digit phone number."]
          : address.length < 4
            ? ["address", "Please enter the street address for the yard."]
            : email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
              ? ["email", "Please check your email address."]
              : null;
    if (bad) {
      const field = form.elements.namedItem(bad[0]) as HTMLInputElement;
      field.setCustomValidity(bad[1]);
      field.reportValidity();
      field.focus();
      return;
    }
    if (!form.reportValidity() || !raw.has("permission")) return;
    sending.current = true;
    setState("pending");
    // Existing intake uses notes for attribution. All route matches remain advisory.
    // The regular email field triggers a generic plan confirmation. Store the optional
    // reply address in notes until the provider has a dedicated quote-only template.
    const source = route.source,
      sourceDetail = route.detail;
    const notes = [
      "[Attribution] Source: " +
        source +
        " | Detail: " +
        sourceDetail +
        " | Landing: " +
        route.path +
        " | Referrer: unspecified |",
      "Campaign: " +
        route.revision +
        " | Entry: " +
        sourceContext(window.location.search),
      callback
        ? "Personal callback requested. No appointment booked."
        : "Free quote requested.",
      callback && get("time") && "Preferred time (Central): " + get("time"),
      (offerAvailable(route) ? "December neighborhood" : "Neighborhood") +
        " quote inquiry only. No enrollment or payment.",
      "Street screening: " +
        checkBlock(address, route.segments) +
        ". Confirm address, yard and price with John.",
      "Callback permission: " +
        copy.permission +
        " " +
        new Date().toISOString() +
        " " +
        route.revision,
      email && "Reply email: " + email,
      get("info") && "Neighbor’s note: " + get("info"),
    ]
      .filter(Boolean)
      .join("\n");
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 30000);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        redirect: "error",
        signal: controller.signal,
        body: JSON.stringify({
          name,
          phone,
          address,
          notes,
          source,
          sourceDetail,
          landingPath: route.path,
          propertyType: "residential",
          plan: callback
            ? "Personal call request for John"
            : offerAvailable(route)
              ? "December neighborhood quote request"
              : "Neighborhood quote request",
          contactMethod: "phone",
          yardSize: "Free yard assessment requested",
          basicAddons: [],
          premiumAddons: [],
        }),
      });
      if (res.status === 400 || res.status === 422) {
        sending.current = false;
        return finish("invalid");
      }
      const data = await res.json();
      if (
        res.ok &&
        data?.success === true &&
        data.leadId &&
        data.delivery?.leadSaved === true &&
        data.delivery?.emailDelivered === true &&
        data.delivery?.ghlDelivered === true
      ) {
        form.reset();
        finish("received");
      } else finish("uncertain");
    } catch {
      finish("uncertain");
    } finally {
      window.clearTimeout(timeout);
    }
  }
  const received = state === "received",
    uncertain = state === "uncertain";
  if (!open && !busy && !received && !uncertain) return null;
  return (
    <section
      id="quote"
      aria-labelledby="quote-title"
      className="scroll-mt-20 rounded-2xl border border-[#d5d9c8] bg-white p-5 shadow-sm sm:p-7"
    >
      <h2
        id="quote-title"
        className="text-2xl font-bold normal-case tracking-tight"
      >
        {received
          ? "Quote request received"
          : uncertain
            ? "Please call to confirm"
            : callback
              ? copy.callback
              : "Get a free neighborhood quote"}
      </h2>
      <div
        tabIndex={-1}
        ref={result}
        role="status"
        className="mt-2 outline-none"
      >
        {received ? (
          <>
            <CheckCircle2
              aria-hidden
              className="my-3 text-green-800"
              size={36}
            />
            <p className="text-lg">{copy.received}</p>
          </>
        ) : uncertain ? (
          <p>
            We couldn’t confirm delivery. Please call us at 256-795-2949 so we
            can check your request before you send it again.
          </p>
        ) : state === "invalid" ? (
          <p>
            We couldn’t accept those details. Please check them and try again or
            call us.
          </p>
        ) : state === "closed" ? (
          <p>Please call us about lawn care.</p>
        ) : (
          <p className="text-sm">
            {callback
              ? copy.callbackNote
              : "No payment or photos needed. John will review your yard with you."}
          </p>
        )}
      </div>
      {!received && !uncertain && state !== "closed" && (
        <form
          onSubmit={send}
          method="post"
          action="/api/leads"
          aria-busy={busy}
          onInput={(e) =>
            (e.target as HTMLInputElement).setCustomValidity?.("")
          }
        >
          <fieldset disabled={busy} className="my-4 min-w-0 space-y-3">
            <label className="block font-semibold">
              Name
              <input
                name="name"
                id="quote-name"
                autoComplete="name"
                required
                minLength={2}
                maxLength={100}
                className={inputStyle}
              />
            </label>
            <label className="block font-semibold">
              Phone number
              <input
                name="phone"
                type="tel"
                autoComplete="tel"
                required
                maxLength={24}
                className={inputStyle}
              />
            </label>
            <label className="block font-semibold">
              Service address
              <input
                name="address"
                autoComplete="street-address"
                placeholder="Street, city and ZIP"
                required
                maxLength={200}
                className={inputStyle}
              />
            </label>
            {callback && (
              <label className="block font-semibold">
                Preferred call time{" "}
                <span className="font-normal">(Central, optional)</span>
                <input
                  name="time"
                  maxLength={90}
                  className={inputStyle}
                  placeholder="For example, Friday after 3 pm"
                />
              </label>
            )}
            <label className="block font-semibold">
              Email <span className="font-normal">(optional)</span>
              <input
                name="email"
                type="email"
                autoComplete="email"
                maxLength={220}
                className={inputStyle}
              />
            </label>
            <label className="block font-semibold">
              Additional information{" "}
              <span className="font-normal">(optional)</span>
              <textarea
                rows={2}
                name="info"
                maxLength={600}
                className={inputStyle}
              />
            </label>
            <label className="flex min-h-11 cursor-pointer gap-3 py-1 text-sm leading-5">
              <input
                type="checkbox"
                name="permission"
                required
                className="mt-1 h-5 w-5 shrink-0 accent-[#285936]"
              />
              {copy.permission}
            </label>
            <button
              data-testid="send-quote"
              type="submit"
              className="min-h-12 w-full rounded-lg bg-[#285936] px-2 py-3 font-bold text-white hover:bg-[#183c2c]"
            >
              {busy
                ? "Sending…"
                : callback
                  ? "Send My Call Request"
                  : "Send My Quote Request"}
            </button>
          </fieldset>
        </form>
      )}
      <NeighborhoodCall />
    </section>
  );
}

const media = import.meta.glob<string>("/src/media/*-welcome.{mp4,vtt,jpg}", {
  query: "?url&no-inline",
  import: "default",
  eager: true,
});
export function NeighborhoodWelcome() {
  const video = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false),
    [started, setStarted] = useState(false);
  const path = "/src/media/" + route.video.base + ".";
  const src = media[path + "mp4"],
    poster = media[path + "jpg"],
    captions = media[path + "vtt"];
  if (!src || failed) return null;
  return (
    <section
      aria-labelledby="welcome-title"
      className="mx-auto mt-6 max-w-2xl px-4"
    >
      <h2
        id="welcome-title"
        className="mb-3 text-2xl font-bold normal-case tracking-tight"
      >
        {route.video.heading}
      </h2>
      <div className="relative overflow-hidden rounded-2xl bg-[#183c2c]">
        <video
          controls
          playsInline
          ref={video}
          src={src}
          poster={poster}
          preload="metadata"
          onError={() => setFailed(true)}
          onPlay={() => setStarted(true)}
          aria-label={route.video.heading}
          className="max-h-[70vh] min-h-48 w-full bg-black"
        >
          {captions && (
            <track
              kind="captions"
              srcLang="en"
              label="English"
              src={captions}
              default
            />
          )}
        </video>
        {!started && (
          <button
            type="button"
            aria-label={"Play " + route.video.heading}
            onClick={() => {
              setStarted(true);
              video.current?.play().catch(() => video.current?.focus());
            }}
            className={
              "absolute inset-0 flex flex-col items-center justify-center gap-2 " +
              (poster
                ? "bg-black/20"
                : "bg-gradient-to-br from-[#244e36] to-[#0d271d]")
            }
          >
            {!poster && (
              <img src={badge} alt="" className="h-24 w-24 object-contain" />
            )}
            <span className="flex items-center gap-2 rounded-full bg-[#f5d78d] px-5 py-3 font-bold text-[#183c2c] shadow-lg">
              <Play size={22} fill="currentColor" aria-hidden />
              Play message
            </span>
          </button>
        )}
      </div>
    </section>
  );
}
