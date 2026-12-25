import { useMemo, useState } from "react";
import { Sparkles, ChevronRight } from "lucide-react";
import { Link, useNavigate } from "@/router";
import { brands } from "@data/brands";
import { getFragrancesByBrand } from "@data/initialFragrances";
import { FeaturedCard } from "@components/ui/FeaturedCard";
import { MagneticButton } from "@components/ui/MagneticButton";
import { PaperSurface } from "@components/ui/PaperSurface";
import { Chip } from "@components/ui/Chip";
import { SearchInput } from "@components/ui/SearchInput";
import { accentVariants } from "@design/tokens";

export function BrandsPage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");

  const filteredBrands = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return brands.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.country.toLowerCase().includes(q) ||
        b.description.toLowerCase().includes(q) ||
        b.notableFragrances.some((n) => n.toLowerCase().includes(q))
    );
  }, [searchQuery]);

  return (
    <div className="min-h-screen bg-paper">
      {/* Header */}
      <header className="sticky top-16 z-30 bg-paper/95 backdrop-blur supports-[backdrop-filter]:bg-paper/80 border-b border-ash-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="font-display text-3xl sm:text-4xl text-ink">All Brands</h1>
              <p className="mt-1 text-ash-600 font-mono text-[var(--text-mono-small)]">
                {brands.length} houses • designer, niche, and artisan perfumery
              </p>
            </div>
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search brands by name, country, or scent..."
              className="w-full sm:w-96"
            />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {filteredBrands.length === 0 ? (
          <PaperSurface className="p-12 sm:p-16 text-center animate-atelier-reveal">
            <div className="mx-auto max-w-md">
              <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-ash-100 flex items-center justify-center">
                <Sparkles className="w-10 h-10 text-ash-400" />
              </div>
              <h2 className="font-display text-2xl sm:text-3xl text-ink mb-3">No Brands Found</h2>
              <p className="text-ash-600 mb-6">Try adjusting your search.</p>
              <MagneticButton variant="ghost" onClick={() => setSearchQuery("")}>
                Clear Search
              </MagneticButton>
            </div>
          </PaperSurface>
        ) : (
          <>
            <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <p className="font-mono text-[var(--text-mono-small)] text-ash-500">
                {filteredBrands.length} house{filteredBrands.length !== 1 ? "s" : ""}
              </p>
              <div className="flex items-center gap-2 border border-ash-200 rounded-lg overflow-hidden">
                <button
                  className="px-3 py-2 bg-ink text-paper font-mono text-[var(--text-mono-small)]"
                  aria-label="Grid view"
                  aria-pressed="true"
                >
                  <Sparkles className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredBrands.map((brand) => {
                const variants = accentVariants(brand.slug);
                const brandFragrances = getFragrancesByBrand(brand.slug);
                return (
                  <PaperSurface
                    key={brand.slug}
                    className="p-6 sm:p-8 hover:shadow-xl transition-shadow duration-700 border border-ash-200 group hover:border-gold-300 animate-atelier-reveal"
                    style={{ animationDelay: `${Math.min(brands.indexOf(brand), 30) * 40}ms` }}
                  >
                    <div className="flex items-start gap-5 mb-6">
                      <div
                        className="w-16 h-16 rounded-2xl bg-gold-50 flex items-center justify-center flex-shrink-0 group-hover:bg-gold-100 transition-colors"
                        aria-hidden="true"
                        style={{ color: variants.base }}
                      >
                        <Sparkles className="w-8 h-8" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap gap-2 mb-3">
                          <Chip
                            label={brand.country}
                            variant="default"
                            size="sm"
                            className="text-[var(--text-mono-small)] whitespace-nowrap"
                          />
                          <Chip
                            label={`Est. ${brand.founded}`}
                            variant="info"
                            size="sm"
                            className="text-[var(--text-mono-small)] whitespace-nowrap"
                          />
                          <Chip
                            label={`${brand.fragranceCount} fragrances`}
                            variant="default"
                            size="sm"
                            className="text-[var(--text-mono-small)] whitespace-nowrap"
                          />
                        </div>
                        <Link to={`/brand/${brand.slug}`} className="group focus-luxury">
                          <h3 className="font-display text-xl sm:text-2xl text-ink group-hover:text-gold-600 transition-colors truncate mb-1">
                            {brand.name}
                          </h3>
                        </Link>
                        <p className="text-ash-600 text-sm leading-relaxed line-clamp-3 mb-4">
                          {brand.description}
                        </p>
                        <div className="flex flex-wrap gap-1.5 mb-4">
                          {Object.entries(brand.dna)
                            .sort((a, b) => b[1] - a[1])
                            .slice(0, 4)
                            .map(([key, value]) => (
                              <span
                                key={key}
                                className="px-2.5 py-0.5 bg-ash-100 text-ash-600 font-mono text-[var(--text-mono-small)] rounded-full border border-ash-200 whitespace-nowrap"
                              >
                                {key} {value}%
                              </span>
                            ))}
                        </div>
                      </div>
                    </div>

                    {/* Notable fragrances */}
                    <div className="border-t border-ash-200 pt-4">
                      <h4 className="font-mono text-[var(--text-mono-small)] text-ash-500 uppercase tracking-wider mb-3">
                        Notable Fragrances
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {brand.notableFragrances
                          .map((name) => brandFragrances.find((f) => f.name === name))
                          .filter(Boolean)
                          .slice(0, 4)
                          .map((f) => (
                            <FeaturedCard
                              key={f!.id}
                              fragrance={f!}
                              variant="compact"
                              className="animate-atelier-reveal"
                              style={{ animationDelay: `${brand.notableFragrances.indexOf(f!.name) * 50}ms` }}
                            />
                          ))}
                      </div>
                      {brandFragrances.length > 4 && (
                        <MagneticButton
                          variant="ghost"
                          size="sm"
                          onClick={() => navigate(`/brand/${brand.slug}`)}
                          className="w-full mt-3 text-sm whitespace-nowrap"
                        >
                          View All ({brandFragrances.length}) <ChevronRight className="w-4 h-4 ml-1" aria-hidden="true" />
                        </MagneticButton>
                      )}
                    </div>
                  </PaperSurface>
                );
              })}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
