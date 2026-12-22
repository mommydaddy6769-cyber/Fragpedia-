import { clsx } from "clsx";
import type { FragranceEntry } from "@typeDefs/fragrance";
import { getSeasonRatingColor, getSeasonRatingLabel } from "@utils/fragranceHelpers";
import { accentVariants } from "@design/tokens";

interface WeatherSeasonsProps {
  fragrance: FragranceEntry;
  className?: string;
}

type WeatherRating = "ideal" | "good" | "avoid" | "unrated";
type SeasonRating = "ideal" | "good" | "avoid" | "unrated";
type OccasionRating = "ideal" | "good" | "avoid" | "unrated";

const weatherIcons = {
  sunny: "☀️",
  cloudy: "☁️",
  rainy: "🌧️",
  cold: "❄️",
  hot: "🔥",
};

const weatherLabels = {
  sunny: "Sunny",
  cloudy: "Cloudy",
  rainy: "Rainy",
  cold: "Cold",
  hot: "Hot",
};

const seasonLabels = {
  spring: "Spring",
  summer: "Summer",
  autumn: "Autumn",
  winter: "Winter",
};

export function WeatherSeasons({ fragrance, className = "" }: WeatherSeasonsProps) {
  const variants = accentVariants(fragrance.id);

  return (
    <div
      className={clsx("space-y-6 max-w-[800px] mx-auto", className)}
      style={{ "--accent-color": variants.base } as React.CSSProperties}
    >
      <div>
        <h3 className="font-display text-lg text-ink mb-4">Weather & Seasons</h3>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6" role="group" aria-label="Weather suitability">
          {(["sunny", "cloudy", "rainy", "cold", "hot"] as const).map((weather) => {
            const rating = fragrance.weatherSuitability[weather] as WeatherRating;
            return (
              <button
                key={weather}
                className={clsx(
                  "flex flex-col items-center gap-2 p-4 rounded-xl border transition-all duration-base",
                  "border-ash-200 hover:border-ash-300 focus-luxury",
                  rating === "ideal" && "bg-teal-50 border-teal-200",
                  rating === "avoid" && "bg-red-50 border-red-200"
                )}
                aria-pressed={rating === "ideal"}
              >
                <span className="text-2xl" aria-hidden="true">{weatherIcons[weather]}</span>
                <span className="font-sans text-sm font-medium text-ash-700">{weatherLabels[weather]}</span>
                <span
                  className={clsx(
                    "font-mono text-[var(--text-mono-small)] px-2 py-0.5 rounded-full",
                    rating === "ideal" && "bg-teal-100 text-teal-700",
                    rating === "good" && "bg-gold-100 text-gold-700",
                    rating === "avoid" && "bg-red-100 text-red-700",
                    rating === "unrated" && "bg-ash-100 text-ash-500"
                  )}
                >
                  {getSeasonRatingLabel(rating)}
                </span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3" role="group" aria-label="Seasonal suitability">
          {(["spring", "summer", "autumn", "winter"] as const).map((season) => {
            const rating = fragrance.seasons[season] as SeasonRating;
            return (
              <button
                key={season}
                className={clsx(
                  "flex flex-col items-center gap-2 p-4 rounded-xl border transition-all duration-base",
                  "border-ash-200 hover:border-ash-300 focus-luxury",
                  rating === "ideal" && "bg-teal-50 border-teal-200",
                  rating === "avoid" && "bg-red-50 border-red-200"
                )}
                aria-pressed={rating === "ideal"}
              >
                <span className="font-display text-lg" style={{ color: getSeasonRatingColor(rating) }}>{seasonLabels[season].charAt(0)}</span>
                <span className="font-sans text-sm font-medium text-ash-700">{seasonLabels[season]}</span>
                <span
                  className={clsx(
                    "font-mono text-[var(--text-mono-small)] px-2 py-0.5 rounded-full",
                    rating === "ideal" && "bg-teal-100 text-teal-700",
                    rating === "good" && "bg-gold-100 text-gold-700",
                    rating === "avoid" && "bg-red-100 text-red-700",
                    rating === "unrated" && "bg-ash-100 text-ash-500"
                  )}
                >
                  {getSeasonRatingLabel(rating)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="border-t border-ash-200 pt-6">
        <h4 className="font-display text-sm text-ink mb-4">Best Occasions</h4>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3" role="group" aria-label="Occasion suitability">
          {(["daytime", "evening", "casual", "formal", "intimate", "office"] as const).map((occasion) => {
            const rating = fragrance.occasions[occasion] as OccasionRating;
            return (
              <button
                key={occasion}
                className={clsx(
                  "flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors",
                  "border-ash-200 hover:border-ash-300 focus-luxury",
                  rating === "ideal" && "bg-teal-50 border-teal-200",
                  rating === "good" && "bg-gold-50 border-gold-200",
                  rating === "avoid" && "bg-red-50 border-red-200"
                )}
                aria-pressed={rating === "ideal"}
              >
                <span
                  className={clsx(
                    "w-2 h-2 rounded-full",
                    rating === "ideal" && "bg-teal-600",
                    rating === "good" && "bg-gold-600",
                    rating === "avoid" && "bg-red-600",
                    rating === "unrated" && "bg-ash-400"
                  )}
                />
                <span className="font-sans text-sm text-ash-700 capitalize">{occasion}</span>
                <span
                  className={clsx(
                    "font-mono text-[var(--text-mono-small)] px-2 py-0.5 rounded-full ml-auto",
                    rating === "ideal" && "bg-teal-100 text-teal-700",
                    rating === "good" && "bg-gold-100 text-gold-700",
                    rating === "avoid" && "bg-red-100 text-red-700",
                    rating === "unrated" && "bg-ash-100 text-ash-500"
                  )}
                >
                  {getSeasonRatingLabel(rating)}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
