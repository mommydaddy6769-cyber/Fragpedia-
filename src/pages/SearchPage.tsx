import { useState, useMemo, useEffect } from "react";
import { Search, X, ChevronLeft, ChevronRight, ChevronUp, ChevronDown, SlidersHorizontal } from "lucide-react";
import { clsx } from "clsx";
import { useSearchParams } from "@/router";
import { initialFragrances, searchFragrances, buildFacets } from "@data/initialFragrances";
import type { SearchOptions } from "@data/initialFragrances";
import { FeaturedCard } from "@components/ui/FeaturedCard";
import { MagneticButton } from "@components/ui/MagneticButton";
import { PaperSurface } from "@components/ui/PaperSurface";
import { SearchInput } from "@components/ui/SearchInput";
import { FilterPanel } from "@components/ui/FilterPanel";
import { Chip } from "@components/ui/Chip";

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const searchParamsObj = searchParams ?? new URLSearchParams();
  const [query, setQuery] = useState(searchParamsObj.get("q") ?? "");
  const [filters, setFilters] = useState<Record<string, string[]>>({
    brands: [],
    concentrations: [],
    notes: [],
    accords: [],
    seasons: [],
    projection: [],
  });

  // Helper to get filter array with default
  const getFilter = (key: string): string[] => filters[key] ?? [];
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 50000]);
  const [longevityMin, setLongevityMin] = useState(0);
  const [sortBy, setSortBy] = useState<"relevance" | "name" | "brand" | "year" | "rating" | "price" | "longevity" | "added">("relevance");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [page, setPage] = useState(1);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const PER_PAGE = 12;

  // Sync filters from URL on mount
  useEffect(() => {
    const params = new URLSearchParams(searchParamsObj.toString());
    const brand = params.get("brand");
    if (brand) setFilters((f) => ({ ...f, brands: [brand] }));
    const concentration = params.get("concentration");
    if (concentration) setFilters((f) => ({ ...f, concentrations: [concentration] }));
    const note = params.get("note");
    if (note) setFilters((f) => ({ ...f, notes: [note] }));
    const season = params.get("season");
    if (season) setFilters((f) => ({ ...f, seasons: [season] }));
    const sort = params.get("sort");
    if (sort) setSortBy(sort as typeof sortBy);
  }, [searchParamsObj]);

  // Update URL when filters change
  useEffect(() => {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    const brands = getFilter('brands');
    if (brands.length === 1) params.set("brand", brands[0]!);
    const concentrations = getFilter('concentrations');
    if (concentrations.length === 1) params.set("concentration", concentrations[0]!);
    const notes = getFilter('notes');
    if (notes.length === 1) params.set("note", notes[0]!);
    const seasons = getFilter('seasons');
    if (seasons.length === 1) params.set("season", seasons[0]!);
    if (sortBy !== "relevance") params.set("sort", sortBy);
    setSearchParams(params, { replace: true });
    setPage(1);
  }, [query, filters, sortBy, setSearchParams]);

  const facets = useMemo(() => buildFacets(initialFragrances), []);

  const filterGroups = useMemo(() => {
    const countFor = (key: string, value: string): number => {
      const options: SearchOptions = {};
      (options as Record<string, string[]>)[key] = [value];
      return searchFragrances(initialFragrances, options).length;
    };

    return [
      { key: "brands", label: "Brand", options: facets.brands.map((b: string) => ({ value: b, label: b, count: countFor("brands", b) })), multiple: true },
      { key: "concentrations", label: "Concentration", options: facets.concentrations.map((c: string) => ({ value: c, label: c, count: countFor("concentrations", c) })), multiple: true },
      { key: "notes", label: "Notes", options: facets.notes.map((n: string) => ({ value: n, label: n, count: countFor("notes", n) })), multiple: true },
      { key: "accords", label: "Accords", options: facets.accords.map((a: string) => ({ value: a, label: a, count: countFor("accords", a) })), multiple: true },
      { key: "seasons", label: "Season", options: facets.seasons.map((s: string) => ({ value: s, label: s.charAt(0).toUpperCase() + s.slice(1), count: countFor("seasons", s) })), multiple: true },
      { key: "projection", label: "Projection", options: facets.projections.map((p: string) => ({ value: p, label: p, count: countFor("projection", p) })), multiple: true },
    ];
  }, [facets]);

  const filteredFragrances = useMemo(() => {
    const searchOptions: {
      query?: string;
      brands?: string[];
      concentrations?: string[];
      priceRange?: [number, number];
      notes?: string[];
      seasons?: string[];
      projection?: string[];
      longevityMin?: number;
    } = { query };

    const brands = getFilter('brands');
    if (brands.length > 0) searchOptions.brands = brands;

    const concentrations = getFilter('concentrations');
    if (concentrations.length > 0) searchOptions.concentrations = concentrations;

    if (priceRange[1] < 50000) searchOptions.priceRange = priceRange;

    const notes = getFilter('notes');
    if (notes.length > 0) searchOptions.notes = notes;

    const seasons = getFilter('seasons');
    if (seasons.length > 0) searchOptions.seasons = seasons;

    const projection = getFilter('projection');
    if (projection.length > 0) searchOptions.projection = projection;

    if (longevityMin > 0) searchOptions.longevityMin = longevityMin;

    return searchFragrances(initialFragrances, searchOptions);
  }, [query, filters, priceRange, longevityMin]);

  const sortedFragrances = useMemo(() => {
    const arr = [...filteredFragrances];
    switch (sortBy) {
      case "name":
        return arr.sort((a, b) => a.name.localeCompare(b.name));
      case "brand":
        return arr.sort((a, b) => a.brand.localeCompare(b.brand));
      case "year":
        return arr.sort((a, b) => (b.year || 0) - (a.year || 0));
      case "rating":
        return arr.sort((a, b) => (b.communityRating || 0) - (a.communityRating || 0));
      case "price":
        return arr.sort((a, b) => a.pricing.priceRange.min - b.pricing.priceRange.min);
      case "longevity":
        return arr.sort((a, b) => b.longevity.hours - a.longevity.hours);
      case "added":
        return arr.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      default:
        return arr;
    }
  }, [filteredFragrances, sortBy]);

  const totalPages = Math.ceil(sortedFragrances.length / PER_PAGE);
  const paginatedFragrances = sortedFragrances.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const hasActiveFilters = Object.values(filters).some((v) => Array.isArray(v) && v.length > 0) || priceRange[1] < 50000 || longevityMin > 0;

  const clearAllFilters = () => {
    setFilters({
      brands: [],
      concentrations: [],
      notes: [],
      accords: [],
      seasons: [],
      projection: [],
    });
    setPriceRange([0, 50000]);
    setLongevityMin(0);
    setQuery("");
  };

  const handleFiltersChange = (newFilters: Record<string, string[]>) => {
    setFilters(newFilters);
  };

  return (
    <div className="min-h-screen bg-paper">
      {/* Search Header */}
      <header className="sticky top-16 z-30 bg-paper/95 backdrop-blur supports-[backdrop-filter]:bg-paper/80 border-b border-ash-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4">
          <SearchInput
            value={query}
            onChange={setQuery}
            onSubmit={() => setPage(1)}
            placeholder='Search fragrances... (try "vanilla tobacco winter")'
            className="max-w-2xl"
          />
        </div>

        {/* Active Filter Chips */}
        {(hasActiveFilters || query) && (
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-3 border-t border-ash-100">
            <div className="flex flex-wrap items-center gap-2">
              {query && (
                <Chip
                  variant="accent"
                  removable
                  onRemove={() => setQuery("")}
                  className="font-mono text-[var(--text-mono-small)]"
                >
                  <Search className="w-3 h-3 mr-1" />
                  "{query}"
                </Chip>
              )}
              {getFilter('brands').map((b) => (
                <Chip key={b} variant="default" removable onRemove={() => handleFiltersChange({ ...filters, brands: getFilter('brands').filter(v => v !== b) })} className="font-mono text-[var(--text-mono-small)]">
                  {b}
                </Chip>
              ))}
              {getFilter('concentrations').map((c) => (
                <Chip key={c} variant="info" removable onRemove={() => handleFiltersChange({ ...filters, concentrations: getFilter('concentrations').filter(v => v !== c) })} className="font-mono text-[var(--text-mono-small)]">
                  {c}
                </Chip>
              ))}
              {getFilter('notes').map((n) => (
                <Chip key={n} variant="success" removable onRemove={() => handleFiltersChange({ ...filters, notes: getFilter('notes').filter(v => v !== n) })} className="font-mono text-[var(--text-mono-small)]">
                  {n}
                </Chip>
              ))}
              {getFilter('seasons').map((s) => (
                <Chip key={s} variant="warning" removable onRemove={() => handleFiltersChange({ ...filters, seasons: getFilter('seasons').filter(v => v !== s) })} className="font-mono text-[var(--text-mono-small)] capitalize">
                  {s}
                </Chip>
              ))}
              {hasActiveFilters && (
                <MagneticButton variant="ghost" size="sm" onClick={clearAllFilters} className="font-mono text-[var(--text-mono-small)]">
                  <X className="w-3 h-3 mr-1" />
                  Clear all
                </MagneticButton>
              )}
            </div>
          </div>
        )}

        {/* Mobile Filter Toggle */}
        <div className="lg:hidden px-4 py-3 border-t border-ash-100">
          <MagneticButton
            variant="secondary"
            className="w-full min-h-[44px] justify-between"
            onClick={() => setMobileFilterOpen(!mobileFilterOpen)}
          >
            <span className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4" />
              Filters
              {hasActiveFilters && (
                <span className="px-2 py-1 bg-gold-100 text-gold-700 rounded-full font-mono text-[var(--text-mono-small)]">
                  {Object.values(filters).reduce((acc, v) => acc + (Array.isArray(v) ? v.length : 0), 0) + (priceRange[1] < 50000 ? 1 : 0) + (longevityMin > 0 ? 1 : 0)}
                </span>
              )}
            </span>
            {mobileFilterOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </MagneticButton>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Desktop Sidebar Filters */}
          <aside className="lg:w-64 flex-shrink-0 hidden lg:block">
            <FilterPanel
              filters={filters}
              onFiltersChange={handleFiltersChange}
              groups={filterGroups}
              className="sticky top-24"
            />
          </aside>

          {/* Mobile Filter Sheet */}
          {mobileFilterOpen && (
            <div className="fixed inset-0 z-50 lg:hidden">
              <div className="absolute inset-0 bg-ink/50 backdrop-blur-sm" onClick={() => setMobileFilterOpen(false)} />
              <div className="absolute right-0 top-0 bottom-0 w-full max-w-sm bg-paper shadow-xl overflow-y-auto p-6 animate-atelier-reveal">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="editorial-serif text-xl text-ink">Filters</h2>
                  <MagneticButton variant="ghost" size="sm" onClick={() => setMobileFilterOpen(false)} className="touch-target">
                    <X className="w-5 h-5" />
                  </MagneticButton>
                </div>
                <FilterPanel
                  filters={filters}
                  onFiltersChange={handleFiltersChange}
                  groups={filterGroups}
                />
              </div>
            </div>
          )}

          {/* Results Area */}
          <div className="flex-1 min-w-0">
            {/* Results Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
              <div>
                <p className="font-mono text-[var(--text-mono-small)] text-ash-500">
                  {sortedFragrances.length} result{sortedFragrances.length !== 1 ? "s" : ""}
                  {query && <span className="text-ink ml-1">for "{query}"</span>}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  className="px-3 py-2 bg-surface border border-ash-200 rounded-lg font-mono text-[var(--text-mono-small)] focus-luxury"
                  aria-label="Sort by"
                >
                  <option value="relevance">Relevance</option>
                  <option value="name">Name A–Z</option>
                  <option value="brand">Brand A–Z</option>
                  <option value="year">Newest First</option>
                  <option value="rating">Highest Rated</option>
                  <option value="price">Price Low–High</option>
                  <option value="longevity">Longest Lasting</option>
                  <option value="added">Recently Added</option>
                </select>
                <div className="flex items-center gap-1 border border-ash-200 rounded-lg overflow-hidden">
                  <button
                    onClick={() => setViewMode("grid")}
                    className={clsx("p-2 transition-colors", viewMode === "grid" ? "bg-ink text-paper" : "text-ash-500 hover:text-ink")}
                    aria-label="Grid view"
                    aria-pressed={viewMode === "grid"}
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
                  </button>
                  <button
                    onClick={() => setViewMode("list")}
                    className={clsx("p-2 transition-colors", viewMode === "list" ? "bg-ink text-paper" : "text-ash-500 hover:text-ink")}
                    aria-label="List view"
                    aria-pressed={viewMode === "list"}
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
                  </button>
                </div>
              </div>
            </div>

            {/* Results Grid */}
            {sortedFragrances.length === 0 ? (
              <PaperSurface className="p-12 sm:p-16 lg:p-24 text-center animate-atelier-reveal">
                <div className="mx-auto max-w-md">
                  <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-ash-100 flex items-center justify-center" aria-hidden="true">
                    <Search className="w-10 h-10 text-ash-400" />
                  </div>
                  <h2 className="editorial-serif text-2xl sm:text-3xl text-ink mb-3">No Matches Found</h2>
                  <p className="text-ash-600 mb-6 leading-relaxed">
                    Try broader search terms, adjust your filters, or explore our curated collections.
                  </p>
                  <MagneticButton variant="primary" onClick={clearAllFilters}>
                    Clear All Filters
                    <X className="w-4 h-4 ml-2" />
                  </MagneticButton>
                </div>
              </PaperSurface>
            ) : (
              <>
                <div className={clsx("gap-6", viewMode === "grid" ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" : "space-y-4")}>
                  {paginatedFragrances.map((fragrance, index) => (
                    <FeaturedCard
                      key={fragrance.id}
                      fragrance={fragrance}
                      variant={viewMode === "list" ? "compact" : "default"}
                      className="animate-atelier-reveal"
                      style={{ animationDelay: `${Math.min(index, 20) * 50}ms` } as React.CSSProperties}
                    />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <nav className="mt-10 flex items-center justify-center gap-2" aria-label="Pagination">
                    <MagneticButton
                      variant="secondary"
                      size="sm"
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page === 1}
                      aria-label="Previous page"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </MagneticButton>
                    {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                      let pageNum: number;
                      if (totalPages <= 5) pageNum = i + 1;
                      else if (page <= 3) pageNum = i + 1;
                      else if (page >= totalPages - 2) pageNum = totalPages - 4 + i;
                      else pageNum = page - 2 + i;
                      return (
                        <MagneticButton
                          key={pageNum}
                          variant={page === pageNum ? "primary" : "ghost"}
                          size="sm"
                          onClick={() => setPage(pageNum)}
                          aria-label={`Page ${pageNum}`}
                          aria-current={page === pageNum ? "page" : undefined}
                        >
                          {pageNum}
                        </MagneticButton>
                      );
                    })}
                    <MagneticButton
                      variant="secondary"
                      size="sm"
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      disabled={page === totalPages}
                      aria-label="Next page"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </MagneticButton>
                  </nav>
                )}
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}