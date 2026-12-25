import { useState, useMemo } from "react";
import { Download, Upload, Plus, Trash2, Edit, Heart, CheckCircle, Package, Tag, X, Database, Check } from "lucide-react";
import { clsx } from "clsx";
import { useNavigate } from "@/router";
import { initialFragrances } from "@data/initialFragrances";
import { MagneticButton } from "@components/ui/MagneticButton";
import { PaperSurface } from "@components/ui/PaperSurface";
import { Chip } from "@components/ui/Chip";
import { Modal } from "@components/ui/Modal";
import { SearchInput } from "@components/ui/SearchInput";
import { ImageFallback } from "@components/ui/ImageFallback";
import { exportCollectionToCsv, exportCollectionJson, downloadCsv, downloadJson } from "@utils/export";
import { formatPrice } from "@utils/format";
import { accentVariants } from "@design/tokens";
import { getStatusLabel, getStatusChipVariant } from "@utils/fragranceHelpers";
import { useLocalStorage } from "@hooks/useLocalStorage";
import { useHaptics } from "@hooks/useHaptics";
import type { CollectionEntry, CollectionStatus, FragranceEntry, RetailerId } from "@typeDefs/fragrance";

const STATUS_OPTIONS: { value: CollectionStatus; label: string; icon: React.ReactNode; description: string }[] = [
  { value: "owned", label: "Owned", icon: <Package className="w-4 h-4" />, description: "Full bottle in collection" },
  { value: "tested", label: "Tested", icon: <CheckCircle className="w-4 h-4" />, description: "Tried in store" },
  { value: "sampled", label: "Sampled", icon: <Tag className="w-4 h-4" />, description: "Have a sample/decant" },
  { value: "wishlist", label: "Wishlist", icon: <Heart className="w-4 h-4" />, description: "Want to try/buy" },
];

const SORT_OPTIONS = [
  { value: "added", label: "Recently Added" },
  { value: "name", label: "Name A–Z" },
  { value: "brand", label: "Brand A–Z" },
  { value: "year", label: "Newest First" },
  { value: "rating", label: "Highest Rated" },
  { value: "price", label: "Price Paid" },
] as const;

type SortBy = typeof SORT_OPTIONS[number]["value"];

