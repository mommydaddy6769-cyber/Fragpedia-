import { useState, useEffect, useCallback } from "react";
import { Sparkles, Search, ArrowRight, BookOpen, Droplets, Users, Award, ChevronRight, CheckCircle } from "lucide-react";
import { clsx } from "clsx";
import { ThreeHeroCarousel } from "@components/hero";
import { FeaturedCard } from "@components/ui/FeaturedCard";
import { MagneticButton } from "@components/ui/MagneticButton";
import { PaperSurface } from "@components/ui/PaperSurface";
import { campaigns } from "@data/campaigns";
import { initialFragrances } from "@data/initialFragrances";
import { noteProfiles, getNoteFamilies } from "@data/noteProfiles";
import { brands } from "@data/brands";
import { useNavigate } from "@/router";
import { useToast } from "@hooks/useToast";
import { ToastContainer } from "@components/ui/Toast";
import { Modal } from "@components/ui/Modal";
import { NoteVisual, noteSeed } from "@components/fragrance/NoteVisual";

const features = [
  {
    icon: Search,
    title: "Intelligent Search",
    description: "Natural language queries with fuzzy matching, aliases, and faceted filters. Find your scent in seconds.",
  },
  {
    icon: Droplets,
    title: "Scent Cloud Visualization",
    description: "Notes float like molecules — click to highlight across pyramid, radar, and accord views.",
  },
  {
    icon: BookOpen,
    title: "Note Encyclopedia",
    description: `${noteProfiles.length} curated note profiles with chemistry, origins, pairings, substitutes, and generative art.`,
  },
  {
    icon: Users,
    title: "Community Journal",
    description: "Log wears, rate longevity and projection, filter by season and occasion. Export your journey.",
  },
  {
    icon: Award,
    title: "Trust Layer",
    description: "Verified sources, retailer pricing from 6 Indian retailers, and community consensus ratings.",
  },
  {
    icon: Sparkles,
    title: "Collection Manager",
    description: "Track owned, tested, sampled, and wishlist. Bulk actions, CSV/JSON import-export.",
  },
];

const howItWorks = [
  { step: "01", title: "Discover", description: "Browse curated fragrances or search by note, brand, or mood. Our AI-enhanced search understands 'fresh citrus for summer office'." },
  { step: "02", title: "Explore", description: "Dive into interactive scent clouds, DNA radars, and accord timelines. Understand a fragrance before you buy." },
  { step: "03", title: "Decide", description: "Compare up to 3 side-by-side, check real retailer prices, read community reviews, and add to your collection." },
];

const featuredFragrances = initialFragrances.slice(0, 4);

const journalPreview = [
  {
    id: "j1",
    fragrance: initialFragrances[0],
    rating: 4.5,
    longevity: 10,
    projection: "Strong",
    season: "autumn",
    occasion: "evening",
    notes: "The coffee opening is incredible — dark, roasted, almost gourmand. Settles into a beautiful vanilla-amber drydown that lasts 10+ hours on my skin. Perfect for cool evenings.",
    wornDate: "2025-01-15",
    createdAt: "2025-01-15T20:30:00Z",
  },
  {
    id: "j2",
    fragrance: initialFragrances[1],
    rating: 4.8,
    longevity: 12,
    projection: "Enormous",
    season: "winter",
    occasion: "formal",
    notes: "Khamrah Qahwa is a beast. The cinnamon-cardamom opening projects like crazy. Gets sweeter and creamier over time. Compliment magnet at formal events.",
    wornDate: "2025-01-10",
    createdAt: "2025-01-10T19:00:00Z",
  },
  {
    id: "j3",
    fragrance: initialFragrances[2],
    rating: 4.2,
    longevity: 8,
    projection: "Moderate",
    season: "spring",
    occasion: "daytime",
    notes: "Liquid Brun is my daily driver for spring. Fresh, green, slightly sweet. The violet leaf and iris give it elegance without being loud. Office-safe but interesting.",
    wornDate: "2025-01-08",
    createdAt: "2025-01-08T08:00:00Z",
  },
];

const brandSpotlight = brands.slice(0, 4);

const noteTeaser = noteProfiles.slice(0, 7);

// SVG note icon based on hue color; clickable when onClick is provided
function NoteIcon({ hue, size = 32, onClick }: { hue: number; size?: number; onClick?: () => void }) {
  const mark = <Sparkles className="w-5 h-5 text-paper" aria-hidden="true" />;
  const circleStyle = {
    width: size,
    height: size,
    borderRadius: "50%",
    background: `hsl(${hue} 60% 35%)`,
    boxShadow: `0 4px 12px hsla(${hue} 60% 45% / 0.4)`,
  };
  if (!onClick) {
    return (
      <div className="flex items-center justify-center" style={circleStyle}>
        {mark}
      </div>
    );
  }
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center justify-center focus-luxury"
      style={circleStyle}
      aria-label="View generative visual"
    >
      {mark}
    </button>
  );
}

