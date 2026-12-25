import { useState, useEffect, useCallback, useMemo } from "react";
import { Heart, Scale, Layers, ThermometerSun, Truck, Star, MessageSquare, Check, Plus, ChevronRight } from "lucide-react";
import { clsx } from "clsx";
import { useParams, useNavigate } from "@/router";
import { initialFragrances, getFragranceBySlug } from "@data/initialFragrances";
import { CSSBottle } from "@components/hero";
import { ScentCloud } from "@components/fragrance/ScentCloud";
import { NotePyramid } from "@components/fragrance/NotePyramid";
import { DNARadar } from "@components/fragrance/DNARadar";
import { AccordBars } from "@components/fragrance/AccordBars";
import { TrustLayer } from "@components/fragrance/TrustLayer";
import { WeatherSeasons } from "@components/fragrance/WeatherSeasons";
import { PricingTable } from "@components/fragrance/PricingTable";
import { PersonalReview } from "@components/fragrance/PersonalReview";
import { MagneticButton } from "@components/ui/MagneticButton";
import { Chip } from "@components/ui/Chip";
import { Modal } from "@components/ui/Modal";
import { PaperSurface } from "@components/ui/PaperSurface";
import { formatNumber } from "@utils/format";
import { accentVariants } from "@design/tokens";
import { useLocalStorage } from "@hooks/useLocalStorage";
import { useHaptics } from "@hooks/useHaptics";
import type { CollectionEntry, CollectionStatus } from "@typeDefs/fragrance";

const sectionIds = [
  "overview",
  "scent-cloud",
  "note-pyramid",
  "dna-radar",
  "accord-bars",
  "trust-layer",
  "weather-seasons",
  "pricing",
  "reviews",
] as const;

type SectionId = typeof sectionIds[number];

const sectionLabels: Record<SectionId, { label: string; icon: React.ReactNode }> = {
  overview: { label: "Overview", icon: <Layers className="w-4 h-4" /> },
  "scent-cloud": { label: "Scent Cloud", icon: <ThermometerSun className="w-4 h-4" /> },
  "note-pyramid": { label: "Note Pyramid", icon: <Scale className="w-4 h-4" /> },
  "dna-radar": { label: "DNA Radar", icon: <ThermometerSun className="w-4 h-4" /> },
  "accord-bars": { label: "Accord Bars", icon: <Scale className="w-4 h-4" /> },
  "trust-layer": { label: "Trust Layer", icon: <Check className="w-4 h-4" /> },
  "weather-seasons": { label: "Weather & Seasons", icon: <ThermometerSun className="w-4 h-4" /> },
  pricing: { label: "Pricing", icon: <Truck className="w-4 h-4" /> },
  reviews: { label: "Reviews", icon: <MessageSquare className="w-4 h-4" /> },
};

const concentrationLabels: Record<string, string> = {
  "Parfum": "Parfum (20-30%)",
  "EDP": "Eau de Parfum (15-20%)",
  "EDT": "Eau de Toilette (5-15%)",
  "EDC": "Eau de Cologne (2-5%)",
  "Extrait": "Extrait de Parfum (20-40%)",
};

const genderLabels: Record<string, string> = {
  "Men": "Men",
  "Women": "Women",
  "Unisex": "Unisex",
};

