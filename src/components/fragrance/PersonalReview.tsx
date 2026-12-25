import { useState } from "react";
import { Star, Heart } from "lucide-react";
import { clsx } from "clsx";
import type { PersonalReview as PersonalReviewType, FragranceEntry } from "@typeDefs/fragrance";
import { formatDate } from "@utils/format";
import { accentVariants } from "@design/tokens";
import { MagneticButton } from "@components/ui/MagneticButton";

interface PersonalReviewProps {
  fragrance: FragranceEntry;
  userReview?: PersonalReviewType;
  onSaveReview?: (_review: Omit<PersonalReviewType, "id" | "createdAt">) => void;
  editable?: boolean;
  className?: string;
}

const projectionLabels = {
  Intimate: "Intimate",
  Moderate: "Moderate",
  Strong: "Strong",
  Enormous: "Enormous",
};

export function PersonalReview({
  fragrance,
  userReview,
  onSaveReview,
  editable = false,
  className = "",
}: PersonalReviewProps) {
  const variants = accentVariants(fragrance.id);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState<{
    rating: number;
    longevity: number;
    projection: "Intimate" | "Moderate" | "Strong" | "Enormous";
    weather: "sunny" | "cloudy" | "rainy" | "cold" | "hot";
    season: "spring" | "summer" | "autumn" | "winter";
    occasion: "daytime" | "evening" | "casual" | "formal" | "intimate" | "office";
    notes: string;
    wornDate: string;
  }>({
    rating: userReview?.rating || 0,
    longevity: userReview?.longevity || fragrance.longevity.hours,
    projection: userReview?.projection || fragrance.longevity.projection,
    weather: userReview?.weather || "sunny",
    season: userReview?.season || "spring",
    occasion: userReview?.occasion || "casual",
    notes: userReview?.notes || "",
    wornDate: (userReview?.wornDate as string) ?? new Date().toISOString().split("T")[0],
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSaveReview && formData.rating > 0) {
      onSaveReview({
        fragranceId: fragrance.id,
        ...formData,
      });
    }
    setEditing(false);
  };

  if (!editable && !userReview && !fragrance.communityRating) {
    return null;
  }

  return (
    <div
      className={clsx("max-w-[800px] mx-auto space-y-6", className)}
      style={{ "--accent-color": variants.base } as React.CSSProperties}
    >
      <h3 className="font-display text-lg text-ink flex items-center gap-2">
        <Heart className="w-5 h-5" style={{ color: variants.base }} aria-hidden="true" />
        {userReview ? "Your Review" : "Community Consensus"}
      </h3>

      {userReview ? (
        <div className="space-y-4 p-4 bg-surface rounded-xl border border-ash-200">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className="w-6 h-6"
                  style={{
                    color: star <= userReview.rating ? variants.base : "#E8E6E4",
                    fill: star <= userReview.rating ? "currentColor" : "none",
                  }}
                  aria-hidden="true"
                />
              ))}
            </div>
            <span className="font-mono text-xl" style={{ color: variants.base }}>
              {userReview.rating.toFixed(1)}/5
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4 pt-4 border-t border-ash-200">
            <div>
              <p className="font-mono text-[var(--text-mono-small)] text-ash-500">Longevity</p>
              <p className="font-mono text-lg text-ink">{userReview.longevity}h</p>
            </div>
            <div>
              <p className="font-mono text-[var(--text-mono-small)] text-ash-500">Projection</p>
              <p className="font-mono text-[var(--text-mono)] text-ink">{projectionLabels[userReview.projection]}</p>
            </div>
            <div>
              <p className="font-mono text-[var(--text-mono-small)] text-ash-500">Weather</p>
              <p className="font-mono text-[var(--text-mono)] text-ink capitalize">{userReview.weather}</p>
            </div>
            <div>
              <p className="font-mono text-[var(--text-mono-small)] text-ash-500">Season</p>
              <p className="font-mono text-[var(--text-mono)] text-ink capitalize">{userReview.season}</p>
            </div>
          </div>

          {userReview.notes && (
            <div className="mt-4 pt-4 border-t border-ash-200 prose prose-sm max-w-none">
              <p className="text-ash-700 leading-relaxed whitespace-pre-wrap">{userReview.notes}</p>
            </div>
          )}

          <p className="font-mono text-[var(--text-mono-small)] text-ash-500">
            Worn on {formatDate(userReview.wornDate)} • Added {formatDate(userReview.createdAt)}
          </p>
        </div>
      ) : (
        <div className="space-y-4 p-4 bg-ash-50 rounded-xl border border-ash-200">
          <p className="font-mono text-[var(--text-mono-small)] text-ash-600">
            {fragrance.reviewCount || 0} community reviews • Average {fragrance.communityRating?.toFixed(1) || "—"}/5
          </p>
          {editable && (
            <MagneticButton variant="secondary" onClick={() => setEditing(true)} size="sm">
              Write a Review
            </MagneticButton>
          )}
        </div>
      )}

      {editable && editing && (
        <form onSubmit={handleSubmit} className="space-y-6 p-6 bg-surface rounded-xl border border-ash-200 animate-atelier-reveal">
          <div>
            <label className="block font-mono text-[var(--text-mono-small)] text-ash-600 mb-2">Your Rating</label>
            <div className="flex items-center gap-2" role="radiogroup" aria-label="Rating">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setFormData({ ...formData, rating: star })}
                  className={clsx(
                    "p-2 rounded-lg transition-colors focus-luxury",
                    star <= formData.rating
                      ? "bg-gold-100 text-gold-600"
                      : "bg-ash-100 text-ash-400 hover:bg-ash-200"
                  )}
                  aria-label={`${star} star${star > 1 ? "s" : ""}`}
                  role="radio"
                  aria-checked={star <= formData.rating}
                >
                  <Star className="w-8 h-8" fill={star <= formData.rating ? "currentColor" : "none"} />
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <label className="block font-mono text-[var(--text-mono-small)] text-ash-600 mb-2">Longevity (hours)</label>
              <input
                type="number"
                min="0"
                max="24"
                step="0.5"
                value={formData.longevity}
                onChange={(e) => setFormData({ ...formData, longevity: parseFloat(e.target.value) || 0 })}
                className="w-full px-3 py-2 bg-surface border border-ash-200 rounded-md font-mono text-[var(--text-mono)] focus-luxury"
              />
            </div>
            <div>
              <label className="block font-mono text-[var(--text-mono-small)] text-ash-600 mb-2">Projection</label>
              <select
                value={formData.projection}
                onChange={(e) => setFormData({ ...formData, projection: e.target.value as typeof formData.projection })}
                className="w-full px-3 py-2 bg-surface border border-ash-200 rounded-md font-sans focus-luxury"
              >
                <option value="Intimate">Intimate</option>
                <option value="Moderate">Moderate</option>
                <option value="Strong">Strong</option>
                <option value="Enormous">Enormous</option>
              </select>
            </div>
            <div>
              <label className="block font-mono text-[var(--text-mono-small)] text-ash-600 mb-2">Weather</label>
              <select
                value={formData.weather}
                onChange={(e) => setFormData({ ...formData, weather: e.target.value as typeof formData.weather })}
                className="w-full px-3 py-2 bg-surface border border-ash-200 rounded-md font-sans focus-luxury"
              >
                <option value="sunny">Sunny</option>
                <option value="cloudy">Cloudy</option>
                <option value="rainy">Rainy</option>
                <option value="cold">Cold</option>
                <option value="hot">Hot</option>
              </select>
            </div>
            <div>
              <label className="block font-mono text-[var(--text-mono-small)] text-ash-600 mb-2">Season</label>
              <select
                value={formData.season}
                onChange={(e) => setFormData({ ...formData, season: e.target.value as typeof formData.season })}
                className="w-full px-3 py-2 bg-surface border border-ash-200 rounded-md font-sans focus-luxury"
              >
                <option value="spring">Spring</option>
                <option value="summer">Summer</option>
                <option value="autumn">Autumn</option>
                <option value="winter">Winter</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-mono text-[var(--text-mono-small)] text-ash-600 mb-2">Occasion</label>
              <select
                value={formData.occasion}
                onChange={(e) => setFormData({ ...formData, occasion: e.target.value as typeof formData.occasion })}
                className="w-full px-3 py-2 bg-surface border border-ash-200 rounded-md font-sans focus-luxury"
              >
                <option value="daytime">Daytime</option>
                <option value="evening">Evening</option>
                <option value="casual">Casual</option>
                <option value="formal">Formal</option>
                <option value="intimate">Intimate</option>
                <option value="office">Office</option>
              </select>
            </div>
            <div>
              <label className="block font-mono text-[var(--text-mono-small)] text-ash-600 mb-2">Date Worn</label>
              <input
                type="date"
                value={formData.wornDate}
                onChange={(e) => setFormData({ ...formData, wornDate: e.target.value })}
                className="w-full px-3 py-2 bg-surface border border-ash-200 rounded-md font-mono text-[var(--text-mono)] focus-luxury"
                max={new Date().toISOString().split("T")[0]}
              />
            </div>
          </div>

          <div>
            <label className="block font-mono text-[var(--text-mono-small)] text-ash-600 mb-2">Your Notes</label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              rows={4}
              className="w-full px-3 py-2 bg-surface border border-ash-200 rounded-md font-sans focus-luxury resize-y"
              placeholder="Describe your experience... (markdown supported)"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-ash-200">
            <MagneticButton variant="ghost" onClick={() => setEditing(false)}>Cancel</MagneticButton>
            <MagneticButton variant="primary" type="submit" disabled={formData.rating === 0}>
              Save Review
            </MagneticButton>
          </div>
        </form>
      )}
    </div>
  );
}
