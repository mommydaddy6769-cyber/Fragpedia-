import { useState, useMemo, useEffect } from "react";
import { Search, X, Download, Plus, Edit, Trash2, Calendar, Star, Sun, Cloud, Droplets, Snowflake, Flame, Briefcase, Heart, Coffee, Moon, FileText, Clock, Check, ChevronRight } from "lucide-react";
import { clsx } from "clsx";
import { Link } from "@/router";
import { initialFragrances, getFragranceById } from "@data/initialFragrances";
import { MagneticButton } from "@components/ui/MagneticButton";
import { PaperSurface } from "@components/ui/PaperSurface";
import { Chip } from "@components/ui/Chip";
import { Modal } from "@components/ui/Modal";
import { SearchInput } from "@components/ui/SearchInput";
import { ImageFallback } from "@components/ui/ImageFallback";
import { exportJournalToCsv, downloadCsv } from "@utils/export";
import { formatDate } from "@utils/format";
import { accentVariants } from "@design/tokens";
import { useLocalStorage } from "@hooks/useLocalStorage";
import { useHaptics } from "@hooks/useHaptics";
import type { JournalEntry, FragranceEntry } from "@typeDefs/fragrance";

const WEATHER_OPTIONS = ["sunny", "cloudy", "rainy", "cold", "hot"] as const;
const SEASON_OPTIONS = ["spring", "summer", "autumn", "winter"] as const;
const OCCASION_OPTIONS = ["daytime", "evening", "casual", "formal", "intimate", "office"] as const;

const WEATHER_ICONS: Record<string, React.ReactNode> = {
  sunny: <Sun className="w-4 h-4" />,
  cloudy: <Cloud className="w-4 h-4" />,
  rainy: <Droplets className="w-4 h-4" />,
  cold: <Snowflake className="w-4 h-4" />,
  hot: <Flame className="w-4 h-4" />,
};

const SEASON_ICONS: Record<string, React.ReactNode> = {
  spring: <Coffee className="w-4 h-4" />,
  summer: <Sun className="w-4 h-4" />,
  autumn: <Coffee className="w-4 h-4" />,
  winter: <Snowflake className="w-4 h-4" />,
};

const OCCASION_ICONS: Record<string, React.ReactNode> = {
  daytime: <Sun className="w-4 h-4" />,
  evening: <Moon className="w-4 h-4" />,
  casual: <Coffee className="w-4 h-4" />,
  formal: <Briefcase className="w-4 h-4" />,
  intimate: <Heart className="w-4 h-4" />,
  office: <Briefcase className="w-4 h-4" />,
};