export function FragranceDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { trigger: triggerHaptic } = useHaptics();

  const fragrance = useMemo(() => getFragranceBySlug(slug || ""), [slug]);
  const variants = useMemo(() => fragrance ? accentVariants(fragrance.id) : { base: "#D4A574", pale: "#F5E6D3", dark: "#8B6914", glow: "rgba(212, 165, 116, 0.4)" }, [fragrance]);

  const [activeSection, setActiveSection] = useState<SectionId>("overview");
  const [showCollectionModal, setShowCollectionModal] = useState(false);
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [isInCollection, setIsInCollection] = useState(false);
  const [collectionEntry, setCollectionEntry] = useState<CollectionEntry | null>(null);
  const [compareFragrances, setCompareFragrances] = useState<string[]>([]);
  const [userReview, setUserReview] = useState<{ rating: number; notes: string } | null>(null);

  // Persist collection to localStorage
  const [storedCollection, setStoredCollection] = useLocalStorage<CollectionEntry[]>("fragpedia-collection", []);
  const [storedReviews, setStoredReviews] = useLocalStorage<Record<string, { rating: number; notes: string }>>("fragpedia-reviews", {});

  useEffect(() => {
    if (fragrance) {
      const entry = storedCollection.find((e) => e.fragranceId === fragrance.id);
      setIsInCollection(!!entry);
      setCollectionEntry(entry || null);

      const review = storedReviews[fragrance.id];
      if (review) setUserReview(review);
    }
  }, [fragrance, storedCollection, storedReviews]);

  const handleAddToCollection = useCallback((status: CollectionStatus, data?: Partial<CollectionEntry>) => {
    if (!fragrance) return;

    const purchaseDate = data?.purchaseDate ?? new Date().toISOString().split("T")[0] ?? "";

    const newEntry: CollectionEntry = {
      id: `col-${Date.now()}`,
      fragranceId: fragrance.id,
      fragrance,
      status,
      rating: data?.rating || 0,
      notes: data?.notes || "",
      purchaseDate,
      pricePaid: data?.pricePaid || 0,
      retailer: data?.retailer || "perfume_network",
      sizeMl: data?.sizeMl || 50,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setStoredCollection((prev) => [...prev.filter((e) => e.fragranceId !== fragrance.id), newEntry]);
    setIsInCollection(true);
    setCollectionEntry(newEntry);
    setShowCollectionModal(false);
    triggerHaptic("success");
  }, [fragrance, storedCollection, setStoredCollection, triggerHaptic]);

  const handleRemoveFromCollection = useCallback(() => {
    if (!fragrance) return;
    setStoredCollection((prev) => prev.filter((e) => e.fragranceId !== fragrance.id));
    setIsInCollection(false);
    setCollectionEntry(null);
    triggerHaptic("tap");
  }, [fragrance, storedCollection, setStoredCollection, triggerHaptic]);

  const handleAddToCompare = useCallback(() => {
    if (!fragrance) return;
    setCompareFragrances((prev) => {
      if (prev.includes(fragrance.id)) return prev;
      if (prev.length >= 3) return [...prev.slice(1), fragrance.id];
      return [...prev, fragrance.id];
    });
    setShowCompareModal(true);
    triggerHaptic("select");
  }, [fragrance, triggerHaptic]);

  const handleSaveReview = useCallback((rating: number, notes: string) => {
    if (!fragrance) return;
    const review = { rating, notes };
    setStoredReviews((prev) => ({ ...prev, [fragrance.id]: review }));
    setUserReview(review);
    triggerHaptic("success");
  }, [fragrance, storedReviews, setStoredReviews, triggerHaptic]);

  const scrollToSection = useCallback((section: SectionId) => {
    const element = document.getElementById(section);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
      setActiveSection(section);
      triggerHaptic("tap");
    }
  }, [triggerHaptic]);

  // Intersection observer for active section detection
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio > 0.3) {
            setActiveSection(entry.target.id as SectionId);
          }
        });
      },
      { rootMargin: "-20% 0px -60% 0px", threshold: [0.1, 0.3, 0.5] }
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  if (!fragrance) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 text-center">
        <h1 className="editorial-serif text-4xl text-ink">Fragrance Not Found</h1>
        <p className="mt-4 text-ash-600">The fragrance you're looking for doesn't exist.</p>
        <MagneticButton variant="primary" onClick={() => navigate("/search")} className="mt-6">
          Search Fragrances
        </MagneticButton>
      </div>
    );
  }

  const allNotes = {
    top: fragrance.notes.top,
    heart: fragrance.notes.heart,
    base: fragrance.notes.base,
  };

  const topNote = fragrance.notes.top[0] || "";

  return (
    <div className="min-h-screen bg-paper">
      {/* Sticky Section Navigation */}
      <nav
        id="section-nav"
        className="fixed top-16 left-0 right-0 z-40 bg-paper/95 backdrop-blur supports-[backdrop-filter]:bg-paper/80 border-b border-ash-200 hidden lg:flex"
        role="navigation"
        aria-label="Fragrance sections"
      >
        <div className="mx-auto max-w-7xl px-4">
          <div className="flex items-center gap-1 overflow-x-auto pb-1" role="tablist">
            {sectionIds.map((section) => (
              <button
                key={section}
                role="tab"
                aria-selected={activeSection === section}
                aria-controls={section}
                id={`tab-${section}`}
                onClick={() => scrollToSection(section)}
                className={clsx(
                  "flex items-center gap-2 px-3 py-2 rounded-lg font-mono text-[var(--text-mono-small)] whitespace-nowrap transition-all duration-200",
                  activeSection === section
                    ? "bg-ink text-paper shadow-sm"
                    : "text-ash-600 hover:text-ink hover:bg-ash-100"
                )}
                style={{ "--accent-color": variants.base } as React.CSSProperties}
              >
                {sectionLabels[section].icon}
                <span>{sectionLabels[section].label}</span>
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Mobile Section Nav */}
      <div className="lg:hidden fixed top-16 left-0 right-0 z-40 bg-paper/95 backdrop-blur supports-[backdrop-filter]:bg-paper/80 border-b border-ash-200">
        <div className="mx-auto max-w-7xl px-4 py-2">
          <select
            value={activeSection}
            onChange={(e) => scrollToSection(e.target.value as SectionId)}
            className="w-full px-3 py-2 bg-surface border border-ash-200 rounded-lg font-mono text-[var(--text-mono-small)] focus-luxury"
            aria-label="Jump to section"
          >
            {sectionIds.map((section) => (
              <option key={section} value={section}>
                {sectionLabels[section].label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <main id="main-content" className="pt-20 lg:pt-16">
        {/* Hero Section with 3D Bottle */}
        <section id="hero" className="relative min-h-[60vh] lg:min-h-[70vh] flex items-center">
          <div className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
            <CSSBottle fragranceId={fragrance.id} brand={fragrance.brand} name={fragrance.name} topNote={topNote} size="lg" />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-paper/90 via-transparent to-transparent pointer-events-none" aria-hidden="true" />
          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 lg:py-24 flex items-end">
            <div className="w-full max-w-3xl animate-atelier-reveal" style={{ "--accent-color": variants.base } as React.CSSProperties}>
              <div className="flex items-center gap-3 mb-4">
                <span className="px-3 py-1 bg-gold-100 text-gold-700 font-mono text-[var(--text-mono-small)] rounded-full">
                  {concentrationLabels[fragrance.concentration] || fragrance.concentration}
                </span>
                <span className="px-3 py-1 bg-ash-100 text-ash-700 font-mono text-[var(--text-mono-small)] rounded-full">
                  {genderLabels[fragrance.gender] || fragrance.gender}
                </span>
                {fragrance.year && (
                  <span className="px-3 py-1 bg-ash-100 text-ash-700 font-mono text-[var(--text-mono-small)] rounded-full">
                    {fragrance.year}
                  </span>
                )}
              </div>
              <p className="font-mono text-[var(--text-mono)] text-ash-500 mb-2 tracking-wider uppercase">{fragrance.brand}</p>
              <h1 className="editorial-serif text-4xl sm:text-5xl lg:text-6xl text-ink mb-4 leading-tight tracking-tight">
                {fragrance.name}
              </h1>
              {fragrance.perfumers.length > 0 && (
                <p className="text-ash-600 mb-6 max-w-xl">
                  By {fragrance.perfumers.join(", ")}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-1" style={{ color: variants.base }} aria-label={`Community rating ${fragrance.communityRating || "—"}/5`}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} className="w-5 h-5" fill={star <= (fragrance.communityRating || 0) ? "currentColor" : "none"} aria-hidden="true" />
                  ))}
                  <span className="font-display ml-2">{fragrance.communityRating?.toFixed(1) || "—"}</span>
                  <span className="font-mono text-[var(--text-mono-small)] text-ash-500 ml-1">({formatNumber(fragrance.reviewCount || 0)} reviews)</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Content Sections */}
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-20">
          {/* Overview Section */}
          <section id="overview" className="space-y-8 animate-atelier-reveal" style={{ "--accent-color": variants.base } as React.CSSProperties}>
            <PaperSurface className="p-6 sm:p-8">
              <header className="flex items-start justify-between gap-4 mb-6">
                <div>
                  <h2 className="editorial-serif text-2xl sm:text-3xl text-ink">Overview</h2>
                  <p className="mt-2 text-ash-600">Key details at a glance</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <MagneticButton variant="ghost" size="sm" onClick={() => handleAddToCompare()}>
                    <Plus className="w-4 h-4 mr-1" />
                    Compare
                  </MagneticButton>
                  <MagneticButton variant={isInCollection ? "secondary" : "primary"} size="sm" onClick={() => setShowCollectionModal(true)}>
                    {isInCollection ? (
                      <>
                        <Check className="w-4 h-4 mr-1" /> In Collection
                      </>
                    ) : (
                      <>
                        <Heart className="w-4 h-4 mr-1" /> Add to Collection
                      </>
                    )}
                  </MagneticButton>
                </div>
              </header>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="space-y-3">
                  <h3 className="font-mono text-[var(--text-mono-small)] text-ash-500 uppercase tracking-wider">Concentration</h3>
                  <p className="font-display text-lg text-ink">{concentrationLabels[fragrance.concentration] || fragrance.concentration}</p>
                </div>
                <div className="space-y-3">
                  <h3 className="font-mono text-[var(--text-mono-small)] text-ash-500 uppercase tracking-wider">Gender</h3>
                  <p className="font-display text-lg text-ink">{genderLabels[fragrance.gender] || fragrance.gender}</p>
                </div>
                <div className="space-y-3">
                  <h3 className="font-mono text-[var(--text-mono-small)] text-ash-500 uppercase tracking-wider">Launch Year</h3>
                  <p className="font-display text-lg text-ink">{fragrance.year || "—"}</p>
                </div>
                <div className="space-y-3">
                  <h3 className="font-mono text-[var(--text-mono-small)] text-ash-500 uppercase tracking-wider">Perfumers</h3>
                  <p className="font-sans text-sm text-ink">{fragrance.perfumers.join(", ") || "—"}</p>
                </div>
              </div>

              <div className="mt-8 pt-8 border-t border-ash-200">
                <h3 className="font-mono text-[var(--text-mono-small)] text-ash-500 uppercase tracking-wider mb-4">Performance</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  <div className="p-4 bg-ash-50 rounded-xl">
                    <p className="font-mono text-[var(--text-mono-small)] text-ash-500 mb-1">Longevity</p>
                    <p className="font-display text-2xl text-ink">{fragrance.longevity.hours}h</p>
                    <p className="font-mono text-[var(--text-mono-small)] text-ash-500">{fragrance.longevity.sillage}</p>
                  </div>
                  <div className="p-4 bg-ash-50 rounded-xl">
                    <p className="font-mono text-[var(--text-mono-small)] text-ash-500 mb-1">Projection</p>
                    <p className="font-display text-2xl text-ink">{fragrance.longevity.projection}</p>
                    <p className="font-mono text-[var(--text-mono-small)] text-ash-500">{fragrance.longevity.sillage}</p>
                  </div>
                  <div className="p-4 bg-ash-50 rounded-xl">
                    <p className="font-mono text-[var(--text-mono-small)] text-ash-500 mb-1">Value Score</p>
                    <p className="font-display text-2xl text-ink" style={{ color: variants.base }}>
                      {fragrance.pricing.bestValue ? "Best Value" : "Standard"}
                    </p>
                    <p className="font-mono text-[var(--text-mono-small)] text-ash-500">{fragrance.pricing.priceRange.min} - {fragrance.pricing.priceRange.max}</p>
                  </div>
                </div>
              </div>

              {fragrance.pricing.bestValue && (
                <div className="mt-6 p-4 bg-gold-50 border border-gold-200 rounded-xl flex items-start gap-3">
                  <svg className="w-5 h-5 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20" style={{ color: "var(--color-gold-600)" }}>
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  <div>
                    <p className="font-display text-sm text-gold-800">Best Value Pick</p>
                    <p className="font-sans text-sm text-gold-700 mt-1">This fragrance offers exceptional price-to-performance ratio across retailers.</p>
                  </div>
                </div>
              )}
            </PaperSurface>

            {/* DNA Profile Overview */}
            <PaperSurface className="p-6 sm:p-8">
              <h3 className="editorial-serif text-xl text-ink mb-6">Fragrance DNA Profile</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
                {Object.entries(fragrance.dna).map(([axis, value]: [string, number]) => (
                  <div key={axis} className="text-center">
                    <div className="relative h-24 w-24 mx-auto mb-2">
                      <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                        <circle
                          cx="50"
                          cy="50"
                          r="42"
                          fill="none"
                          stroke="var(--color-ash-200)"
                          strokeWidth="6"
                        />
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
                        <span className="font-display text-xl" style={{ color: variants.base }}>{value}%</span>
                      </div>
                    </div>
                    <p className="font-mono text-[var(--text-mono-small)] text-ash-600">{axis}</p>
                  </div>
                ))}
              </div>
            </PaperSurface>

            {/* Accords Overview */}
            <PaperSurface className="p-6 sm:p-8">
              <h3 className="editorial-serif text-xl text-ink mb-6">Main Accords</h3>
              <div className="flex flex-wrap gap-2">
                {fragrance.accords.slice(0, 8).map((accord: { name: string; value: number }) => (
                  <Chip
                    key={accord.name}
                    label={accord.name}
                    variant="accent"
                    size="md"
                    className="group"
                    style={{ "--accent-color": variants.base } as React.CSSProperties}
                  />
                ))}
              </div>
            </PaperSurface>
          </section>

          {/* Scent Cloud Section */}
          <section id="scent-cloud" className="pt-8 animate-atelier-reveal" style={{ "--accent-color": variants.base } as React.CSSProperties}>
            <PaperSurface className="p-6 sm:p-8">
              <header className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="editorial-serif text-2xl sm:text-3xl text-ink">Scent Cloud</h2>
                  <p className="mt-2 text-ash-600">Notes floating like molecules — click to highlight across all views</p>
                </div>
              </header>
              <ScentCloud
                notes={allNotes}
                fragranceId={fragrance.id}
                onNoteSelect={(_note, _layer) => {
                  triggerHaptic("select");
                }}
              />
            </PaperSurface>
          </section>

          {/* Note Pyramid Section */}
          <section id="note-pyramid" className="pt-8 animate-atelier-reveal" style={{ "--accent-color": variants.base } as React.CSSProperties}>
            <PaperSurface className="p-6 sm:p-8">
              <header className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="editorial-serif text-2xl sm:text-3xl text-ink">Note Pyramid</h2>
                  <p className="mt-2 text-ash-600">Classic perfumery structure — Top, Heart, Base</p>
                </div>
              </header>
              <NotePyramid
                notes={{
                  top: fragrance.notes.top,
                  heart: fragrance.notes.heart,
                  base: fragrance.notes.base,
                }}
                fragranceId={fragrance.id}
                onNoteSelect={(_note, _layer) => {
                  triggerHaptic("select");
                }}
              />
            </PaperSurface>
          </section>

          {/* DNA Radar Section */}
          <section id="dna-radar" className="pt-8 animate-atelier-reveal" style={{ "--accent-color": variants.base } as React.CSSProperties}>
            <PaperSurface className="p-6 sm:p-8">
              <header className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="editorial-serif text-2xl sm:text-3xl text-ink">DNA Radar</h2>
                  <p className="mt-2 text-ash-600">8-axis olfactory fingerprint</p>
                </div>
              </header>
              <DNARadar
                profile={fragrance.dna}
                fragranceId={fragrance.id}
              />
            </PaperSurface>
          </section>

          {/* Accord Bars Section */}
          <section id="accord-bars" className="pt-8 animate-atelier-reveal" style={{ "--accent-color": variants.base } as React.CSSProperties}>
            <PaperSurface className="p-6 sm:p-8">
              <header className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="editorial-serif text-2xl sm:text-3xl text-ink">Accord Strength & Longevity Timeline</h2>
                  <p className="mt-2 text-ash-600">Accord intensity with 12-hour projection ruler</p>
                </div>
              </header>
              <AccordBars
                accords={fragrance.accords}
                longevity={{ hours: fragrance.longevity.hours, projection: fragrance.longevity.projection }}
                fragranceId={fragrance.id}
              />
            </PaperSurface>
          </section>

          {/* Trust Layer Section */}
          <section id="trust-layer" className="pt-8 animate-atelier-reveal" style={{ "--accent-color": variants.base } as React.CSSProperties}>
            <PaperSurface className="p-6 sm:p-8">
              <header className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="editorial-serif text-2xl sm:text-3xl text-ink">Trust Layer</h2>
                  <p className="mt-2 text-ash-600">Verified sources, retailer pricing, and transparency</p>
                </div>
              </header>
              <TrustLayer
                fragrance={fragrance}
              />
            </PaperSurface>
          </section>

          {/* Weather & Seasons Section */}
          <section id="weather-seasons" className="pt-8 animate-atelier-reveal" style={{ "--accent-color": variants.base } as React.CSSProperties}>
            <PaperSurface className="p-6 sm:p-8">
              <header className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="editorial-serif text-2xl sm:text-3xl text-ink">Weather & Seasons</h2>
                  <p className="mt-2 text-ash-600">When to wear — suitability ratings and occasions</p>
                </div>
              </header>
              <WeatherSeasons
                fragrance={fragrance}
              />
            </PaperSurface>
          </section>

          {/* Pricing Section */}
          <section id="pricing" className="pt-8 animate-atelier-reveal" style={{ "--accent-color": variants.base } as React.CSSProperties}>
            <PaperSurface className="p-6 sm:p-8">
              <header className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="editorial-serif text-2xl sm:text-3xl text-ink">Retailer Pricing</h2>
                  <p className="mt-2 text-ash-600">Live quotes from 6 Indian retailers</p>
                </div>
              </header>
              <PricingTable
                fragrance={fragrance}
              />
            </PaperSurface>
          </section>

          {/* Reviews Section */}
          <section id="reviews" className="pt-8 animate-atelier-reveal" style={{ "--accent-color": variants.base } as React.CSSProperties}>
            <PaperSurface className="p-6 sm:p-8">
              <header className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="editorial-serif text-2xl sm:text-3xl text-ink">Reviews</h2>
                  <p className="mt-2 text-ash-600">Community consensus and your personal take</p>
                </div>
              </header>
              <PersonalReview
                fragrance={fragrance}
                {...(userReview && {
                  userReview: { ...userReview, id: `review-${fragrance.id}`, fragranceId: fragrance.id, longevity: fragrance.longevity.hours, projection: fragrance.longevity.projection, weather: "sunny", season: "spring", occasion: "casual", wornDate: new Date().toISOString().split("T")[0] ?? "", createdAt: new Date().toISOString() },
                })}
                editable={true}
                onSaveReview={(review) => handleSaveReview(review.rating, review.notes)}
              />
            </PaperSurface>
          </section>
        </div>
      </main>

      {/* Collection Modal */}
      <Modal
        isOpen={showCollectionModal}
        onClose={() => setShowCollectionModal(false)}
        size="lg"
        title="Add to Collection"
        description="Choose a status and add details"
      >
        <div className="space-y-6" style={{ "--accent-color": variants.base } as React.CSSProperties}>
          <div>
            <label className="block font-mono text-[var(--text-mono-small)] text-ash-600 mb-3">Status</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {(["owned", "tested", "sampled", "wishlist"] as CollectionStatus[]).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => handleAddToCollection(status)}
                  className={clsx(
                    "p-4 rounded-xl border-2 transition-all text-center focus-luxury",
                    collectionEntry?.status === status
                      ? "border-ink bg-ink/5"
                      : "border-ash-200 hover:border-gold-300 hover:bg-gold-50"
                  )}
                >
                  <div className="font-display text-lg capitalize mb-1">{status}</div>
                  <div className="font-mono text-[var(--text-mono-small)] text-ash-500">
                    {status === "owned" ? "Full bottle" : status === "tested" ? "Tried in store" : status === "sampled" ? "Have sample" : "Want to try"}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {collectionEntry && (
            <div className="pt-4 border-t border-ash-200">
              <p className="font-mono text-[var(--text-mono-small)] text-ash-600 mb-3">Currently in collection as: <span className="capitalize font-display">{collectionEntry.status}</span></p>
              <div className="flex gap-3">
                <MagneticButton variant="secondary" onClick={() => setShowCollectionModal(false)}>Cancel</MagneticButton>
                <MagneticButton variant="ghost" onClick={handleRemoveFromCollection} className="text-error">
                  Remove from Collection
                </MagneticButton>
              </div>
            </div>
          )}
        </div>
      </Modal>

      {/* Compare Modal */}
      <Modal
        isOpen={showCompareModal}
        onClose={() => setShowCompareModal(false)}
        size="md"
        title="Added to Compare"
        description={compareFragrances.length > 1 ? `You have ${compareFragrances.length} fragrances to compare` : "Add up to 2 more fragrances"}
      >
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {compareFragrances.map((id) => {
              const f = initialFragrances.find((fr) => fr.id === id);
              return f ? (
                <Chip
                  key={id}
                  label={f.name}
                  variant="accent"
                  removable
                  onRemove={() => setCompareFragrances((prev) => prev.filter((x) => x !== id))}
                  style={{ "--accent-color": accentVariants(id).base } as React.CSSProperties}
                />
              ) : null;
            })}
          </div>
          <div className="flex gap-3 pt-4 border-t border-ash-200">
            <MagneticButton variant="ghost" onClick={() => setShowCompareModal(false)}>Continue Browsing</MagneticButton>
            <MagneticButton variant="primary" onClick={() => navigate("/compare")}>
              Go to Compare
              <ChevronRight className="w-4 h-4 ml-1" />
            </MagneticButton>
          </div>
        </div>
      </Modal>
    </div>
  );
}