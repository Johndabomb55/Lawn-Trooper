import { useRef, useState } from "react";
import { Phone, Play } from "lucide-react";
import {
  quoteTerms as copy,
  routeOffer as route,
  verifiedFormUrl,
} from "@shared/routeMembership";
import { special } from "@shared/neighborhoodSpecial";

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

// The provider owns validation, submission and confirmation. Do not infer a
// submission from load, focus, a message event, or a parent-page redirect.
export function NeighborhoodRecon({ callback }: { callback: boolean }) {
  const src = verifiedFormUrl(route);
  if (!src) return null;
  return (
    <section
      id="quote"
      aria-labelledby="quote-title"
      className="-mx-4 scroll-mt-20 bg-white pt-4 sm:mx-0 sm:rounded-xl sm:border sm:border-[#c7cdbb]"
    >
      <div className="px-4">
        <h2
          id="quote-title"
          tabIndex={-1}
          className="text-xl font-bold normal-case"
        >
          {callback ? copy.callback : "Get a free neighborhood quote"}
        </h2>
        <p className="my-2" role="status">
          {callback
            ? copy.callbackNote
            : "Tell us where to visit. No payment, photos or account needed."}
        </p>
        <p id="delivery-help" className="text-sm">
          If the form doesn’t load or you’re unsure it went through, please call
          before trying again.
        </p>
        <NeighborhoodCall />
      </div>
      <iframe
        id="crestview-inquiry"
        title="Lawn Trooper neighborhood quote request"
        aria-describedby="delivery-help"
        width="100%"
        height="1260"
        className="block w-full border-0 min-[370px]:h-[1140px] sm:h-[1010px]"
        src={src}
        referrerPolicy="no-referrer"
      />
    </section>
  );
}

const media = import.meta.glob<string>(
  "/src/media/crestview-holiday.{mp4,vtt,jpg}",
  {
    query: "?url&no-inline",
    import: "default",
    eager: true,
  },
);
export function NeighborhoodWelcome() {
  const video = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false),
    [started, setStarted] = useState(false);
  const path = "/src/media/" + route.video.base + ".";
  const src = media[path + "mp4"],
    poster = media[path + "jpg"],
    captions = media[path + "vtt"];
  // Omit the player when the separate, reviewed media pack is absent.
  if (!src || !poster || !captions || failed) return null;
  return (
    <section
      aria-labelledby="welcome-title"
      className="mx-auto mt-6 max-w-lg px-4 text-center"
    >
      <h2
        id="welcome-title"
        className="mb-3 text-2xl font-bold normal-case tracking-tight"
      >
        {route.video.heading}
      </h2>
      <div className="relative mx-auto w-full max-w-[min(21rem,39svh)] overflow-hidden rounded-2xl bg-[#183c2c] shadow-sm">
        <video
          controls={started}
          playsInline
          ref={video}
          src={src}
          poster={poster}
          preload="none"
          onError={() => setFailed(true)}
          onPlay={(event) => {
            if (!started && captions) {
              const track = event.currentTarget.textTracks[0];
              if (track) track.mode = "showing";
            }
            setStarted(true);
          }}
          aria-label={route.video.heading}
          className="block aspect-[9/16] w-full bg-black object-contain"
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
              const player = video.current;
              if (!player) return;
              void player
                .play()
                .then(() => player.focus({ preventScroll: true }))
                .catch(() => {
                  // Keep native play and accessibility controls usable after a blocked start.
                  setStarted(true);
                  player.focus({ preventScroll: true });
                });
            }}
            className={
              "absolute inset-0 flex flex-col items-center justify-end gap-2 pb-[6%] focus-visible:outline focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-white " +
              "bg-gradient-to-t from-black/55 via-transparent to-transparent"
            }
          >
            <span className="flex items-center gap-2 rounded-full bg-[#f5d78d] px-4 py-3 font-bold text-[#183c2c] shadow-lg">
              <Play size={22} fill="currentColor" aria-hidden />
              Play message
            </span>
          </button>
        )}
      </div>
    </section>
  );
}
