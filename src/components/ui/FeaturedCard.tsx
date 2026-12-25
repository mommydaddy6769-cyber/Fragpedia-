import { Link, useNavigate } from "@/router";
import { Heart, Star, ShoppingBag, Plus } from "lucide-react";
import { clsx } from "clsx";
import { MagneticButton } from "./MagneticButton";
import { Chip } from "./Chip";
import { CardSurface } from "./PaperSurface";
import { ImageFallback } from "./ImageFallback";
import { useLocalStorage } from "@hooks/useLocalStorage";
import type { FragranceEntry } from "@typeDefs/fragrance";
import { formatPrice } from "@utils/format";
import { getStatusLabel, getStatusChipVariant } from "@utils/fragranceHelpers";

interface FeaturedCardProps {
  fragrance: FragranceEntry;
  variant?: "default" | "large" | "compact" | "collection";
  status?: "owned" | "tested" | "sampled" | "wishlist";
  onStatusChange?: (_status: "owned" | "tested" | "sampled" | "wishlist") => void;
  onRemove?: () => void;
  showActions?: boolean;
  className?: string;
  style?: React.CSSProperties | undefined;
}

export function FeaturedCard({
  fragrance,
  variant = "default",
  status,
  onStatusChange,
  onRemove,
  showActions = true,
  className = "",
  style,
}: FeaturedCardProps) {
  const navigate = useNavigate();
  const [, setCompareIds] = useLocalStorage<string[]>("fragpedia-compare", []);

  const accentColor = `hsl(${fragrance.id.split("-").reduce((a, c) => a + c.length, 0) % 360}, 40%, 43%)`;

  const isLarge = variant === "large";
  const isCompact = variant === "compact";
  const isCollection = variant === "collection";

  const handleCompareClick = () => {
    setCompareIds((prev) => {
      if (prev.includes(fragrance.id)) return prev;
      if (prev.length >= 3) return [...prev.slice(1), fragrance.id];
      return [...prev, fragrance.id];
    });
  };

  if (isCompact) {
    return (
      <Link
        to={`/fragrance/${fragrance.slug}`}
        className="group flex items-center gap-4 p-3 bg-surface rounded-lg border border-ash-200 hover:border-ash-300 transition-colors focus-luxury"
      >
        <div
          className="w-16 h-20 flex-shrink-0 rounded-md overflow-hidden bg-ash-100 relative"
          style={{ backgroundImage: `linear-gradient(135deg, ${accentColor}22, transparent)` }}
        >
          {fragrance.images.bottle && (
            <ImageFallback
              src={fragrance.images.bottle}
              alt={fragrance.name}
              className="w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity"
            />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-display text-sm text-ink truncate">{fragrance.name}</p>
          <p className="font-mono text-[var(--text-mono-small)] text-ash-500 truncate">{fragrance.brand}</p>
          <div className="flex items-center gap-2 mt-1">
            <Chip
              label={fragrance.concentration}
              variant="default"
              size="sm"
              className="text-[var(--text-mono-small)] whitespace-nowrap"
            />
            {status && (
              <Chip
                label={getStatusLabel(status)}
                variant={getStatusChipVariant(status)}
                size="sm"
                className="text-[var(--text-mono-small)] whitespace-nowrap"
              />
            )}
          </div>
        </div>
        <div className="text-right">
          <p className="font-display text-sm text-ink whitespace-nowrap">{formatPrice(fragrance.pricing.priceRange.min)}</p>
          <p className="font-mono text-[var(--text-mono-small)] text-ash-500">/100ml</p>
        </div>
      </Link>
    );
  }

  return (
    <CardSurface
      hover
      className={clsx(
        "flex flex-col overflow-hidden",
        isLarge && "lg:col-span-2 lg:row-span-2",
        className
      )}
      style={style}
    >
      <Link to={`/fragrance/${fragrance.slug}`} className="relative block focus-luxury">
        <div
          className="aspect-[3/4] bg-ash-50 relative overflow-hidden"
          style={{ backgroundImage: `linear-gradient(135deg, ${accentColor}15, transparent)` }}
        >
          {fragrance.images.bottle && (
            <ImageFallback
              src={fragrance.images.bottle}
              alt={fragrance.name}
              className="w-full h-full object-contain p-6 transition-transform duration-slow group-hover:scale-105"
            />
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-base" />

          {showActions && (
            <div className="absolute bottom-4 left-4 right-4 flex gap-2 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-base">
              <MagneticButton
                variant="primary"
                onClick={() => navigate(`/fragrance/${fragrance.slug}`)}
                className="flex-1 text-sm"
                aria-label={`View ${fragrance.name} details`}
              >
                Discover
              </MagneticButton>
              <button
                className="p-2 bg-surface/90 backdrop-blur rounded-md text-ash-600 hover:text-ink transition-colors focus-luxury"
                aria-label={`Add ${fragrance.name} to collection`}
                onClick={() => {}}
              >
                <Heart className="w-5 h-5" />
              </button>
            </div>
          )}

          {isLarge && (
            <div className="absolute top-4 left-4 flex flex-col gap-1">
              <Chip label="Featured" variant="accent" size="sm" className="whitespace-nowrap" />
              {fragrance.communityRating && (
                <Chip
                  label={`${fragrance.communityRating.toFixed(1)}`}
                  variant="default"
                  size="sm"
                  icon={<Star className="w-3 h-3 fill-current" />}
                  className="whitespace-nowrap"
                />
              )}
            </div>
          )}
        </div>
      </Link>

      <div className="p-4 space-y-3 flex-1 flex flex-col">
        <div>
          <p className="font-mono text-[var(--text-mono)] text-gold-600 uppercase tracking-wider whitespace-nowrap">
            {fragrance.brand.toUpperCase()}
          </p>
          <Link to={`/fragrance/${fragrance.slug}`} className="group focus-luxury">
            <h3 className="font-display text-lg text-ink group-hover:text-gold-600 transition-colors line-clamp-1 mt-1 whitespace-nowrap">
              {fragrance.name}
            </h3>
          </Link>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Chip
            label={fragrance.concentration}
            variant="default"
            size="sm"
            className="text-[var(--text-mono-small)] whitespace-nowrap"
          />
          {fragrance.longevity.projection && (
            <Chip
              label={fragrance.longevity.projection}
              variant="info"
              size="sm"
              className="text-[var(--text-mono-small)] whitespace-nowrap"
            />
          )}
          {status && !isCollection && (
            <Chip
              label={getStatusLabel(status)}
              variant={getStatusChipVariant(status)}
              size="sm"
              className="text-[var(--text-mono-small)] whitespace-nowrap"
            />
          )}
        </div>

        {isLarge && fragrance.notes.top.length > 0 && (
          <div className="pt-2 border-t border-ash-200">
            <p className="font-mono text-[var(--text-mono-small)] text-ash-500 mb-2">Top Notes</p>
            <div className="flex flex-wrap gap-1.5">
              {fragrance.notes.top.slice(0, 4).map((note) => (
                <Chip
                  key={note}
                  label={note}
                  variant="default"
                  size="sm"
                  className="text-[var(--text-mono-small)] whitespace-nowrap"
                />
              ))}
              {fragrance.notes.top.length > 4 && (
                <Chip
                  label={`+${fragrance.notes.top.length - 4} more`}
                  variant="default"
                  size="sm"
                  className="text-[var(--text-mono-small)] text-ash-400 whitespace-nowrap"
                />
              )}
            </div>
          </div>
        )}

        <div className="flex items-center justify-between pt-2 border-t border-ash-200 mt-auto">
          <div>
            <p className="font-display text-xl text-ink whitespace-nowrap">
              {formatPrice(fragrance.pricing.priceRange.min)}
            </p>
            <p className="font-mono text-[var(--text-mono-small)] text-ash-500">
              {fragrance.pricing.priceRange.max !== fragrance.pricing.priceRange.min
                ? `– ${formatPrice(fragrance.pricing.priceRange.max)}`
                : "/100ml"}
            </p>
          </div>

          {showActions && !isCollection && (
            <div className="flex items-center gap-2">
              <MagneticButton
                variant="secondary"
                onClick={handleCompareClick}
                className="text-sm whitespace-nowrap"
                aria-label={`Compare ${fragrance.name}`}
              >
                <Plus className="w-4 h-4 mr-1" />
                Compare
              </MagneticButton>
              <MagneticButton
                variant="primary"
                onClick={() => navigate(`/fragrance/${fragrance.slug}`)}
                className="text-sm whitespace-nowrap"
                aria-label={`View ${fragrance.name} details`}
              >
                View
              </MagneticButton>
            </div>
          )}

          {isCollection && onStatusChange && status && (
            <select
              value={status}
              onChange={(e) => onStatusChange(e.target.value as "owned" | "tested" | "sampled" | "wishlist")}
              className="font-mono text-[var(--text-mono)] text-ink bg-surface border border-ash-200 rounded-md px-2 py-1 focus-luxury whitespace-nowrap"
              aria-label="Change status"
            >
              <option value="owned">Owned</option>
              <option value="tested">Tested</option>
              <option value="sampled">Sampled</option>
              <option value="wishlist">Wishlist</option>
            </select>
          )}

          {isCollection && onRemove && (
            <button
              onClick={onRemove}
              className="p-2 text-ash-400 hover:text-error transition-colors focus-luxury rounded-md"
              aria-label="Remove from collection"
            >
              <ShoppingBag className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    </CardSurface>
  );
}