export function HomePage() {
  const navigate = useNavigate();
  const { toasts, addToast, removeToast } = useToast();
  const [currentCampaign, setCurrentCampaign] = useState(0);
  const [showGenerative, setShowGenerative] = useState(false);
  const [generativeSeed, setGenerativeSeed] = useState(1);
  const [newsletter, setNewsletter] = useState<{ email: string; status: "idle" | "submitting" | "success" | "error" }>({
    email: "",
    status: "idle",
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentCampaign((prev) => (prev + 1) % campaigns.length);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  const campaign = campaigns[currentCampaign];

  const handleNewsletterSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    const email = newsletter.email.trim();
    if (!email) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      addToast({ type: "error", title: "Please enter a valid email address" });
      return;
    }
    setNewsletter((prev) => ({ ...prev, status: "submitting" }));
    try {
      // Persist the subscription locally — there is no backend endpoint yet,
      // so this is the real destination of record until one is wired up.
      const stored: string[] = JSON.parse(localStorage.getItem("fragpedia-newsletter") || "[]");
      if (!stored.includes(email)) {
        stored.push(email);
        localStorage.setItem("fragpedia-newsletter", JSON.stringify(stored));
      }
      await new Promise((resolve) => setTimeout(resolve, 800));
      setNewsletter({ email: "", status: "success" });
      addToast({ type: "success", title: "Subscribed", message: "You'll hear about new releases and restocks first." });
    } catch {
      setNewsletter((prev) => ({ ...prev, status: "error" }));
      addToast({ type: "error", title: "Subscription failed", message: "Please try again later." });
    }
  }, [newsletter.email, addToast]);

  return (
    <>
      <div className="space-y-16 sm:space-y-20 lg:space-y-24">
      {/* Hero Section */}
      <section aria-labelledby="hero-heading" className="relative pt-8 sm:pt-16 lg:pt-24 pb-12 sm:pb-16 lg:pb-20">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <div
            className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-paper/0 to-paper"
            aria-hidden="true"
          />
        </div>
        <ThreeHeroCarousel fragrances={featuredFragrances} />
      </section>

      {/* Campaign Banner */}
      {campaign && (
        <section aria-labelledby="campaign-heading" className="relative">
          <PaperSurface className="relative overflow-hidden" style={{ background: "linear-gradient(135deg, var(--color-gold-50) 0%, var(--color-paper) 100%)" }}>
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-20 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
              <div className="max-w-2xl animate-atelier-reveal">
                <p className="font-mono text-[var(--text-mono-small)] text-gold-600 tracking-tight capitalize">
                  {campaign.title}
                </p>
                <h2 id="campaign-heading" className="editorial-serif text-2xl sm:text-3xl text-ink mt-2 leading-tight">
                  {campaign.description}
                </h2>
              </div>
              <div className="flex items-center gap-4 flex-shrink-0 animate-atelier-reveal" style={{ animationDelay: "200ms" }}>
                <MagneticButton variant="primary" onClick={() => navigate(`/search?campaign=${campaign.id}`)}>
                  View Campaign
                </MagneticButton>
                <div className="hidden sm:flex items-center gap-2" role="tablist" aria-label="Campaign navigation">
                  {campaigns.map((_, index) => (
                    <button
                      key={index}
                      type="button"
                      role="tab"
                      aria-selected={index === currentCampaign}
                      aria-label={`Campaign ${index + 1}`}
                      onClick={() => setCurrentCampaign(index)}
                      className={clsx(
                        "w-2 h-2 rounded-full transition-all duration-300",
                        index === currentCampaign ? "bg-gold-500 w-6" : "bg-ash-300 hover:bg-ash-400"
                      )}
                    />
                  ))}
                </div>
              </div>
            </div>
          </PaperSurface>
        </section>
      )}

      {/* Features Grid */}
      <section aria-labelledby="features-heading" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="text-center mb-16 animate-atelier-reveal">
          <h2 id="features-heading" className="editorial-serif text-3xl sm:text-5xl lg:text-6xl text-ink tracking-tight">
            Why Fragpedia?
          </h2>
          <p className="mt-6 text-ash-600 max-w-2xl mx-auto leading-relaxed">
            Built for fragrance enthusiasts who want depth, accuracy, and beauty. Every tool designed to help you understand scent before you commit.
          </p>
        </header>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <PaperSurface
              key={feature.title}
              className="p-8 hover:shadow-xl transition-shadow duration-700 animate-atelier-reveal border border-ash-200"
              style={{ animationDelay: `${index * 80}ms` }}
            >
              <div className="w-14 h-14 rounded-2xl bg-gold-50 flex items-center justify-center mb-6 group" aria-hidden="true">
                <feature.icon className="w-7 h-7" style={{ color: "var(--color-gold-600)" }} />
              </div>
              <h3 className="font-display text-xl sm:text-2xl text-ink mb-4">{feature.title}</h3>
              <p className="text-ash-600 leading-relaxed font-sans">{feature.description}</p>
            </PaperSurface>
          ))}
        </div>
      </section>

      {/* Featured Fragrances */}
      <section aria-labelledby="featured-heading" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 mb-12 animate-atelier-reveal">
          <div>
            <h2 id="featured-heading" className="editorial-serif text-3xl sm:text-5xl lg:text-6xl text-ink tracking-tight">
              Featured Fragrances
            </h2>
            <p className="mt-3 text-ash-600">Curated selections from our community favorites</p>
          </div>
          <MagneticButton variant="ghost" size="sm" onClick={() => navigate("/search")}>
            View All
            <ChevronRight className="w-4 h-4 ml-1" aria-hidden="true" />
          </MagneticButton>
        </header>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {featuredFragrances.map((fragrance, index) => (
            <FeaturedCard
              key={fragrance.id}
              fragrance={fragrance}
              variant="large"
              className="animate-atelier-reveal border border-ash-200"
              style={{ animationDelay: `${index * 100}ms` }}
            />
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section aria-labelledby="how-heading" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="text-center mb-16 animate-atelier-reveal">
          <h2 id="how-heading" className="editorial-serif text-3xl sm:text-5xl lg:text-6xl text-ink tracking-tight">
            How It Works
          </h2>
          <p className="mt-6 text-ash-600 max-w-2xl mx-auto leading-relaxed">
            Three steps to finding your signature scent — no guesswork, just knowledge.
          </p>
        </header>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {howItWorks.map((step, index) => (
            <PaperSurface
              key={step.step}
              className="p-10 relative border border-ash-200 hover:shadow-xl transition-shadow duration-700 animate-atelier-reveal"
              style={{ animationDelay: `${index * 120}ms` }}
            >
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-12 h-12 rounded-full bg-gold-100 flex items-center justify-center font-mono text-gold-600 font-bold text-lg shadow-sm border border-gold-200">
                {step.step}
              </div>
              <div className="pt-8">
                <h3 className="font-display text-xl sm:text-2xl text-ink mb-4">{step.title}</h3>
                <p className="text-ash-600 leading-relaxed font-sans">{step.description}</p>
              </div>
            </PaperSurface>
          ))}
        </div>
      </section>

      {/* Community Journal Preview */}
      <section aria-labelledby="journal-heading" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 mb-12 animate-atelier-reveal">
          <div>
            <h2 id="journal-heading" className="editorial-serif text-3xl sm:text-5xl lg:text-6xl text-ink tracking-tight">
              Community Journal
            </h2>
            <p className="mt-3 text-ash-600">Real wears, real reviews, real people</p>
          </div>
          <MagneticButton variant="ghost" size="sm" onClick={() => navigate("/journal")}>
            View Journal
            <ChevronRight className="w-4 h-4 ml-1" aria-hidden="true" />
          </MagneticButton>
        </header>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {journalPreview.map((entry, index) => {
            const fragrance = entry.fragrance;
            return fragrance ? (
              <PaperSurface
                key={entry.id}
                className="p-8 animate-atelier-reveal border border-ash-200 hover:shadow-xl transition-shadow duration-700"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="flex items-start gap-4 mb-6">
                  <NoteIcon
                    hue={typeof fragrance.id === "string" ? fragrance.id.split("-").reduce((a: number, c: string) => a + c.length, 0) % 360 : 200}
                    size={48}
                    onClick={() => {
                      setGenerativeSeed(noteSeed(fragrance.id));
                      setShowGenerative(true);
                    }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-mono text-[var(--text-mono-small)] text-ash-500 tracking-tight capitalize">{fragrance.brand}</p>
                    <h3 className="font-display text-lg text-ink truncate">{fragrance.name}</h3>
                    <div className="flex items-center gap-3 mt-3">
                      <span className="font-mono" style={{ color: "var(--color-gold-500)" }}>{entry.rating}/5</span>
                      <span className="font-mono text-[var(--text-mono-small)] text-ash-500">{entry.longevity}h • {entry.projection}</span>
                    </div>
                  </div>
                </div>
                <p className="text-ash-700 leading-relaxed line-clamp-3 mb-6">{entry.notes}</p>
                <div className="flex items-center gap-4 text-[var(--text-mono-small)] font-mono text-ash-500">
                  <span>{entry.season} • {entry.occasion}</span>
                  <span>Worn {new Date(entry.wornDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
                </div>
              </PaperSurface>
            ) : null;
          })}
        </div>
      </section>

      {/* Note Encyclopedia Teaser */}
      <section aria-labelledby="notes-heading" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 mb-12 animate-atelier-reveal">
          <div>
            <h2 id="notes-heading" className="editorial-serif text-3xl sm:text-5xl lg:text-6xl text-ink tracking-tight">
              Note Encyclopedia
            </h2>
            <p className="mt-3 text-ash-600">{noteProfiles.length} curated profiles — chemistry, origins, pairings, and generative art</p>
          </div>
          <MagneticButton variant="ghost" size="sm" onClick={() => navigate("/notes")}>
            Explore Notes
            <ChevronRight className="w-4 h-4 ml-1" aria-hidden="true" />
          </MagneticButton>
        </header>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-5">
          {noteTeaser.map((note, index) => {
            const hue = typeof note.color === "number" ? note.color : 200;
            return (
              <button
                key={note.slug}
                onClick={() => navigate(`/notes?note=${note.slug}`)}
                className={clsx(
                  "relative aspect-square rounded-xl overflow-hidden focus-luxury animate-atelier-reveal group",
                  "before:content-[''] before:absolute before:inset-0 before:bg-gradient-to-t before:from-ink/60 before:via-transparent before:to-transparent before:opacity-0 group-hover:before:opacity-100 before:transition-opacity"
                )}
                style={{ animationDelay: `${index * 40}ms`, "--note-hue": hue } as React.CSSProperties}
              >
                <div className="absolute inset-0 bg-[hsl(var(--note-hue)_60%_25%)] flex items-center justify-center group-hover:bg-[hsl(var(--note-hue)_60%_35%)] transition-colors duration-300">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setGenerativeSeed(noteSeed(note.slug));
                      setShowGenerative(true);
                    }}
                    className="p-1 rounded-full bg-paper/60 backdrop-blur-sm hover:bg-paper transition-colors"
                    aria-label={`View generative visual for ${note.name}`}
                  >
                    <Sparkles className="w-6 h-6 text-gold-600" />
                  </button>
                </div>
                <div className="absolute bottom-0 left-0 right-0 p-3 text-center">
                  <p className="font-mono text-[var(--text-mono)] text-paper drop-shadow-sm">{note.name}</p>
                  <p className="font-mono text-[var(--text-mono-small)] text-paper/80 capitalize">{note.family}</p>
                </div>
              </button>
            );
          })}
        </div>
        <p className="mt-8 text-center text-ash-500 font-mono text-[var(--text-mono-small)]">
          {noteProfiles.length} notes total • {getNoteFamilies().length} families
        </p>
      </section>

      {/* Brand Spotlight */}
      <section aria-labelledby="brands-heading" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 mb-12 animate-atelier-reveal">
          <div>
            <h2 id="brands-heading" className="editorial-serif text-3xl sm:text-5xl lg:text-6xl text-ink tracking-tight">
              Brand Spotlight
            </h2>
            <p className="mt-3 text-ash-600">{brands.length}+ houses — from heritage to artisan</p>
          </div>
          <MagneticButton variant="ghost" size="sm" onClick={() => navigate("/search")}>
            Browse All Brands
            <ChevronRight className="w-4 h-4 ml-1" aria-hidden="true" />
          </MagneticButton>
        </header>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {brandSpotlight.map((brand, index) => (
            <button
              key={brand.slug}
              type="button"
              onClick={() => navigate(`/brand/${brand.slug}`)}
              className="group w-full text-left focus-luxury"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <PaperSurface
                className="p-8 hover:shadow-xl transition-shadow duration-700 border border-ash-200 group-hover:border-gold-300 animate-atelier-reveal"
                withGrain
              >
                <div className="flex items-start gap-5">
                  <div className="w-16 h-16 rounded-2xl bg-gold-50 flex items-center justify-center flex-shrink-0 group-hover:bg-gold-100 transition-colors" aria-hidden="true">
                    <Sparkles className="w-8 h-8" style={{ color: "var(--color-gold-600)" }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-display text-xl sm:text-lg text-ink truncate group-hover:text-gold-600 transition-colors">{brand.name}</h3>
                    <p className="font-mono text-[var(--text-mono-small)] text-ash-500 mb-3">{brand.country} • Est. {brand.founded}</p>
                    <p className="text-ash-600 text-sm leading-relaxed line-clamp-2 mb-4">{brand.description}</p>
                    <div className="flex flex-wrap gap-2">
                      {Object.entries(brand.dna)
                        .sort((a, b) => b[1] - a[1])
                        .slice(0, 3)
                        .map(([key, value]) => (
                          <span
                            key={key}
                            className="px-2 py-1 bg-ash-100 text-ash-600 font-mono text-[var(--text-mono-small)] rounded-full border border-ash-200"
                          >
                            {key} {value}%
                          </span>
                        ))}
                    </div>
                  </div>
                </div>
              </PaperSurface>
            </button>
          ))}
        </div>
      </section>

      {/* CTA / Newsletter */}
      <section aria-labelledby="cta-heading" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative">
        <PaperSurface as="section" className="relative overflow-hidden p-12 sm:p-16 lg:p-24 text-center" style={{ background: "linear-gradient(135deg, var(--color-ink) 0%, var(--color-ash-900) 100%)" }}>
          <div className="relative z-10 max-w-2xl mx-auto animate-atelier-reveal">
            <Sparkles className="w-14 h-14 mx-auto mb-8" style={{ color: "var(--color-gold-400)" }} aria-hidden="true" />
            <h2 id="cta-heading" className="editorial-serif text-3xl sm:text-4xl lg:text-5xl text-paper mb-6 tracking-tight">
              Ready to Find Your Scent?
            </h2>
            <p className="text-ash-300 mb-10 leading-relaxed text-lg">
              Join thousands of fragrance enthusiasts. Build your collection, track your journey, and discover scents that tell your story.
            </p>
            <form
              className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
              onSubmit={handleNewsletterSubmit}
            >
              <label htmlFor="email" className="sr-only">Email address</label>
              <input
                type="email"
                id="email"
                value={newsletter.email}
                onChange={(e) =>
                  setNewsletter({ email: e.target.value, status: newsletter.status === "success" ? "idle" : newsletter.status })
                }
                placeholder="Enter your email"
                disabled={newsletter.status === "submitting"}
                className="flex-1 px-5 py-4 bg-paper/10 border border-ash-700 rounded-xl text-paper placeholder-ash-500 focus-luxury font-sans outline-none focus:border-gold-400 focus:ring-1 focus:ring-gold-400 disabled:opacity-80"
                required
              />
              <MagneticButton
                variant="primary"
                type="submit"
                size="lg"
                disabled={newsletter.status === "submitting"}
              >
                {newsletter.status === "submitting" ? (
                  <>
                    Subscribing…
                    <ArrowRight className="w-4 h-4 ml-2 animate-spin" aria-hidden="true" />
                  </>
                ) : (
                  <>
                    Subscribe
                    <ArrowRight className="w-5 h-5 ml-2" aria-hidden="true" />
                  </>
                )}
              </MagneticButton>
            </form>
            {newsletter.status === "success" ? (
              <p className="mt-6 flex items-center justify-center gap-2 text-gold-700 font-mono text-[var(--text-mono)]">
                <CheckCircle className="w-5 h-5" />
                You&apos;re on the list — welcome to Fragpedia.
              </p>
            ) : (
              <p className="mt-8 font-mono text-[var(--text-mono-small)] text-ash-500">
                No spam. Unsubscribe anytime.
                <a href="/privacy" className="underline hover:text-gold-400 transition-colors">
                  Privacy Policy
                </a>
              </p>
            )}
          </div>
          {/* Decorative grain overlay */}
          <div className="absolute inset-0 opacity-8 pointer-events-none" aria-hidden="true">
            <svg viewBox="0 0 400 400" preserveAspectRatio="none" className="w-full h-full">
              <filter id="noise">
                <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="4" stitchTiles="stitch" />
              </filter>
              <rect width="100%" height="100%" filter="url(#noise)" />
            </svg>
          </div>
        </PaperSurface>
      </section>
    </div>
    {showGenerative && (
      <Modal
        isOpen={showGenerative}
        onClose={() => setShowGenerative(false)}
        size="lg"
        title="Olfactory Constellation"
        description="Generative note visualization — deterministic per note, seeded from its name"
      >
        <div className="flex items-center justify-center min-h-[400px] bg-ash-50/40 rounded-xl border border-ash-100 p-4">
          <NoteVisual seed={generativeSeed} width={520} height={520} />
        </div>
      </Modal>
    )}
    <ToastContainer toasts={toasts} onRemove={removeToast} />
    </>
  );
}