export function JournalPage() {
  const { trigger: triggerHaptic } = useHaptics();
  const [journal, setJournal] = useLocalStorage<JournalEntry[]>("fragpedia-journal", []);
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState({
    rating: [] as number[],
    season: [] as string[],
    occasion: [] as string[],
    dateRange: { from: "", to: "" } as { from: string; to: string },
  });
  const [sortBy, setSortBy] = useState<"date" | "rating" | "longevity" | "projection">("date");
  const [showLogModal, setShowLogModal] = useState(false);
  const [modalSearchQuery, setModalSearchQuery] = useState("");

  useEffect(() => {
    if (showLogModal) {
      setModalSearchQuery("");
      setSelectedFragrance(null);
    }
  }, [showLogModal]);
  const [editingEntry, setEditingEntry] = useState<JournalEntry | null>(null);
  const [viewMode, setViewMode] = useState<"cards" | "table">("cards");
  const [selectedFragrance, setSelectedFragrance] = useState<FragranceEntry | null>(null);

  const stats = useMemo(() => {
    if (journal.length === 0) return { totalEntries: 0, avgRating: 0, avgLongevity: 0, avgProjection: 0, seasonBreakdown: {} as Record<string, number>, occasionBreakdown: {} as Record<string, number> };
    const totalEntries = journal.length;
    const avgRating = journal.reduce((sum, e) => sum + e.rating, 0) / totalEntries;
    const avgLongevity = journal.reduce((sum, e) => sum + e.longevity, 0) / totalEntries;
    const projectionMap: Record<string, number> = { Intimate: 1, Moderate: 2, Strong: 3, Enormous: 4 };
    const avgProjection = journal.reduce((sum, e) => sum + (projectionMap[e.projection] || 2), 0) / totalEntries;
    const seasonBreakdown = journal.reduce((acc, e) => {
      acc[e.season] = (acc[e.season] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    const occasionBreakdown = journal.reduce((acc, e) => {
      acc[e.occasion] = (acc[e.occasion] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    return { totalEntries, avgRating, avgLongevity, avgProjection, seasonBreakdown, occasionBreakdown };
  }, [journal]);

  const filteredJournal = useMemo(() => {
    let result = [...journal].sort((a, b) => {
      switch (sortBy) {
        case "rating":
          return b.rating - a.rating;
        case "longevity":
          return b.longevity - a.longevity;
        case "projection": {
          const projectionMap: Record<string, number> = { Intimate: 1, Moderate: 2, Strong: 3, Enormous: 4 };
          return (projectionMap[b.projection] || 2) - (projectionMap[a.projection] || 2);
        }
        default:
          return new Date(b.wornDate).getTime() - new Date(a.wornDate).getTime();
      }
    });

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (e) =>
          e.fragrance.name.toLowerCase().includes(q) ||
          e.fragrance.brand.toLowerCase().includes(q) ||
          e.notes.toLowerCase().includes(q)
      );
    }

    if (filters.rating.length > 0) {
      result = result.filter((e) => filters.rating.includes(e.rating));
    }
    if (filters.season.length > 0) {
      result = result.filter((e) => filters.season.includes(e.season));
    }
    if (filters.occasion.length > 0) {
      result = result.filter((e) => filters.occasion.includes(e.occasion));
    }
    if (filters.dateRange.from) {
      result = result.filter((e) => e.wornDate >= filters.dateRange.from);
    }
    if (filters.dateRange.to) {
      result = result.filter((e) => e.wornDate <= filters.dateRange.to);
    }

    return result;
  }, [journal, searchQuery, filters, sortBy]);

  const hasActiveFilters = Object.values(filters).some((v) => Array.isArray(v) ? v.length > 0 : v);

  const toggleFilter = (category: keyof typeof filters, value: string | number) => {
    setFilters((prev) => {
      const current = prev[category] as (string | number)[];
      const updated = current.includes(value)
        ? current.filter((v) => v !== value)
        : [...current, value];
      return { ...prev, [category]: updated };
    });
  };

  const clearAllFilters = () => {
    setFilters({ rating: [], season: [], occasion: [], dateRange: { from: "", to: "" } });
    setSearchQuery("");
  };

  const handleSaveEntry = (data: Omit<JournalEntry, "id" | "createdAt" | "fragrance">) => {
    const fragrance = getFragranceById(data.fragranceId);
    if (!fragrance) return;
    const newEntry: JournalEntry = {
      ...data,
      id: `jour-${Date.now()}`,
      fragrance,
      createdAt: new Date().toISOString(),
    };
    setJournal((prev) => [newEntry, ...prev]);
    setShowLogModal(false);
    setSelectedFragrance(null);
    triggerHaptic("success");
  };

  const handleUpdateEntry = (entry: JournalEntry, updates: Partial<JournalEntry>) => {
    const updated = { ...entry, ...updates };
    setJournal((prev) => prev.map((e) => (e.id === entry.id ? updated : e)));
    setEditingEntry(null);
    triggerHaptic("select");
  };

  const handleDeleteEntry = (id: string) => {
    setJournal((prev) => prev.filter((e) => e.id !== id));
    triggerHaptic("tap");
  };

  const handleExportCsv = () => {
    const csv = exportJournalToCsv(filteredJournal);
    downloadCsv(csv, `fragpedia-journal-${new Date().toISOString().split("T")[0]}.csv`);
    triggerHaptic("success");
  };

  return (
    <div className="min-h-screen bg-paper">
      <header className="sticky top-16 z-30 bg-paper/95 backdrop-blur supports-[backdrop-filter]:bg-paper/80 border-b border-ash-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="editorial-serif text-3xl sm:text-4xl text-ink">Wear Journal</h1>
              <p className="mt-1 text-ash-600 font-mono text-[var(--text-mono-small)]">
                {journal.length} entr{journal.length !== 1 ? "ies" : "y"} • {stats.totalEntries > 0 ? `${stats.avgRating.toFixed(1)} avg rating` : "Start logging wears"}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {journal.length > 0 && (
                <>
                  <MagneticButton variant="secondary" size="sm" onClick={handleExportCsv}>
                    <Download className="w-4 h-4 mr-1" />
                    Export CSV
                  </MagneticButton>
                </>
              )}
              <MagneticButton variant="primary" onClick={() => setShowLogModal(true)}>
                <Plus className="w-4 h-4 mr-1" />
                Log Wear
              </MagneticButton>
            </div>
          </div>

          {/* Stats Cards */}
          {journal.length > 0 && (
            <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
              <PaperSurface className="p-4 text-center">
                <p className="font-mono text-2xl text-ink">{stats.totalEntries}</p>
                <p className="font-mono text-[var(--text-mono-small)] text-ash-500">Total Wears</p>
              </PaperSurface>
              <PaperSurface className="p-4 text-center">
                <p className="font-mono text-2xl text-ink" style={{ color: "var(--color-gold-600)" }}>{stats.avgRating.toFixed(1)}</p>
                <p className="font-mono text-[var(--text-mono-small)] text-ash-500">Avg Rating</p>
              </PaperSurface>
              <PaperSurface className="p-4 text-center">
                <p className="font-mono text-2xl text-ink">{stats.avgLongevity.toFixed(1)}h</p>
                <p className="font-mono text-[var(--text-mono-small)] text-ash-500">Avg Longevity</p>
              </PaperSurface>
              <PaperSurface className="p-4 text-center">
                <p className="font-mono text-2xl text-ink">{stats.avgProjection.toFixed(1)}</p>
                <p className="font-mono text-[var(--text-mono-small)] text-ash-500">Avg Projection</p>
              </PaperSurface>
              <PaperSurface className="p-4 text-center">
                <p className="font-mono text-2xl text-ink">{Object.keys(stats.seasonBreakdown).length}</p>
                <p className="font-mono text-[var(--text-mono-small)] text-ash-500">Seasons Worn</p>
              </PaperSurface>
              <PaperSurface className="p-4 text-center">
                <p className="font-mono text-2xl text-ink">{Object.keys(stats.occasionBreakdown).length}</p>
                <p className="font-mono text-[var(--text-mono-small)] text-ash-500">Occasions</p>
              </PaperSurface>
            </div>
          )}

          {/* Active Filters */}
          {(hasActiveFilters || searchQuery) && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {searchQuery && (
                <Chip variant="accent" removable onRemove={() => setSearchQuery("")} className="font-mono text-[var(--text-mono-small)]">
                  <Search className="w-3 h-3 mr-1" />
                  "{searchQuery}"
                </Chip>
              )}
              {filters.rating.map((r) => (
                <Chip key={r} variant="default" removable onRemove={() => toggleFilter("rating", r)} className="font-mono text-[var(--text-mono-small)]">
                  {r}★
                </Chip>
              ))}
              {filters.season.map((s) => (
                <Chip key={s} variant="success" removable onRemove={() => toggleFilter("season", s)} className="font-mono text-[var(--text-mono-small)] capitalize">
                  {s}
                </Chip>
              ))}
              {filters.occasion.map((o) => (
                <Chip key={o} variant="warning" removable onRemove={() => toggleFilter("occasion", o)} className="font-mono text-[var(--text-mono-small)] capitalize">
                  {o}
                </Chip>
              ))}
              {filters.dateRange.from && (
                <Chip variant="info" removable onRemove={() => setFilters((p) => ({ ...p, dateRange: { ...p.dateRange, from: "" } }))} className="font-mono text-[var(--text-mono-small)]">
                  <Calendar className="w-3 h-3 mr-1" />
                  From {filters.dateRange.from}
                </Chip>
              )}
              {filters.dateRange.to && (
                <Chip variant="info" removable onRemove={() => setFilters((p) => ({ ...p, dateRange: { ...p.dateRange, to: "" } }))} className="font-mono text-[var(--text-mono-small)]">
                  <Calendar className="w-3 h-3 mr-1" />
                  To {filters.dateRange.to}
                </Chip>
              )}
              {hasActiveFilters && (
                <MagneticButton variant="ghost" size="sm" onClick={clearAllFilters} className="font-mono text-[var(--text-mono-small)]">
                  <X className="w-3 h-3 mr-1" />
                  Clear all
                </MagneticButton>
              )}
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Filters */}
          <aside className="lg:w-64 flex-shrink-0 hidden lg:block">
            <PaperSurface className="p-6 sticky top-24 space-y-6 animate-atelier-reveal">
              <div>
                <label className="block font-mono text-[var(--text-mono-small)] text-ash-600 mb-3">Rating</label>
                <div className="flex flex-wrap gap-2">
                  {[5, 4, 3, 2, 1].map((r) => (
                    <label key={r} className="cursor-pointer">
                      <input
                        type="checkbox"
                        checked={filters.rating.includes(r)}
                        onChange={() => toggleFilter("rating", r)}
                        className="sr-only peer"
                      />
                      <span className={clsx("px-3 py-2 rounded-full text-sm font-mono transition-colors", filters.rating.includes(r) ? "bg-ink text-paper" : "bg-ash-100 text-ash-600 hover:bg-ash-200 peer-checked:bg-ink peer-checked:text-paper")}>
                        {r}★
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-mono text-[var(--text-mono-small)] text-ash-600 mb-3">Season</label>
                <div className="space-y-2">
                  {SEASON_OPTIONS.map((s) => (
                    <label key={s} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={filters.season.includes(s)}
                        onChange={() => toggleFilter("season", s)}
                        className="w-4 h-4 rounded border-ash-300 text-gold-500 focus:ring-gold-500"
                      />
                      <span className="flex items-center gap-1 font-mono text-[var(--text-mono-small)] text-ash-600">
                        {SEASON_ICONS[s]}
                        {s.charAt(0).toUpperCase() + s.slice(1)}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-mono text-[var(--text-mono-small)] text-ash-600 mb-3">Occasion</label>
                <div className="space-y-2">
                  {OCCASION_OPTIONS.map((o) => (
                    <label key={o} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={filters.occasion.includes(o)}
                        onChange={() => toggleFilter("occasion", o)}
                        className="w-4 h-4 rounded border-ash-300 text-gold-500 focus:ring-gold-500"
                      />
                      <span className="flex items-center gap-1 font-mono text-[var(--text-mono-small)] text-ash-600">
                        {OCCASION_ICONS[o]}
                        {o.charAt(0).toUpperCase() + o.slice(1)}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-mono text-[var(--text-mono-small)] text-ash-600 mb-3">Date Range</label>
                <div className="space-y-2">
                  <input
                    type="date"
                    value={filters.dateRange.from}
                    onChange={(e) => setFilters((p) => ({ ...p, dateRange: { ...p.dateRange, from: e.target.value } }))}
                    className="w-full px-3 py-2 bg-surface border border-ash-200 rounded-lg font-mono text-[var(--text-mono)] focus-luxury"
                    max={new Date().toISOString().split("T")[0]}
                  />
                  <input
                    type="date"
                    value={filters.dateRange.to}
                    onChange={(e) => setFilters((p) => ({ ...p, dateRange: { ...p.dateRange, to: e.target.value } }))}
                    className="w-full px-3 py-2 bg-surface border border-ash-200 rounded-lg font-mono text-[var(--text-mono)] focus-luxury"
                    max={new Date().toISOString().split("T")[0]}
                  />
                </div>
              </div>

              {hasActiveFilters && (
                <MagneticButton variant="ghost" className="w-full" onClick={clearAllFilters}>
                  <X className="w-4 h-4 mr-1" />
                  Clear All Filters
                </MagneticButton>
              )}
            </PaperSurface>
          </aside>

          {/* Results Area */}
          <div className="flex-1 min-w-0">
            {/* Toolbar */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
              <div className="flex items-center gap-4">
                <SearchInput
                  value={searchQuery}
                  onChange={setSearchQuery}
                  placeholder="Search wears..."
                  className="max-w-xs"
                />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  className="px-3 py-2 bg-surface border border-ash-200 rounded-lg font-mono text-[var(--text-mono-small)] focus-luxury"
                  aria-label="Sort by"
                >
                  <option value="date">Date (Newest)</option>
                  <option value="rating">Rating (Highest)</option>
                  <option value="longevity">Longevity (Longest)</option>
                  <option value="projection">Projection (Strongest)</option>
                </select>
              </div>
              <div className="flex items-center gap-1 border border-ash-200 rounded-lg overflow-hidden">
                <button
                  onClick={() => setViewMode("cards")}
                  className={clsx("p-2 transition-colors", viewMode === "cards" ? "bg-ink text-paper" : "text-ash-500 hover:text-ink")}
                  aria-label="Cards view"
                  aria-pressed={viewMode === "cards"}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
                </button>
                <button
                  onClick={() => setViewMode("table")}
                  className={clsx("p-2 transition-colors", viewMode === "table" ? "bg-ink text-paper" : "text-ash-500 hover:text-ink")}
                  aria-label="Table view"
                  aria-pressed={viewMode === "table"}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
                </button>
              </div>
            </div>

            {/* Journal Entries */}
            {filteredJournal.length === 0 ? (
              <PaperSurface className="p-12 sm:p-16 lg:p-24 text-center animate-atelier-reveal">
                <div className="mx-auto max-w-md">
                  <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-ash-100 flex items-center justify-center" aria-hidden="true">
                    <FileText className="w-10 h-10 text-ash-400" />
                  </div>
                  <h2 className="editorial-serif text-2xl sm:text-3xl text-ink mb-3">No Journal Entries</h2>
                  <p className="text-ash-600 mb-6 leading-relaxed">
                    {journal.length === 0
                      ? "Start your fragrance journey by logging your first wear."
                      : "No entries match your current filters. Try adjusting your search or filters."}
                  </p>
                  <MagneticButton variant="primary" onClick={() => setShowLogModal(true)}>
                    <Plus className="w-4 h-4 mr-1" />
                    {journal.length === 0 ? "Log First Wear" : "Clear Filters"}
                  </MagneticButton>
                </div>
              </PaperSurface>
            ) : (
              <>
                {viewMode === "cards" ? (
                  <div className="space-y-4">
                    {filteredJournal.map((entry, index) => {
                      const variants = accentVariants(entry.fragrance.id);
                      return (
                        <PaperSurface
                          key={entry.id}
                          className="p-6 animate-atelier-reveal flex flex-col sm:flex-row sm:items-start gap-4"
                          style={{ animationDelay: `${Math.min(index, 20) * 50}ms`, "--accent-color": variants.base } as React.CSSProperties}
                        >
                          <Link to={`/fragrance/${entry.fragrance.slug}`} className="flex-shrink-0">
                            <ImageFallback src={entry.fragrance.images.bottle} alt="" className="w-20 h-20 rounded-lg shadow-md inline-block" placeholderClassName="w-20 h-20 rounded-lg flex flex-col items-center justify-center" />
                          </Link>
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-start justify-between gap-2">
                              <div>
                                <Link to={`/fragrance/${entry.fragrance.slug}`} className="font-display text-lg text-ink hover:text-gold-600 transition-colors">
                                  {entry.fragrance.name}
                                </Link>
                                <p className="font-mono text-[var(--text-mono-small)] text-ash-500">{entry.fragrance.brand}</p>
                              </div>
                              <div className="flex items-center gap-2">
                                <div className="flex items-center gap-1" style={{ color: variants.base }}>
                                  {[1, 2, 3, 4, 5].map((star) => (
                                    <Star key={star} className="w-5 h-5" fill={star <= entry.rating ? "currentColor" : "none"} aria-hidden="true" />
                                  ))}
                                </div>
                                <button
                                  onClick={() => setEditingEntry(entry)}
                                  className="p-2 text-ash-400 hover:text-ink transition-colors"
                                  aria-label="Edit entry"
                                >
                                  <Edit className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleDeleteEntry(entry.id)}
                                  className="p-2 text-ash-400 hover:text-red-500 transition-colors"
                                  aria-label="Delete entry"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                            <div className="flex flex-wrap gap-3 mt-3 text-sm">
                              <span className="flex items-center gap-1 font-mono text-[var(--text-mono-small)] text-ash-600">
                                <Calendar className="w-3 h-3" />
                                {formatDate(entry.wornDate)}
                              </span>
                              <span className="flex items-center gap-1 font-mono text-[var(--text-mono-small)] text-ash-600">
                                <Clock className="w-3 h-3" />
                                {entry.longevity}h
                              </span>
                              <span className="flex items-center gap-1 font-mono text-[var(--text-mono-small)] text-ash-600" style={{ color: getProjectionColor(entry.projection) }}>
                                {entry.projection}
                              </span>
                              <span className="flex items-center gap-1 font-mono text-[var(--text-mono-small)] text-ash-600">
                                {WEATHER_ICONS[entry.weather]}
                                {entry.weather}
                              </span>
                              <span className="flex items-center gap-1 font-mono text-[var(--text-mono-small)] text-ash-600">
                                {SEASON_ICONS[entry.season]}
                                {entry.season}
                              </span>
                              <span className="flex items-center gap-1 font-mono text-[var(--text-mono-small)] text-ash-600">
                                {OCCASION_ICONS[entry.occasion]}
                                {entry.occasion}
                              </span>
                            </div>
                            {entry.notes && (
                              <p className="mt-3 text-ash-700 leading-relaxed line-clamp-2">{entry.notes}</p>
                            )}
                          </div>
                        </PaperSurface>
                      );
                    })}
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <PaperSurface className="min-w-max">
                      <table className="w-full" role="table">
                        <thead>
                          <tr className="border-b border-ash-200 bg-ash-50">
                            <th className="px-4 py-3 text-left font-mono text-[var(--text-mono-small)] text-ash-500 tracking-tight">Fragrance</th>
                            <th className="px-4 py-3 text-left font-mono text-[var(--text-mono-small)] text-ash-500 tracking-tight">Date</th>
                            <th className="px-4 py-3 text-left font-mono text-[var(--text-mono-small)] text-ash-500 tracking-tight">Rating</th>
                            <th className="px-4 py-3 text-left font-mono text-[var(--text-mono-small)] text-ash-500 tracking-tight">Longevity</th>
                            <th className="px-4 py-3 text-left font-mono text-[var(--text-mono-small)] text-ash-500 tracking-tight">Projection</th>
                            <th className="px-4 py-3 text-left font-mono text-[var(--text-mono-small)] text-ash-500 tracking-tight">Weather</th>
                            <th className="px-4 py-3 text-left font-mono text-[var(--text-mono-small)] text-ash-500 tracking-tight">Season</th>
                            <th className="px-4 py-3 text-left font-mono text-[var(--text-mono-small)] text-ash-500 tracking-tight">Occasion</th>
                            <th className="px-4 py-3 text-left font-mono text-[var(--text-mono-small)] text-ash-500 tracking-tight">Notes</th>
                            <th className="px-4 py-3 text-left font-mono text-[var(--text-mono-small)] text-ash-500 tracking-tight">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                          {filteredJournal.map((entry) => (
                            <tr key={entry.id} className="border-b border-ash-100 hover:bg-ash-50/50">
                              <td className="px-4 py-3">
                                <Link to={`/fragrance/${entry.fragrance.slug}`} className="font-display text-sm text-ink hover:text-gold-600">
                                  {entry.fragrance.name}
                                </Link>
                                <p className="font-mono text-[var(--text-mono-small)] text-ash-500">{entry.fragrance.brand}</p>
                              </td>
                              <td className="px-4 py-3 font-mono text-[var(--text-mono-small)] text-ash-600">{formatDate(entry.wornDate)}</td>
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-1" style={{ color: "var(--color-gold-500)" }}>
                                  {[1, 2, 3, 4, 5].map((star) => (
                                    <Star key={star} className="w-4 h-4" fill={star <= entry.rating ? "currentColor" : "none"} />
                                  ))}
                                </div>
                              </td>
                              <td className="px-4 py-3 font-mono text-[var(--text-mono-small)] text-ink">{entry.longevity}h</td>
                              <td className="px-4 py-3">
                                <Chip variant="accent" size="sm" style={{ "--accent-color": getProjectionColor(entry.projection) } as React.CSSProperties}>
                                  {entry.projection}
                                </Chip>
                              </td>
                              <td className="px-4 py-3 font-mono text-[var(--text-mono-small)] text-ash-600 capitalize">{entry.weather}</td>
                              <td className="px-4 py-3 font-mono text-[var(--text-mono-small)] text-ash-600 capitalize">{entry.season}</td>
                              <td className="px-4 py-3 font-mono text-[var(--text-mono-small)] text-ash-600 capitalize">{entry.occasion}</td>
                              <td className="px-4 py-3 text-ash-700 max-w-xs truncate">{entry.notes || "—"}</td>
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-2">
                                  <button onClick={() => setEditingEntry(entry)} className="p-2 text-ash-400 hover:text-ink transition-colors" aria-label="Edit">
                                    <Edit className="w-4 h-4" />
                                  </button>
                                  <button onClick={() => handleDeleteEntry(entry.id)} className="p-2 text-ash-400 hover:text-red-500 transition-colors" aria-label="Delete">
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </PaperSurface>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </main>

      {/* Log Wear Modal */}
      <Modal
        isOpen={showLogModal}
        onClose={() => setShowLogModal(false)}
        size="lg"
        title="Log a Wear"
        description="Record your fragrance experience"
      >
        <div className="space-y-6 max-h-[80vh] overflow-y-auto">
          {!selectedFragrance ? (
            <div>
              <SearchInput
                placeholder="Search for a fragrance..."
                onChange={setModalSearchQuery}
                value={modalSearchQuery}
                autoFocus
              />
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-h-96 overflow-y-auto">
                {initialFragrances
                  .filter((f) =>
                    f.name.toLowerCase().includes(modalSearchQuery.toLowerCase()) ||
                    f.brand.toLowerCase().includes(modalSearchQuery.toLowerCase())
                  )
                  .slice(0, 20)
                  .map((fragrance) => {
                    const variants = accentVariants(fragrance.id);
                    return (
                      <button
                        key={fragrance.id}
                        onClick={() => setSelectedFragrance(fragrance)}
                        className="p-4 flex items-center gap-4 text-left transition-all hover:shadow-lg focus-luxury"
                        style={{ "--accent-color": variants.base } as React.CSSProperties}
                      >
                        <ImageFallback src={fragrance.images.bottle} alt="" className="w-16 h-16 rounded-lg inline-block" placeholderClassName="w-16 h-16 rounded-lg flex flex-col items-center justify-center" />
                        <div className="flex-1 min-w-0">
                          <p className="font-mono text-[var(--text-mono-small)] text-ash-500 truncate">{fragrance.brand}</p>
                          <h3 className="font-display text-sm text-ink truncate">{fragrance.name}</h3>
                        </div>
                        <ChevronRight className="w-5 h-5 text-ash-400" />
                      </button>
                    );
                  })}
              </div>
            </div>
          ) : (
            <form onSubmit={(e: React.FormEvent<HTMLFormElement>) => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);
              handleSaveEntry({
                fragranceId: selectedFragrance!.id,
                rating: parseInt(formData.get("rating") as string) || 0,
                longevity: parseFloat(formData.get("longevity") as string) || 0,
                projection: formData.get("projection") as JournalEntry["projection"],
                weather: formData.get("weather") as JournalEntry["weather"],
                season: formData.get("season") as JournalEntry["season"],
                occasion: formData.get("occasion") as JournalEntry["occasion"],
                wornDate: formData.get("wornDate") as string,
                notes: formData.get("notes") as string,
              });
            }} className="space-y-6">
              <div className="flex items-center gap-4 p-4 bg-ash-50 rounded-xl">
                <ImageFallback src={selectedFragrance.images.bottle} alt="" className="w-16 h-16 rounded-lg inline-block" placeholderClassName="w-16 h-16 rounded-lg flex flex-col items-center justify-center" />
                <div className="flex-1">
                  <Link to={`/fragrance/${selectedFragrance.slug}`} className="font-display text-lg text-ink hover:text-gold-600">
                    {selectedFragrance.name}
                  </Link>
                  <p className="font-mono text-[var(--text-mono-small)] text-ash-500">{selectedFragrance.brand}</p>
                </div>
                <button type="button" onClick={() => setSelectedFragrance(null)} className="p-2 text-ash-400 hover:text-ink">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-mono text-[var(--text-mono-small)] text-ash-600 mb-2">Rating</label>
                  <div className="flex items-center gap-2" role="radiogroup" aria-label="Rating">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        name="rating"
                        value={String(star)}
                        className={clsx("p-2 rounded-lg transition-colors focus-luxury", star <= (editingEntry?.rating || 0) ? "bg-gold-100 text-gold-600" : "bg-ash-100 text-ash-400 hover:bg-ash-200")}
                      >
                        <Star className="w-8 h-8" fill={star <= (editingEntry?.rating || 0) ? "currentColor" : "none"} />
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block font-mono text-[var(--text-mono-small)] text-ash-600 mb-2">Longevity (hours)</label>
                  <input name="longevity" type="number" min="0" max="24" step="0.5" defaultValue={editingEntry?.longevity || 8} className="w-full px-3 py-2 bg-surface border border-ash-200 rounded-lg font-mono text-[var(--text-mono)] focus-luxury" />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block font-mono text-[var(--text-mono-small)] text-ash-600 mb-2">Projection</label>
                  <select name="projection" defaultValue={editingEntry?.projection || "Moderate"} className="w-full px-3 py-2 bg-surface border border-ash-200 rounded-lg font-sans focus-luxury">
                    <option value="Intimate">Intimate</option>
                    <option value="Moderate">Moderate</option>
                    <option value="Strong">Strong</option>
                    <option value="Enormous">Enormous</option>
                  </select>
                </div>
                <div>
                  <label className="block font-mono text-[var(--text-mono-small)] text-ash-600 mb-2">Weather</label>
                  <select name="weather" defaultValue={editingEntry?.weather || "sunny"} className="w-full px-3 py-2 bg-surface border border-ash-200 rounded-lg font-sans focus-luxury">
                    {WEATHER_OPTIONS.map((w) => (
                      <option key={w} value={w}>{w.charAt(0).toUpperCase() + w.slice(1)}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-mono text-[var(--text-mono-small)] text-ash-600 mb-2">Season</label>
                  <select name="season" defaultValue={editingEntry?.season || "spring"} className="w-full px-3 py-2 bg-surface border border-ash-200 rounded-lg font-sans focus-luxury">
                    {SEASON_OPTIONS.map((s) => (
                      <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-mono text-[var(--text-mono-small)] text-ash-600 mb-2">Occasion</label>
                  <select name="occasion" defaultValue={editingEntry?.occasion || "casual"} className="w-full px-3 py-2 bg-surface border border-ash-200 rounded-lg font-sans focus-luxury">
                    {OCCASION_OPTIONS.map((o) => (
                      <option key={o} value={o}>{o.charAt(0).toUpperCase() + o.slice(1)}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-mono text-[var(--text-mono-small)] text-ash-600 mb-2">Date Worn</label>
                <input name="wornDate" type="date" defaultValue={editingEntry?.wornDate || new Date().toISOString().split("T")[0]} max={new Date().toISOString().split("T")[0]} className="w-full px-3 py-2 bg-surface border border-ash-200 rounded-lg font-mono text-[var(--text-mono)] focus-luxury" />
              </div>

              <div>
                <label className="block font-mono text-[var(--text-mono-small)] text-ash-600 mb-2">Notes</label>
                <textarea name="notes" defaultValue={editingEntry?.notes || ""} rows={4} className="w-full px-3 py-2 bg-surface border border-ash-200 rounded-lg font-sans focus-luxury resize-y" placeholder="Describe your experience... (markdown supported)" />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-ash-200">
                <MagneticButton variant="ghost" type="button" onClick={() => { setShowLogModal(false); setSelectedFragrance(null); }}>Cancel</MagneticButton>
                <MagneticButton variant="primary" type="submit">
                  <Check className="w-4 h-4 mr-1" />
                  Save Entry
                </MagneticButton>
              </div>
            </form>
          )}
        </div>
      </Modal>

      {/* Edit Entry Modal */}
      <Modal
        isOpen={!!editingEntry}
        onClose={() => setEditingEntry(null)}
        size="lg"
        title="Edit Journal Entry"
        description={editingEntry?.fragrance.name || ""}
      >
        {editingEntry && (
          <form onSubmit={(e) => { e.preventDefault(); const formData = new FormData(e.currentTarget); handleUpdateEntry(editingEntry, { rating: parseInt(formData.get("rating") as string) || 0, longevity: parseFloat(formData.get("longevity") as string) || 0, projection: formData.get("projection") as JournalEntry["projection"], weather: formData.get("weather") as JournalEntry["weather"], season: formData.get("season") as JournalEntry["season"], occasion: formData.get("occasion") as JournalEntry["occasion"], wornDate: formData.get("wornDate") as string, notes: formData.get("notes") as string }); }} className="space-y-6 max-h-[80vh] overflow-y-auto">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-[var(--text-mono-small)] text-ash-600 mb-2">Rating</label>
                <div className="flex items-center gap-2" role="radiogroup" aria-label="Rating">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button type="button" key={star} name="rating" value={star} className={clsx("p-2 rounded-lg transition-colors focus-luxury", star <= editingEntry.rating ? "bg-gold-100 text-gold-600" : "bg-ash-100 text-ash-400 hover:bg-ash-200")} onClick={() => {
                      // Update via form
                    }}>
                      <Star className="w-8 h-8" fill={star <= editingEntry.rating ? "currentColor" : "none"} />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block font-mono text-[var(--text-mono-small)] text-ash-600 mb-2">Longevity (hours)</label>
                <input name="longevity" type="number" min="0" max="24" step="0.5" defaultValue={editingEntry.longevity} className="w-full px-3 py-2 bg-surface border border-ash-200 rounded-lg font-mono text-[var(--text-mono)] focus-luxury" />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <label className="block font-mono text-[var(--text-mono-small)] text-ash-600 mb-2">Projection</label>
                <select name="projection" defaultValue={editingEntry.projection} className="w-full px-3 py-2 bg-surface border border-ash-200 rounded-lg font-sans focus-luxury">
                  <option value="Intimate">Intimate</option>
                  <option value="Moderate">Moderate</option>
                  <option value="Strong">Strong</option>
                  <option value="Enormous">Enormous</option>
                </select>
              </div>
              <div>
                <label className="block font-mono text-[var(--text-mono-small)] text-ash-600 mb-2">Weather</label>
                <select name="weather" defaultValue={editingEntry.weather} className="w-full px-3 py-2 bg-surface border border-ash-200 rounded-lg font-sans focus-luxury">
                  {WEATHER_OPTIONS.map((w) => <option key={w} value={w}>{w.charAt(0).toUpperCase() + w.slice(1)}</option>)}
                </select>
              </div>
              <div>
                <label className="block font-mono text-[var(--text-mono-small)] text-ash-600 mb-2">Season</label>
                <select name="season" defaultValue={editingEntry.season} className="w-full px-3 py-2 bg-surface border border-ash-200 rounded-lg font-sans focus-luxury">
                  {SEASON_OPTIONS.map((s) => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                </select>
              </div>
              <div>
                <label className="block font-mono text-[var(--text-mono-small)] text-ash-600 mb-2">Occasion</label>
                <select name="occasion" defaultValue={editingEntry.occasion} className="w-full px-3 py-2 bg-surface border border-ash-200 rounded-lg font-sans focus-luxury">
                  {OCCASION_OPTIONS.map((o) => <option key={o} value={o}>{o.charAt(0).toUpperCase() + o.slice(1)}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label className="block font-mono text-[var(--text-mono-small)] text-ash-600 mb-2">Date Worn</label>
              <input name="wornDate" type="date" defaultValue={editingEntry.wornDate} max={new Date().toISOString().split("T")[0]} className="w-full px-3 py-2 bg-surface border border-ash-200 rounded-lg font-mono text-[var(--text-mono)] focus-luxury" />
            </div>

            <div>
              <label className="block font-mono text-[var(--text-mono-small)] text-ash-600 mb-2">Notes</label>
              <textarea name="notes" defaultValue={editingEntry.notes} rows={4} className="w-full px-3 py-2 bg-surface border border-ash-200 rounded-lg font-sans focus-luxury resize-y" placeholder="Describe your experience..." />
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-ash-200">
              <MagneticButton variant="ghost" type="button" onClick={() => setEditingEntry(null)}>Cancel</MagneticButton>
              <MagneticButton variant="primary" type="submit">
                <Check className="w-4 h-4 mr-1" />
                Save Changes
              </MagneticButton>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}

// Helper function for projection color
function getProjectionColor(projection: string): string {
  switch (projection) {
    case "Intimate": return "#6E6B64";
    case "Moderate": return "#0F766E";
    case "Strong": return "#D4A574";
    case "Enormous": return "#C0392B";
    default: return "#0F766E";
  }
}