export function CollectionPage() {
  const navigate = useNavigate();
  const { trigger: triggerHaptic } = useHaptics();
  const [collection, setCollection] = useLocalStorage<CollectionEntry[]>("fragpedia-collection", []);
  const [activeTab, setActiveTab] = useState<CollectionStatus | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortBy>("added");
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingEntry, setEditingEntry] = useState<CollectionEntry | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [selectedEntries, setSelectedEntries] = useState<string[]>([]);
  const [bulkAction, setBulkAction] = useState<CollectionStatus | "delete" | null>(null);
  const [showBulkConfirm, setShowBulkConfirm] = useState(false);

  const filteredCollection = useMemo(() => {
    let result = activeTab === "all" ? collection : collection.filter((e) => e.status === activeTab);

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (e) =>
          e.fragrance.name.toLowerCase().includes(q) ||
          e.fragrance.brand.toLowerCase().includes(q) ||
          (e.notes || "").toLowerCase().includes(q)
      );
    }

    switch (sortBy) {
      case "name":
        return result.sort((a, b) => a.fragrance.name.localeCompare(b.fragrance.name));
      case "brand":
        return result.sort((a, b) => a.fragrance.brand.localeCompare(b.fragrance.brand));
      case "year":
        return result.sort((a, b) => (b.fragrance.year || 0) - (a.fragrance.year || 0));
      case "rating":
        return result.sort((a, b) => (b.rating || 0) - (a.rating || 0));
      case "price":
        return result.sort((a, b) => (b.pricePaid || 0) - (a.pricePaid || 0));
      default:
        return result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }
  }, [collection, activeTab, searchQuery, sortBy]);

  const stats = useMemo(() => {
    const owned = collection.filter((e) => e.status === "owned");
    const totalValue = owned.reduce((sum, e) => sum + (e.pricePaid || 0), 0);
    const totalBottles = owned.reduce((sum, e) => sum + (e.sizeMl || 0), 0);
    const brands = new Set(owned.map((e) => e.fragrance.brand)).size;
    return { totalValue, totalBottles, brands, count: collection.length };
  }, [collection]);

  const handleAddToCollection = (fragrance: FragranceEntry, status: CollectionStatus, data?: Partial<CollectionEntry>) => {
    const newEntry: CollectionEntry = {
      id: `col-${Date.now()}`,
      fragranceId: fragrance.id,
      fragrance,
      status,
      rating: data?.rating || 0,
      notes: data?.notes || "",
      ...(data?.purchaseDate && { purchaseDate: data.purchaseDate }),
      pricePaid: data?.pricePaid || 0,
      retailer: data?.retailer || "perfume_network",
      sizeMl: data?.sizeMl || 50,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setCollection((prev) => [...prev.filter((e) => e.fragranceId !== fragrance.id), newEntry]);
    setShowAddModal(false);
    triggerHaptic("success");
  };

  const handleUpdateEntry = (entry: CollectionEntry, updates: Partial<CollectionEntry>) => {
    const updated = { ...entry, ...updates, updatedAt: new Date().toISOString() };
    setCollection((prev) => prev.map((e) => (e.id === entry.id ? updated : e)));
    setEditingEntry(null);
    triggerHaptic("select");
  };

  const handleDeleteEntry = (id: string) => {
    setCollection((prev) => prev.filter((e) => e.id !== id));
    setSelectedEntries((prev) => prev.filter((e) => e !== id));
    triggerHaptic("tap");
  };

  const handleBulkAction = () => {
    if (!bulkAction || selectedEntries.length === 0) return;
    if (bulkAction === "delete") {
      setCollection((prev) => prev.filter((e) => !selectedEntries.includes(e.id)));
    } else {
      setCollection((prev) =>
        prev.map((e) => (selectedEntries.includes(e.id) ? { ...e, status: bulkAction, updatedAt: new Date().toISOString() } : e))
      );
    }
    setSelectedEntries([]);
    setBulkAction(null);
    setShowBulkConfirm(false);
    triggerHaptic("success");
  };

  const handleExportCsv = () => {
    const csv = exportCollectionToCsv(filteredCollection);
    downloadCsv(csv, `fragpedia-collection-${new Date().toISOString().split("T")[0]}.csv`);
    triggerHaptic("success");
  };

  const handleExportJson = () => {
    const json = exportCollectionJson(filteredCollection);
    downloadJson(json, `fragpedia-collection-${new Date().toISOString().split("T")[0]}.json`);
    triggerHaptic("success");
  };

  const handleImportJson = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        if (Array.isArray(data)) {
          const validEntries = data.filter(
            (entry): entry is CollectionEntry =>
              entry &&
              typeof entry === "object" &&
              "fragranceId" in entry &&
              "fragrance" in entry &&
              "status" in entry
          );
          setCollection((prev) => {
            const existingIds = new Set(prev.map((e) => e.id));
            const newEntries = validEntries.filter((e) => !existingIds.has(e.id));
            return [...prev, ...newEntries];
          });
          triggerHaptic("success");
        }
      } catch {
        triggerHaptic("error");
      }
    };
    reader.readAsText(file);
  };

  const toggleSelectEntry = (id: string) => {
    setSelectedEntries((prev) => (prev.includes(id) ? prev.filter((e) => e !== id) : [...prev, id]));
    triggerHaptic("tap");
  };

  return (
    <div className="min-h-screen bg-paper">
      <header className="sticky top-16 z-30 bg-paper/95 backdrop-blur supports-[backdrop-filter]:bg-paper/80 border-b border-ash-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="editorial-serif text-3xl sm:text-4xl text-ink">My Collection</h1>
              <p className="mt-1 text-ash-600 font-mono text-[var(--text-mono-small)]">
                {collection.length} fragrance{collection.length !== 1 ? "s" : ""} • {stats.brands} brand{stats.brands !== 1 ? "s" : ""} • {stats.totalBottles}ml total
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <MagneticButton variant="secondary" size="sm" onClick={handleExportCsv}>
                <Download className="w-4 h-4 mr-1" />
                Export CSV
              </MagneticButton>
              <MagneticButton variant="secondary" size="sm" onClick={handleExportJson}>
                <Database className="w-4 h-4 mr-1" />
                Export JSON
              </MagneticButton>
              <label className="relative">
                <input
                  type="file"
                  accept=".json"
                  className="sr-only"
                  onChange={(e) => e.target.files?.[0] && handleImportJson(e.target.files[0])}
                />
                <MagneticButton variant="secondary" size="sm">
                  <Upload className="w-4 h-4 mr-1" />
                  Import JSON
                </MagneticButton>
              </label>
              <MagneticButton variant="primary" onClick={() => setShowAddModal(true)}>
                <Plus className="w-4 h-4 mr-1" />
                Add Fragrance
              </MagneticButton>
            </div>
          </div>

          {/* Stats Bar */}
          <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
            <PaperSurface className="p-4 text-center">
              <p className="font-mono text-2xl text-ink">{collection.length}</p>
              <p className="font-mono text-[var(--text-mono-small)] text-ash-500">Total Entries</p>
            </PaperSurface>
            <PaperSurface className="p-4 text-center">
              <p className="font-mono text-2xl text-ink">{stats.brands}</p>
              <p className="font-mono text-[var(--text-mono-small)] text-ash-500">Unique Brands</p>
            </PaperSurface>
            <PaperSurface className="p-4 text-center">
              <p className="font-mono text-2xl text-ink">{stats.totalBottles}ml</p>
              <p className="font-mono text-[var(--text-mono-small)] text-ash-500">Total Volume</p>
            </PaperSurface>
            <PaperSurface className="p-4 text-center">
              <p className="font-mono text-2xl text-ink" style={{ color: "var(--color-gold-600)" }}>
                ₹{formatPrice(stats.totalValue).replace("₹", "").replace(",", "")}
              </p>
              <p className="font-mono text-[var(--text-mono-small)] text-ash-500">Collection Value</p>
            </PaperSurface>
          </div>
        </div>

        {/* Status Tabs */}
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-4">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Collection status">
            {["all", ...STATUS_OPTIONS.map((s) => s.value)].map((status) => (
              <button
                key={status}
                role="tab"
                aria-selected={activeTab === status}
                aria-controls={`panel-${status}`}
                id={`tab-${status}`}
                onClick={() => setActiveTab(status as typeof activeTab)}
                className={clsx(
                  "px-4 py-2 rounded-lg font-mono text-[var(--text-mono-small)] transition-all",
                  activeTab === status
                    ? "bg-ink text-paper shadow-sm"
                    : "text-ash-600 hover:text-ink hover:bg-ash-100"
                )}
              >
                {status === "all" ? (
                  <>
                    <Database className="w-4 h-4 inline mr-1" />
                    All
                    <span className="ml-2 px-2 py-1 bg-ash-200 rounded-full">{collection.length}</span>
                  </>
                ) : (
                  <>
                    {STATUS_OPTIONS.find((s) => s.value === status)?.icon}
                    <span className="capitalize ml-1">{status}</span>
                    <span className="ml-2 px-2 py-1 bg-ash-200 rounded-full">
                      {collection.filter((e) => e.status === status).length}
                    </span>
                  </>
                )}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {/* Search & Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search your collection..."
            className="max-w-xs sm:max-w-md"
          />
          <div className="flex items-center gap-3">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortBy)}
              className="px-3 py-2 bg-surface border border-ash-200 rounded-lg font-mono text-[var(--text-mono-small)] focus-luxury"
              aria-label="Sort by"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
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

        {/* Bulk Action Bar */}
        {selectedEntries.length > 0 && (
          <PaperSurface className="mb-6 p-4 bg-gold-50 border border-gold-200 animate-atelier-reveal">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center gap-4">
                <span className="font-mono text-[var(--text-mono-small)] text-gold-800">
                  {selectedEntries.length} selected
                </span>
                <select
                  value={bulkAction || ""}
                  onChange={(e) => setBulkAction(e.target.value as CollectionStatus | "delete" | null)}
                  className="px-3 py-2 bg-surface border border-gold-300 rounded-lg font-mono text-[var(--text-mono-small)] focus-luxury text-gold-800"
                  aria-label="Bulk action"
                >
                  <option value="">Bulk action...</option>
                  <option value="delete">🗑️ Delete</option>
                  <option value="owned">📦 Mark Owned</option>
                  <option value="tested">✓ Mark Tested</option>
                  <option value="sampled">🏷️ Mark Sampled</option>
                  <option value="wishlist">♥ Move to Wishlist</option>
                </select>
                {bulkAction && (
                  <MagneticButton variant="primary" size="sm" onClick={() => setShowBulkConfirm(true)}>
                    Apply
                  </MagneticButton>
                )}
              </div>
              <MagneticButton variant="ghost" size="sm" onClick={() => setSelectedEntries([])}>
                <X className="w-4 h-4 mr-1" />
                Clear Selection
              </MagneticButton>
            </div>
          </PaperSurface>
        )}

        {/* Collection Grid */}
        {filteredCollection.length === 0 ? (
          <PaperSurface className="p-12 sm:p-16 lg:p-24 text-center animate-atelier-reveal">
            <div className="mx-auto max-w-md">
              <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-ash-100 flex items-center justify-center" aria-hidden="true">
                <Package className="w-10 h-10 text-ash-400" />
              </div>
              <h2 className="editorial-serif text-2xl sm:text-3xl text-ink mb-3">
                {activeTab === "all" ? "Your Collection is Empty" : `No ${activeTab} Fragrances`}
              </h2>
              <p className="text-ash-600 mb-6 leading-relaxed">
                {activeTab === "all"
                  ? "Start building your fragrance collection by adding your first bottle."
                  : `You haven't added any ${activeTab} fragrances yet.`}
              </p>
              <MagneticButton variant="primary" onClick={() => setShowAddModal(true)}>
                <Plus className="w-4 h-4 mr-1" />
                Add Fragrance
              </MagneticButton>
            </div>
          </PaperSurface>
        ) : (
          <>
            <div className={clsx("gap-6", viewMode === "grid" ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" : "space-y-4")}>
              {filteredCollection.map((entry, index) => (
                <div
                  key={entry.id}
                  className={clsx("animate-atelier-reveal relative rounded-xl border border-ash-200 bg-surface p-6", selectedEntries.includes(entry.id) && "ring-2 ring-gold-400", viewMode === "grid" ? "" : "flex items-center gap-4")}
                  style={{
                    animationDelay: `${Math.min(index, 20) * 50}ms`,
                    "--accent-color": accentVariants(entry.fragrance.id).base,
                  } as React.CSSProperties}
                  onClick={() => navigate(`/fragrance/${entry.fragrance.slug}`)}
                  tabIndex={0}
                  role="button"
                  onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); navigate(`/fragrance/${entry.fragrance.slug}`); } }}
                >
                  {selectedEntries.length > 0 && (
                    <div className="absolute top-2 left-2 z-10">
                      <input
                        type="checkbox"
                        checked={selectedEntries.includes(entry.id)}
                        onChange={() => toggleSelectEntry(entry.id)}
                        onClick={(e) => e.stopPropagation()}
                        className="w-5 h-5 rounded border-ash-300 text-gold-500 focus:ring-gold-500 focus:ring-2 cursor-pointer"
                        aria-label="Select for bulk action"
                      />
                    </div>
                  )}
                  {viewMode === "grid" ? (
                    <>
                      <ImageFallback src={entry.fragrance.images.bottle} alt="" className="w-full aspect-[3/4] rounded-lg inline-block mb-4" placeholderClassName="w-full aspect-[3/4] rounded-lg flex flex-col items-center justify-center" />
                      <div className="space-y-2">
                        <p className="font-mono text-[var(--text-mono-small)] text-gold-600 tracking-tight capitalize">{entry.fragrance.brand}</p>
                        <h3 className="font-display text-lg text-ink line-clamp-1">{entry.fragrance.name}</h3>
                        <div className="flex flex-wrap gap-2">
                          <Chip label={entry.fragrance.concentration} variant="default" size="sm" className="text-[var(--text-mono-small)]" />
                          {entry.fragrance.longevity.projection && (
                            <Chip label={entry.fragrance.longevity.projection} variant="info" size="sm" className="text-[var(--text-mono-small)]" />
                          )}
                          <Chip label={getStatusLabel(entry.status)} variant={getStatusChipVariant(entry.status)} size="sm" className="text-[var(--text-mono-small)]" />
                        </div>
                        <div className="flex items-center justify-between pt-2 border-t border-ash-200">
                          <div>
                            <p className="font-mono text-xl text-ink">{formatPrice(entry.fragrance.pricing.priceRange.min)}</p>
                            <p className="font-mono text-[var(--text-mono-small)] text-ash-500">/100ml</p>
                          </div>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="flex items-center gap-4 flex-1 min-w-0">
                      <ImageFallback src={entry.fragrance.images.bottle} alt="" className="w-16 h-16 rounded-lg flex-shrink-0 inline-block" placeholderClassName="w-16 h-16 rounded-lg flex flex-col items-center justify-center" />
                      <div className="flex-1 min-w-0">
                        <p className="font-mono text-[var(--text-mono-small)] text-gold-600 tracking-tight capitalize">{entry.fragrance.brand}</p>
                        <h3 className="font-display text-lg text-ink line-clamp-1">{entry.fragrance.name}</h3>
                        <div className="flex flex-wrap gap-2 mt-2">
                          <Chip label={entry.fragrance.concentration} variant="default" size="sm" className="text-[var(--text-mono-small)]" />
                          {entry.fragrance.longevity.projection && (
                            <Chip label={entry.fragrance.longevity.projection} variant="info" size="sm" className="text-[var(--text-mono-small)]" />
                          )}
                          <Chip label={getStatusLabel(entry.status)} variant={getStatusChipVariant(entry.status)} size="sm" className="text-[var(--text-mono-small)]" />
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-ash-500">
                        <p className="font-mono text-xl text-ink">{formatPrice(entry.fragrance.pricing.priceRange.min)}</p>
                        <p className="font-mono text-[var(--text-mono-small)] text-ash-500">/100ml</p>
                      </div>
                    </div>
                  )}
                  <div className="absolute top-2 right-2 z-10 flex gap-1">
                    <button
                      onClick={(e) => { e.stopPropagation(); setEditingEntry(entry); }}
                      className="p-2 bg-paper/90 rounded-lg text-ash-500 hover:text-ink hover:bg-paper transition-colors"
                      aria-label="Edit entry"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDeleteEntry(entry.id); }}
                      className="p-2 bg-paper/90 rounded-lg text-ash-500 hover:text-red-500 hover:bg-paper transition-colors"
                      aria-label="Remove from collection"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </main>

      {/* Add Fragrance Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        size="lg"
        title="Add to Collection"
        description="Search for a fragrance and choose a status"
      >
        <div className="space-y-6 max-h-[70vh] overflow-y-auto">
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search fragrances to add..."
            autoFocus
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-h-96 overflow-y-auto">
            {initialFragrances
              .filter((f) =>
                f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                f.brand.toLowerCase().includes(searchQuery.toLowerCase())
              )
              .slice(0, 20)
              .map((fragrance) => {
                const variants = accentVariants(fragrance.id);
                const alreadyInCollection = collection.some((e) => e.fragranceId === fragrance.id);
                return (
                  <button
                    key={fragrance.id}
                    type="button"
                    className={clsx("p-4 flex items-center gap-4 w-full text-left transition-all rounded-xl border border-ash-200", alreadyInCollection ? "opacity-50 bg-ash-50" : "hover:shadow-lg hover:border-gold-300")}
                    style={{ "--accent-color": variants.base } as React.CSSProperties}
                    onClick={() => !alreadyInCollection && (setShowAddModal(false), handleAddToCollection(fragrance, "wishlist"))}
                    disabled={alreadyInCollection}
                    aria-disabled={alreadyInCollection}
                  >
                    <ImageFallback src={fragrance.images.bottle} alt="" className="w-16 h-16 rounded-lg inline-block" placeholderClassName="w-16 h-16 rounded-lg flex flex-col items-center justify-center" />
                    <div className="flex-1 min-w-0">
                      <p className="font-mono text-[var(--text-mono-small)] text-ash-500 truncate">{fragrance.brand}</p>
                      <h3 className="font-display text-sm text-ink truncate">{fragrance.name}</h3>
                      {alreadyInCollection && (
                        <span className="font-mono text-[var(--text-mono-small)] text-gold-600 mt-1 inline-block">Already in collection</span>
                      )}
                    </div>
                    {!alreadyInCollection && (
                      <div className="flex flex-col gap-1">
                        {STATUS_OPTIONS.map((s) => (
                          <button
                            key={s.value}
                            type="button"
                            onClick={(e) => { e.stopPropagation(); handleAddToCollection(fragrance, s.value); }}
                            className="px-2 py-1 text-xs rounded font-mono text-[var(--text-mono-small)] text-ash-600 hover:bg-gold-100 hover:text-gold-700 transition-colors"
                          >
                            {s.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </button>
                );
              })}
          </div>
          {searchQuery && initialFragrances.every((f) => !f.name.toLowerCase().includes(searchQuery.toLowerCase()) && !f.brand.toLowerCase().includes(searchQuery.toLowerCase())) && (
            <p className="text-center text-ash-500 font-mono text-[var(--text-mono-small)]">No fragrances found matching "{searchQuery}"</p>
          )}
        </div>
      </Modal>

      {/* Edit Entry Modal */}
      <Modal
        isOpen={!!editingEntry}
        onClose={() => setEditingEntry(null)}
        size="md"
        title="Edit Collection Entry"
        description={editingEntry?.fragrance.name || "Unknown Fragrance"}
      >
        {editingEntry && (
          <div className="space-y-6" style={{ "--accent-color": accentVariants(editingEntry.fragrance.id).base } as React.CSSProperties}>
            <div>
              <label className="block font-mono text-[var(--text-mono-small)] text-ash-600 mb-3">Status</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {STATUS_OPTIONS.map((s) => (
                  <button
                    key={s.value}
                    type="button"
                    onClick={() => handleUpdateEntry(editingEntry, { status: s.value })}
                    className={clsx(
                      "p-4 rounded-xl border-2 transition-all text-center focus-luxury",
                      editingEntry.status === s.value
                        ? "border-ink bg-ink/5"
                        : "border-ash-200 hover:border-gold-300 hover:bg-gold-50"
                    )}
                  >
                    <div className="font-mono text-sm capitalize mb-1">{s.label}</div>
                    <div className="font-mono text-[var(--text-mono-small)] text-ash-500">{s.description}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-[var(--text-mono-small)] text-ash-600 mb-2">Rating (1-5)</label>
                <input
                  type="number"
                  min="0"
                  max="5"
                  step="0.5"
                  value={editingEntry.rating || 0}
                  onChange={(e) => handleUpdateEntry(editingEntry, { rating: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-2 bg-surface border border-ash-200 rounded-lg font-mono text-[var(--text-mono)] focus-luxury"
                />
              </div>
              <div>
                <label className="block font-mono text-[var(--text-mono-small)] text-ash-600 mb-2">Size (ml)</label>
                <input
                  type="number"
                  min="1"
                  max="1000"
                  value={editingEntry.sizeMl || 50}
                  onChange={(e) => handleUpdateEntry(editingEntry, { sizeMl: parseInt(e.target.value) || 50 })}
                  className="w-full px-3 py-2 bg-surface border border-ash-200 rounded-lg font-mono text-[var(--text-mono)] focus-luxury"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-[var(--text-mono-small)] text-ash-600 mb-2">Price Paid (₹)</label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={editingEntry.pricePaid || 0}
                  onChange={(e) => handleUpdateEntry(editingEntry, { pricePaid: parseInt(e.target.value) || 0 })}
                  className="w-full px-3 py-2 bg-surface border border-ash-200 rounded-lg font-mono text-[var(--text-mono)] focus-luxury"
                />
              </div>
              <div>
                <label className="block font-mono text-[var(--text-mono-small)] text-ash-600 mb-2">Retailer</label>
                <select
                  value={editingEntry.retailer || "perfume_network"}
                  onChange={(e) => handleUpdateEntry(editingEntry, { retailer: e.target.value as RetailerId })}
                  className="w-full px-3 py-2 bg-surface border border-ash-200 rounded-lg font-mono text-[var(--text-mono-small)] focus-luxury"
                >
                  <option value="perfume_network">Perfume Network</option>
                  <option value="scentoria">Scentoria</option>
                  <option value="friday_charm">Friday Charm</option>
                  <option value="second_theory">Second Theory</option>
                  <option value="belvish">Belvish</option>
                  <option value="myntra">Myntra</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-mono text-[var(--text-mono-small)] text-ash-600 mb-2">Purchase Date</label>
              <input
                type="date"
                value={editingEntry.purchaseDate || ""}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value) {
                    handleUpdateEntry(editingEntry, { purchaseDate: value });
                  } else {
                    // Create new entry without purchaseDate
                    setCollection((prev) =>
                      prev.map((entry) =>
                        entry.id === editingEntry.id
                          ? { ...entry, updatedAt: new Date().toISOString(), purchaseDate: undefined as any }
                          : entry
                      )
                    );
                    triggerHaptic("select");
                  }
                }}
                max={new Date().toISOString().split("T")[0]}
                className="w-full px-3 py-2 bg-surface border border-ash-200 rounded-lg font-mono text-[var(--text-mono)] focus-luxury"
              />
            </div>

            <div>
              <label className="block font-mono text-[var(--text-mono-small)] text-ash-600 mb-2">Notes</label>
              <textarea
                value={editingEntry.notes}
                onChange={(e) => handleUpdateEntry(editingEntry, { notes: e.target.value })}
                rows={3}
                className="w-full px-3 py-2 bg-surface border border-ash-200 rounded-lg font-sans focus-luxury resize-y"
                placeholder="Personal notes..."
              />
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-ash-200">
              <MagneticButton variant="ghost" onClick={() => setEditingEntry(null)}>Cancel</MagneticButton>
              <MagneticButton variant="primary" onClick={() => setEditingEntry(null)}>
                <Check className="w-4 h-4 mr-1" />
                Save Changes
              </MagneticButton>
            </div>
          </div>
        )}
      </Modal>

      {/* Bulk Confirm Modal */}
      <Modal
        isOpen={showBulkConfirm}
        onClose={() => setShowBulkConfirm(false)}
        size="sm"
        title="Confirm Bulk Action"
        description={`Apply "${bulkAction}" to ${selectedEntries.length} fragrance${selectedEntries.length !== 1 ? "s" : ""}?`}
      >
        <div className="flex justify-end gap-3">
          <MagneticButton variant="ghost" onClick={() => setShowBulkConfirm(false)}>Cancel</MagneticButton>
          <MagneticButton variant={bulkAction === "delete" ? "primary" : "primary"} onClick={handleBulkAction}>
            Confirm
          </MagneticButton>
        </div>
      </Modal>
    </div>
  );
}