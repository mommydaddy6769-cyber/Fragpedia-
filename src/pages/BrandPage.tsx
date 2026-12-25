import { useMemo } from "react";
import { Sparkles, ChevronRight, Star, Heart } from "lucide-react";
import { Link, useParams, useNavigate } from "@/router";
import { brands, getBrandBySlug } from "@data/brands";
import { initialFragrances, getFragrancesByBrand } from "@data/initialFragrances";
import { FeaturedCard } from "@components/ui/FeaturedCard";
import { MagneticButton } from "@components/ui/MagneticButton";
import { ImageFallback } from "@components/ui/ImageFallback";
import { PaperSurface } from "@components/ui/PaperSurface";
import { Chip } from "@components/ui/Chip";
import { accentVariants } from "@design/tokens";

export function BrandPage() {
  const params = useParams();
  const { slug } = params as { slug: string };
  const navigate = useNavigate();

  const brand = useMemo(() => getBrandBySlug(slug || ""), [slug]);
  const brandFragrances = useMemo(() => getFragrancesByBrand(brand?.slug || ""), [brand?.slug]);
  const variants = useMemo(() => brand ? accentVariants(brand.slug) : { base: "#D4A574" }, [brand]);

  if (!brand) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 text-center">
        <h1 className="editorial-serif text-4xl text-ink">Brand Not Found</h1>
        <p className="mt-4 text-ash-600">The brand you're looking for doesn't exist.</p>
        <MagneticButton variant="primary" onClick={() => navigate("/search")} className="mt-6">
          Browse Brands
        </MagneticButton>
      </div>
    );
  }

  const sortedFragrances = [...brandFragrances].sort((a, b) => (b.year || 0) - (a.year || 0));
  const relatedBrands = brands.filter((b) => b.slug !== brand.slug).slice(0, 4);

  const dnaEntries = Object.entries(brand.dna).sort((a, b) => b[1] - a[1]);

  return (
    <div className="min-h-screen bg-paper">
      {/* Brand Hero */}
      <section className="relative min-h-[50vh] lg:min-h-[60vh] flex items-end" style={{ "--accent-color": variants.base } as React.CSSProperties}>
        <div className="absolute inset-0 bg-gradient-to-t from-paper/90 via-transparent to-transparent" aria-hidden="true" />
        <div className="absolute inset-0 opacity-5" aria-hidden="true">
          <svg viewBox="0 0 400 400" preserveAspectRatio="none" className="w-full h-full">
            <filter id="noise"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="4" stitchTiles="stitch" /></filter>
            <rect width="100%" height="100%" filter="url(#noise)" />
          </svg>
        </div>
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-16 lg:pb-24">
          <div className="max-w-3xl animate-atelier-reveal">
            <div className="flex items-center gap-4 mb-6 flex-wrap">
              <div className="w-20 h-20 rounded-2xl bg-gold-100 flex items-center justify-center" aria-hidden="true">
                <Sparkles className="w-10 h-10" style={{ color: "var(--color-gold-600)" }} />
              </div>
              <div>
                <p className="font-mono text-[var(--text-mono-small)] text-gold-600 tracking-tight capitalize">{brand.country}</p>
                <p className="font-mono text-[var(--text-mono-small)] text-ash-500">Established {brand.founded}</p>
              </div>
            </div>
            <h1 className="editorial-serif text-4xl sm:text-5xl lg:text-6xl text-ink mb-4 leading-tight tracking-tight">{brand.name}</h1>
            <p className="text-ash-600 text-lg leading-relaxed max-w-2xl mb-6">{brand.description}</p>
            <div className="flex flex-wrap items-center gap-4">
              {brand.website && (
                <a href={brand.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-ash-600 hover:text-gold-600 transition-colors font-mono text-[var(--text-mono-small)]">
                  <Sparkles className="w-4 h-4" />
                  Website
                </a>
              )}
              {brand.instagram && (
                <a href={brand.instagram} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-ash-600 hover:text-gold-600 transition-colors font-mono text-[var(--text-mono-small)]">
                  <Heart className="w-4 h-4" />
                  Instagram
                </a>
              )}
              <MagneticButton variant="ghost" size="sm" onClick={() => navigate("/search?brand=" + brand.slug)}>
                View All Fragrances
                <ChevronRight className="w-4 h-4 ml-1" />
              </MagneticButton>
            </div>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-20">
        {/* DNA Profile */}
        <section className="space-y-8 animate-atelier-reveal" style={{ "--accent-color": variants.base } as React.CSSProperties}>
          <PaperSurface className="p-6 sm:p-8">
            <header className="flex items-center justify-between mb-6">
              <div>
                <h2 className="editorial-serif text-2xl sm:text-3xl text-ink">Brand DNA Profile</h2>
                <p className="mt-2 text-ash-600">Olfactory fingerprint across 8 dimensions</p>
              </div>
            </header>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
              {dnaEntries.map(([axis, value]) => (
                <div key={axis} className="text-center">
                  <div className="relative h-24 w-24 mx-auto mb-2">
                    <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                      <circle cx="50" cy="50" r="42" fill="none" stroke="var(--color-ash-200)" strokeWidth="6" />
                      <circle
                        cx="50"
                        cy="50"
                        r="42"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="6"
                        strokeLinecap="round"
                        strokeDasharray={`${(value / 100) * 264} 264`}
                        style={{ color: variants.base } as React.CSSProperties}
                        className="transition-all duration-1000 ease-out"
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="font-mono text-xl" style={{ color: variants.base }}>{value}%</span>
                    </div>
                  </div>
                  <p className="font-mono text-[var(--text-mono-small)] text-ash-600">{axis}</p>
                </div>
              ))}
            </div>
          </PaperSurface>

          {/* Notable Fragrances */}
          <PaperSurface className="p-6 sm:p-8">
            <header className="flex items-center justify-between mb-6">
              <div>
                <h2 className="editorial-serif text-2xl sm:text-3xl text-ink">Notable Fragrances</h2>
                <p className="mt-2 text-ash-600">{brand.notableFragrances.length} signature scents</p>
              </div>
            </header>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {brand.notableFragrances.slice(0, 6).map((name, index) => {
                const fragrance = initialFragrances.find((f) => f.name === name) || brandFragrances[index];
                return fragrance ? (
                  <FeaturedCard
                    key={fragrance.id}
                    fragrance={fragrance}
                    variant="default"
                    className="animate-atelier-reveal"
                    style={{ animationDelay: `${index * 100}ms` }}
                  />
                ) : (
                  <PaperSurface key={name} className="p-4 text-center animate-atelier-reveal" style={{ animationDelay: `${index * 100}ms` }}>
                    <p className="font-display text-ink">{name}</p>
                    <p className="font-mono text-[var(--text-mono-small)] text-ash-500">Details coming soon</p>
                  </PaperSurface>
                );
              })}
            </div>
            {brand.notableFragrances.length > 6 && (
              <div className="mt-6 text-center">
                <MagneticButton variant="ghost" onClick={() => navigate("/search?brand=" + brand.slug)}>
                  View All {brand.notableFragrances.length} Fragrances
                  <ChevronRight className="w-4 h-4 ml-1" />
                </MagneticButton>
              </div>
            )}
          </PaperSurface>

          {/* Full Catalog by Year */}
          {sortedFragrances.length > 0 && (
            <PaperSurface className="p-6 sm:p-8">
              <header className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="editorial-serif text-2xl sm:text-3xl text-ink">Full Catalog</h2>
                  <p className="mt-2 text-ash-600">{sortedFragrances.length} fragrances chronologically</p>
                </div>
              </header>
              <div className="space-y-4">
                {sortedFragrances.map((fragrance, index) => {
                  const v = accentVariants(fragrance.id);
                  return (
                    <Link
                      key={fragrance.id}
                      to={`/fragrance/${fragrance.slug}`}
                      className="flex items-center gap-4 p-4 bg-ash-50/50 rounded-xl hover:bg-ash-100 transition-colors group animate-atelier-reveal"
                      style={{ animationDelay: `${Math.min(index, 20) * 30}ms`, "--accent-color": v.base } as React.CSSProperties}
                    >
                      <div className="w-10 h-10 rounded-lg bg-gold-100 flex items-center justify-center flex-shrink-0 font-mono text-[var(--text-mono)] font-bold" style={{ color: v.base }}>{fragrance.year || "—"}</div>
                      <ImageFallback src={fragrance.images.bottle} alt="" className="w-16 h-16 rounded-lg inline-block" placeholderClassName="w-16 h-16 rounded-lg flex flex-col items-center justify-center" />
                      <div className="flex-1 min-w-0">
                        <p className="font-display text-ink group-hover:text-gold-600 transition-colors truncate">{fragrance.name}</p>
                        <p className="font-mono text-[var(--text-mono-small)] text-ash-500">{fragrance.concentration} • {fragrance.gender}</p>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {fragrance.accords.slice(0, 3).map((accord: { name: string; value: number }) => (
                            <Chip key={accord.name} variant="default" size="sm" className="font-mono text-[var(--text-mono-small)]" label={accord.name} />
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-ash-500 group-hover:text-ink transition-colors">
                        <Star className="w-4 h-4" fill="currentColor" style={{ color: "var(--color-gold-500)" }} />
                        <span className="font-mono">{fragrance.communityRating?.toFixed(1) || "—"}</span>
                      </div>
                      <ChevronRight className="w-5 h-5 text-ash-400 group-hover:text-ink transition-colors" />
                    </Link>
                  );
                })}
              </div>
            </PaperSurface>
          )}

          {/* Related Brands */}
          <PaperSurface className="p-6 sm:p-8">
            <header className="mb-6">
              <h2 className="editorial-serif text-2xl sm:text-3xl text-ink">Related Brands</h2>
              <p className="mt-2 text-ash-600">Similar houses you might enjoy</p>
            </header>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedBrands.map((relatedBrand, index) => (
                <Link
                  key={relatedBrand.slug}
                  to={`/brand/${relatedBrand.slug}`}
                  className="p-4 bg-ash-50/50 rounded-xl hover:bg-ash-100 transition-colors group animate-atelier-reveal"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="w-12 h-12 rounded-xl bg-gold-100 flex items-center justify-center mb-4 group-hover:bg-gold-200 transition-colors" aria-hidden="true">
                    <Sparkles className="w-6 h-6" style={{ color: "var(--color-gold-600)" }} />
                  </div>
                  <h3 className="font-display text-lg text-ink mb-1 group-hover:text-gold-600 transition-colors">{relatedBrand.name}</h3>
                  <p className="font-mono text-[var(--text-mono-small)] text-ash-500 mb-2">{relatedBrand.country} • Est. {relatedBrand.founded}</p>
                  <p className="text-ash-600 text-sm line-clamp-2 mb-3">{relatedBrand.description}</p>
                  <div className="flex flex-wrap gap-1">
                    {Object.entries(relatedBrand.dna)
                      .sort((a, b) => b[1] - a[1])
                      .slice(0, 3)
                      .map(([key, value]) => (
                        <span key={key} className="px-2 py-1 bg-ash-100 text-ash-600 font-mono text-[var(--text-mono-small)] rounded-full">{key} {value}%</span>
                      ))}
                  </div>
                </Link>
              ))}
            </div>
          </PaperSurface>
        </section>
      </main>
    </div>
  );
}