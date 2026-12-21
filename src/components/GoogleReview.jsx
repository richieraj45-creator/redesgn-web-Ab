import { useState } from "react";
import { ArrowUpRight, Star } from "lucide-react";
import { CONTACT, GOOGLE_RATING } from "../data/siteData";

const STAR_GOLD = "#E3A82B";

// Every star opens the same Google review page. Google does not let a website
// pre-fill the rating, and sending only some ratings to Google is not allowed,
// so nothing is stored or filtered here: the visitor picks stars on Google.
export function GoogleStarPicker({ size = "lg", source = "page" }) {
  const [hover, setHover] = useState(0);
  const box = size === "lg" ? "h-12 w-12 sm:h-14 sm:w-14" : "h-11 w-11";
  const icon = size === "lg" ? "h-7 w-7 sm:h-8 sm:w-8" : "h-6 w-6";

  return (
    <div className="flex items-center gap-1" onMouseLeave={() => setHover(0)} data-testid={`google-star-picker-${source}`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <a
          key={n}
          href={CONTACT.googleReviewUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Review Askaran Binjraj on Google, star ${n} of 5`}
          onMouseEnter={() => setHover(n)}
          onFocus={() => setHover(n)}
          onBlur={() => setHover(0)}
          className={`group/star inline-flex ${box} items-center justify-center rounded-full outline-none transition-transform duration-200 hover:scale-110 focus-visible:ring-2 focus-visible:ring-white/80 active:scale-95`}
        >
          <Star
            className={`${icon} transition-all duration-200`}
            style={{ color: STAR_GOLD, fill: n <= hover ? STAR_GOLD : "transparent", strokeWidth: 1.6 }}
          />
        </a>
      ))}
    </div>
  );
}

// Dark call-to-action card used at the end of every blog and on the Contact page.
export function GoogleReviewPanel({ source = "page", className = "" }) {
  return (
    <div
      className={`relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#161210] via-[#1f1815] to-[#33100d] p-6 text-white shadow-[0_24px_60px_rgba(17,17,17,.28)] sm:p-9 ${className}`}
      data-testid={`google-review-panel-${source}`}
    >
      <span aria-hidden="true" className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-brand-red/35 blur-3xl" />
      <span aria-hidden="true" className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-white/5 blur-3xl" />
      <div className="relative">
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-white/60">Google reviews</p>
        <h3 className="mt-3 max-w-xl font-serif text-2xl leading-snug sm:text-3xl">How was your visit to Askaran Binjraj?</h3>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/70">
          Tap a star to open our Google review page. You choose your stars and write your own words there. Honest feedback helps other families and helps us improve.
        </p>
        <div className="mt-6"><GoogleStarPicker source={source} /></div>
        <p className="mt-5 text-xs leading-relaxed text-white/55">
          Opens Google in a new tab. Every star goes to the same page. Rated {GOOGLE_RATING.score} on Google from {GOOGLE_RATING.count} reviews, as of {GOOGLE_RATING.asOf}.
        </p>
      </div>
    </div>
  );
}

function PartialStars({ score }) {
  return (
    <div className="flex gap-1" role="img" aria-label={`${score} out of 5 stars on Google`}>
      {[0, 1, 2, 3, 4].map((i) => {
        const fill = Math.max(0, Math.min(1, Number(score) - i));
        return (
          <span key={i} className="relative inline-block h-6 w-6 sm:h-7 sm:w-7">
            <Star className="absolute inset-0 h-full w-full" style={{ color: STAR_GOLD, fill: "transparent", strokeWidth: 1.5 }} />
            <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
              <Star className="h-6 w-6 sm:h-7 sm:w-7" style={{ color: STAR_GOLD, fill: STAR_GOLD, strokeWidth: 1.5 }} />
            </span>
          </span>
        );
      })}
    </div>
  );
}

// The real rating, with a link to the live review list so anyone can check it.
export function GoogleRatingCard({ className = "" }) {
  return (
    <div className={`relative flex h-full flex-col justify-between overflow-hidden rounded-2xl bg-brand-ink p-7 text-white sm:p-9 ${className}`} data-testid="google-rating-card">
      <span aria-hidden="true" className="pointer-events-none absolute -left-16 -top-20 h-56 w-56 rounded-full bg-brand-red/30 blur-3xl" />
      <div className="relative">
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-white/60">Rated on Google</p>
        <div className="mt-5 flex items-end gap-4">
          <span className="font-serif text-7xl font-medium leading-none sm:text-8xl">{GOOGLE_RATING.score}</span>
          <span className="pb-2 text-sm text-white/60">out of 5</span>
        </div>
        <div className="mt-4"><PartialStars score={GOOGLE_RATING.score} /></div>
        <p className="mt-4 text-base text-white/85">From {GOOGLE_RATING.count} reviews written by customers on Google.</p>
        <p className="mt-1 text-xs text-white/50">Figures as of {GOOGLE_RATING.asOf}.</p>
      </div>
      <a
        href={CONTACT.mapsReviewUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="relative mt-8 inline-flex w-fit items-center gap-2 rounded-full bg-white px-6 py-3.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-ink transition-colors hover:bg-brand-red hover:text-white"
        data-testid="read-google-reviews"
      >
        Read every review on Google <ArrowUpRight className="h-4 w-4" />
      </a>
    </div>
  );
}
