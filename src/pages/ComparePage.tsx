import { useState, useMemo } from "react";
import { X, ChevronDown, ChevronLeft, ChevronRight, Download, Copy, Scale, Star, Plus } from "lucide-react";
import { clsx } from "clsx";
import { initialFragrances, getFragranceById } from "@data/initialFragrances";
import { MagneticButton } from "@components/ui/MagneticButton";
import { PaperSurface } from "@components/ui/PaperSurface";
import { Chip } from "@components/ui/Chip";
import { Modal } from "@components/ui/Modal";
import { SearchInput } from "@components/ui/SearchInput";
import { ImageFallback } from "@components/ui/ImageFallback";
import { exportComparisonToCsv, downloadCsv } from "@utils/export";
import { accentVariants } from "@design/tokens";
import { useLocalStorage } from "@hooks/useLocalStorage";
import { useHaptics } from "@hooks/useHaptics";
import type { FragranceEntry } from "@typeDefs/fragrance";

const ATTRIBUTES = [
  { key: "name", label: "Name", type: "text" },
  { key: "brand", label: "Brand", type: "text" },
  { key: "concentration", label: "Concentration", type: "text" },
  { key: "year", label: "Year", type: "number" },
  { key: "gender", label: "Gender", type: "text" },
  { key: "perfumers", label: "Perfumer(s)", type: "text" },
  { key: "longevity.hours", label: "Longevity (hrs)", type: "number" },
  { key: "longevity.projection", label: "Projection", type: "text" },
  { key: "longevity.sillage", label: "Sillage", type: "text" },
  { key: "pricing.priceRange", label: "Price Range", type: "text" },
  { key: "pricing.bestValue", label: "Best Value", type: "boolean" },
  { key: "communityRating", label: "Community Rating", type: "number" },
  { key: "reviewCount", label: "Review Count", type: "number" },
  { key: "notes.top", label: "Top Notes", type: "notes" },
  { key: "notes.heart", label: "Heart Notes", type: "notes" },
  { key: "notes.base", label: "Base Notes", type: "notes" },
  { key: "accords", label: "Accords", type: "accords" },
  { key: "dna", label: "DNA Profile", type: "dna" },
] as const;

type AttributeKey = typeof ATTRIBUTES[number]["key"];

// Local search function
function searchFragrancesLocal(fragrances: FragranceEntry[], query: string): FragranceEntry[] {
  const q = query.toLowerCase();
  return fragrances.filter((f) =>
    f.name.toLowerCase().includes(q) ||
    f.brand.toLowerCase().includes(q) ||
    f.notes.top.some((n) => n.toLowerCase().includes(q)) ||
    f.notes.heart.some((n) => n.toLowerCase().includes(q)) ||
    f.notes.base.some((n) => n.toLowerCase().includes(q)) ||
    f.accords.some((a) => a.name.toLowerCase().includes(q))
  );
}

// Projection helpers
function getProjectionColor(projection: string): string {
  switch (projection) {
    case "Intimate": return "#6B7280";
    case "Moderate": return "#3B82F6";
    case "Strong": return "#F59E0B";
    case "Enormous": return "#EF4444";
    default: return "#6B7280";
  }
}


export function ComparePage() {
  const { trigger: triggerHaptic } = useHaptics();
  const [compareIds, setCompareIds] = useLocalStorage<string[]>("fragpedia-compare", []);
  const [searchQuery, setSearchQuery] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [expandedAttributes, setExpandedAttributes] = useState<AttributeKey[]>(["name", "brand", "concentration", "year", "longevity.hours", "longevity.projection", "communityRating", "notes.top", "notes.heart", "notes.base"]);

  const compareFragrances = useMemo(() => compareIds.map((id) => getFragranceById(id)).filter(Boolean) as FragranceEntry[], [compareIds]);

  const filteredFragrances = useMemo(() => {
    if (!searchQuery) return initialFragrances.slice(0, 20);
    return searchFragrancesLocal(initialFragrances, searchQuery).slice(0, 20);
  }, [searchQuery]);

  const getValue = (fragrance: FragranceEntry, key: AttributeKey): string => {
    const keys = key.split(".");
    let value: unknown = fragrance;
    for (const k of keys) {
      value = (value as Record<string, unknown>)?.[k];
    }
    if (value === undefined || value === null) return "—";
    if (Array.isArray(value)) return value.join(", ");
    if (typeof value === "object") return JSON.stringify(value);
    return String(value);
  };

  const getDisplayValue = (fragrance: FragranceEntry, key: AttributeKey): React.ReactNode => {
    const keys = key.split(".");
    let value: unknown = fragrance;
    for (const k of keys) {
      value = (value as Record<string, unknown>)?.[k];
    }

    if (key === "longevity.projection" && typeof value === "string") {
      const color = getProjectionColor(value);
      return (
        <Chip variant="accent" size="sm" className="font-mono text-[var(--text-mono-small)]" style={{ "--accent-color": color } as React.CSSProperties}>
          {value}
        </Chip>
      );
    }

    if (key === "pricing.bestValue" && typeof value === "boolean") {
      return value ? (
        <Chip variant="success" size="sm">✓ Best Value</Chip>
      ) : (
        <Chip variant="default" size="sm">Standard</Chip>
      );
    }

    if (key === "communityRating" && typeof value === "number") {
      return (
        <div className="flex items-center gap-1" style={{ color: "var(--color-gold-500)" }}>
          <Star className="w-4 h-4" fill="currentColor" />
          <span className="font-mono">{value.toFixed(1)}</span>
        </div>
      );
    }

    if ((key === "notes.top" || key === "notes.heart" || key === "notes.base") && Array.isArray(value)) {
      return (
        <div className="flex flex-wrap gap-1">
          {value.map((note: { name: string; description?: string }) => (
            <Chip key={note.name} variant="accent" size="sm" className="font-mono text-[var(--text-mono-small)]" style={{ "--accent-color": accentVariants(fragrance.id).base } as React.CSSProperties}>
              {note.name}
            </Chip>
          ))}
        </div>
      );
    }

    if (key === "accords" && Array.isArray(value)) {
      return (
        <div className="flex flex-wrap gap-1">
          {value.slice(0, 6).map((accord: string) => (
            <Chip key={accord} variant="default" size="sm" className="font-mono text-[var(--text-mono-small)]">
              {accord}
            </Chip>
          ))}
          {value.length > 6 && <Chip variant="default" size="sm" className="font-mono text-[var(--text-mono-small)]">+{value.length - 6} more</Chip>}
        </div>
      );
    }

    if (key === "dna" && typeof value === "object" && value !== null) {
      return (
        <div className="flex flex-wrap gap-1">
          {Object.entries(value as Record<string, number>)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 4)
            .map(([axis, val]) => (
              <Chip key={axis} variant="accent" size="sm" className="font-mono text-[var(--text-mono-small)]" style={{ "--accent-color": accentVariants(fragrance.id).base } as React.CSSProperties}>
                {axis} {val}%
              </Chip>
            ))}
        </div>
      );
    }

    return String(value);
  };

  const hasDifferences = (key: AttributeKey): boolean => {
    if (compareFragrances.length < 2) return false;
    const values = compareFragrances.map((f) => getValue(f, key));
    return new Set(values).size > 1;
  };

  const toggleAttribute = (key: AttributeKey) => {
    setExpandedAttributes((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
    triggerHaptic("tap");
  };

  const handleAddFragrance = (fragrance: FragranceEntry) => {
    if (compareIds.includes(fragrance.id)) return;
    if (compareIds.length >= 3) {
      setCompareIds([...compareIds.slice(1), fragrance.id]);
    } else {
      setCompareIds([...compareIds, fragrance.id]);
    }
    setShowAddModal(false);
    triggerHaptic("select");
  };

  const handleRemoveFragrance = (id: string) => {
    setCompareIds((prev) => prev.filter((x) => x !== id));
    triggerHaptic("tap");
  };

  const handleReorder = (fromIndex: number, toIndex: number) => {
    setCompareIds((prev) => {
      const next = [...prev];
      const removed = next.splice(fromIndex, 1)[0];
      if (!removed) return next;
      next.splice(toIndex, 0, removed);
      return next;
    });
    triggerHaptic("select");
  };

  const handleExportCsv = () => {
    const csv = exportComparisonToCsv(compareFragrances, ATTRIBUTES.map((a) => a.key));
    downloadCsv(csv, `fragpedia-comparison-${new Date().toISOString().split("T")[0]}.csv`);
    triggerHaptic("success");
    setShowExportModal(false);
  };

  const handleCopyComparison = () => {
    const lines = ATTRIBUTES.map((attr) => {
      const values = compareFragrances.map((f) => `${f.name}: ${getValue(f, attr.key)}`);
      return `${attr.label}: ${values.join(" | ")}`;
    });
    navigator.clipboard.writeText(lines.join("\n"));
    triggerHaptic("success");
  };

  return (
    <div className="min-h-screen bg-paper">
      <header className="sticky top-16 z-30 bg-paper/95 backdrop-blur supports-[backdrop-filter]:bg-paper/80 border-b border-ash-200">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="editorial-serif text-3xl sm:text-4xl text-ink">Compare Fragrances</h1>
              <p className="mt-1 text-ash-600 font-mono text-[var(--text-mono-small)]">
                Side-by-side comparison of up to 3 fragrances
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {compareFragrances.length > 0 && (
                <>
                  <MagneticButton variant="secondary" size="sm" onClick={handleCopyComparison}>
                    <Copy className="w-4 h-4 mr-1" />
                    Copy
                  </MagneticButton>
                  <MagneticButton variant="secondary" size="sm" onClick={() => setShowExportModal(true)}>
                    <Download className="w-4 h-4 mr-1" />
                    Export CSV
                  </MagneticButton>
                </>
              )}
              <MagneticButton variant="primary" onClick={() => setShowAddModal(true)} disabled={compareIds.length >= 3}>
                <Plus className="w-4 h-4 mr-1" />
                Add Fragrance
                {compareIds.length >= 0 && (
                  <span className="ml-2 px-2 py-1 bg-ash-100 rounded-full font-mono text-[var(--text-mono-small)]">
                    {compareIds.length}/3
                  </span>
                )}
              </MagneticButton>
            </div>
          </div>

          {/* Selected Fragrances Bar */}
          {compareFragrances.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-3">
              {compareFragrances.map((fragrance, index) => {
                const variants = accentVariants(fragrance.id);
                return (
                  <div
                    key={fragrance.id}
                    className="flex items-center gap-2 px-3 py-2 bg-surface rounded-lg border border-ash-200 group"
                    style={{ "--accent-color": variants.base } as React.CSSProperties}
                  >
                    <span className="font-mono text-[var(--text-mono-small)] text-ash-500">{index + 1}.</span>
                    <ImageFallback src={fragrance.images.bottle} alt="" className="w-8 h-8 rounded inline-block" placeholderClassName="w-8 h-8 rounded flex flex-col items-center justify-center" />
                    <div className="min-w-0">
                      <p className="font-display text-sm text-ink truncate">{fragrance.name}</p>
                      <p className="font-mono text-[var(--text-mono-small)] text-ash-500 truncate">{fragrance.brand}</p>
                    </div>
                    <button
                      onClick={() => handleRemoveFragrance(fragrance.id)}
                      className="p-1 text-ash-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                      aria-label="Remove from comparison"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    {compareFragrances.length > 1 && (
                      <div className="flex items-center gap-1">
                        {index > 0 && (
                          <button
                            onClick={() => handleReorder(index, index - 1)}
                            className="p-1 text-ash-400 hover:text-ink transition-colors"
                            aria-label="Move left"
                          >
                            <ChevronLeft className="w-4 h-4" />
                          </button>
                        )}
                        {index < compareFragrances.length - 1 && (
                          <button
                            onClick={() => handleReorder(index, index + 1)}
                            className="p-1 text-ash-400 hover:text-ink transition-colors"
                            aria-label="Move right"
                          >
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
              {compareFragrances.length < 3 && (
                <MagneticButton variant="ghost" size="sm" onClick={() => setShowAddModal(true)} className="h-12">
                  <Plus className="w-5 h-5 mr-1" />
                  Add
                </MagneticButton>
              )}
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {compareFragrances.length === 0 ? (
          <PaperSurface className="p-12 sm:p-16 lg:p-24 text-center animate-atelier-reveal">
            <div className="mx-auto max-w-md">
              <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-ash-100 flex items-center justify-center" aria-hidden="true">
                <Scale className="w-10 h-10 text-ash-400" />
              </div>
              <h2 className="editorial-serif text-2xl sm:text-3xl text-ink mb-3">No Fragrances to Compare</h2>
              <p className="text-ash-600 mb-6 leading-relaxed">
                Add up to 3 fragrances to see a detailed side-by-side comparison of notes, performance, pricing, and more.
              </p>
              <MagneticButton variant="primary" onClick={() => setShowAddModal(true)}>
                <Plus className="w-4 h-4 mr-1" />
                Add First Fragrance
              </MagneticButton>
            </div>
          </PaperSurface>
        ) : (
          <>
            {/* Comparison Table */}
            <div className="overflow-x-auto">
              <PaperSurface className="min-w-max">
                <table className="w-full" role="table">
                  <thead>
                    <tr className="border-b border-ash-200 bg-ash-50">
                      <th className="w-48 px-4 py-3 text-left font-mono text-[var(--text-mono-small)] text-ash-500 tracking-tight sticky left-0 bg-ash-50 z-10">
                        Attribute
                      </th>
                      {compareFragrances.map((fragrance, index) => {
                        const variants = accentVariants(fragrance.id);
                        return (
                          <th key={fragrance.id} className="w-[280px] px-4 py-3 text-left relative sticky" style={{ left: `${48 + index * 280}px` }} aria-label={fragrance.name}>
                            <div className="flex items-center gap-2" style={{ "--accent-color": variants.base } as React.CSSProperties}>
                              <ImageFallback src={fragrance.images.bottle} alt="" className="w-10 h-10 rounded inline-block" placeholderClassName="w-10 h-10 rounded flex flex-col items-center justify-center" />
                              <div className="min-w-0">
                                <p className="font-display text-sm text-ink truncate">{fragrance.name}</p>
                                <p className="font-mono text-[var(--text-mono-small)] text-ash-500 truncate">{fragrance.brand}</p>
                              </div>
                              <button
                                onClick={() => handleRemoveFragrance(fragrance.id)}
                                className="absolute top-2 right-2 p-1 text-ash-400 hover:text-red-500 transition-colors"
                                aria-label={`Remove ${fragrance.name}`}
                              >
                                <X className="w-4 h-4" />
                              </button>
                            </div>
                          </th>
                        );
                      })}
                    </tr>
                  </thead>
                  <tbody>
                    {ATTRIBUTES.map((attr) => {
                      const isExpanded = expandedAttributes.includes(attr.key);
                      const different = hasDifferences(attr.key);
                      return (
                        <tr key={attr.key} className={clsx("border-b border-ash-100 hover:bg-ash-50/50", different && "bg-gold-50/30")}>
                          <td className="w-48 px-4 py-3 font-mono text-[var(--text-mono-small)] text-ash-600 sticky left-0 bg-paper z-10 relative">
                            <button
                              onClick={() => toggleAttribute(attr.key)}
                              className="flex items-center gap-2 w-full text-left hover:text-ink transition-colors"
                              aria-expanded={isExpanded}
                              aria-controls={`attr-${attr.key}`}
                            >
                              {different && <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: "var(--color-gold-500)" }} aria-hidden="true" />}
                              <span>{attr.label}</span>
                              <ChevronDown className={clsx("w-4 h-4 text-ash-400 transition-transform", isExpanded && "rotate-180")} />
                            </button>
                          </td>
                          {compareFragrances.map((fragrance, index) => {
                            const variants = accentVariants(fragrance.id);
                            return (
                              <td key={`${fragrance.id}-${attr.key}`} className="w-[280px] px-4 py-3 sticky" style={{ left: `${48 + index * 280}px` }}>
                                <div
                                  id={`attr-${attr.key}-${fragrance.id}`}
                                  className={clsx("transition-all duration-300 overflow-hidden", isExpanded ? "max-h-64 opacity-100" : "max-h-0 opacity-0")}
                                  style={{ "--accent-color": variants.base } as React.CSSProperties}
                                >
                                  {getDisplayValue(fragrance, attr.key)}
                                </div>
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </PaperSurface>
            </div>

            {/* Legend */}
            <PaperSurface className="mt-6 p-4">
              <div className="flex flex-wrap items-center gap-4">
                <span className="font-mono text-[var(--text-mono-small)] text-ash-500">Legend:</span>
                <div className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: "var(--color-gold-500)" }} />
                  <span className="font-mono text-[var(--text-mono-small)] text-ash-600">Different values</span>
                </div>
                <div className="flex items-center gap-1">
                  <Chip variant="success" size="sm">Best Value</Chip>
                </div>
                <div className="flex items-center gap-1">
                  <Star className="w-3 h-3" style={{ color: "var(--color-gold-500)" }} fill="currentColor" />
                  <span className="font-mono text-[var(--text-mono-small)] text-ash-600">Community Rating</span>
                </div>
              </div>
            </PaperSurface>
          </>
        )}
      </main>

      {/* Add Fragrance Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        size="lg"
        title="Add Fragrance to Compare"
        description="Search and select up to 3 fragrances"
      >
        <div className="space-y-6 max-h-[70vh] overflow-y-auto">
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Search fragrances..."
            autoFocus
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-h-96 overflow-y-auto">
            {filteredFragrances
              .filter((f: FragranceEntry) => !compareIds.includes(f.id))
              .map((fragrance: FragranceEntry) => {
                const variants = accentVariants(fragrance.id);
                return (
                  <button
                    key={fragrance.id}
                    type="button"
                    className="p-4 flex items-center gap-4 w-full text-left cursor-pointer transition-all rounded-xl border border-ash-200 hover:shadow-lg hover:border-gold-300"
                    style={{ "--accent-color": variants.base } as React.CSSProperties}
                    onClick={() => handleAddFragrance(fragrance)}
                  >
                    <ImageFallback src={fragrance.images.bottle} alt="" className="w-16 h-16 rounded-lg inline-block" placeholderClassName="w-16 h-16 rounded-lg flex flex-col items-center justify-center" />
                    <div className="flex-1 min-w-0">
                      <p className="font-mono text-[var(--text-mono-small)] text-ash-500 truncate">{fragrance.brand}</p>
                      <h3 className="font-display text-sm text-ink truncate">{fragrance.name}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="px-2 py-1 bg-ash-100 text-ash-600 font-mono text-[var(--text-mono-small)] rounded-full">{fragrance.concentration}</span>
                        <span className="px-2 py-1 bg-ash-100 text-ash-600 font-mono text-[var(--text-mono-small)] rounded-full">{fragrance.gender}</span>
                      </div>
                    </div>
                    <Plus className="w-5 h-5 text-ash-400 hover:text-gold-500 transition-colors" />
                  </button>
                );
              })}
          </div>
          {searchQuery && filteredFragrances.every((f: FragranceEntry) => compareIds.includes(f.id) || !f.name.toLowerCase().includes(searchQuery.toLowerCase()) && !f.brand.toLowerCase().includes(searchQuery.toLowerCase())) && (
            <p className="text-center text-ash-500 font-mono text-[var(--text-mono-small)]">No more fragrances found matching "{searchQuery}"</p>
          )}
        </div>
      </Modal>

      {/* Export Modal */}
      <Modal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        size="sm"
        title="Export Comparison"
        description={`${compareFragrances.length} fragrances • ${ATTRIBUTES.length} attributes`}
      >
        <div className="space-y-4">
          <PaperSurface className="p-4 space-y-2">
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" defaultChecked className="w-4 h-4 rounded border-ash-300 text-gold-500 focus:ring-gold-500" />
              <span className="font-mono text-[var(--text-mono-small)] text-ink">Include all attributes</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" defaultChecked className="w-4 h-4 rounded border-ash-300 text-gold-500 focus:ring-gold-500" />
              <span className="font-mono text-[var(--text-mono-small)] text-ink">Highlight differences</span>
            </label>
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" className="w-4 h-4 rounded border-ash-300 text-gold-500 focus:ring-gold-500" />
              <span className="font-mono text-[var(--text-mono-small)] text-ink">Include note descriptions</span>
            </label>
          </PaperSurface>
          <div className="flex justify-end gap-3">
            <MagneticButton variant="ghost" onClick={() => setShowExportModal(false)}>Cancel</MagneticButton>
            <MagneticButton variant="primary" onClick={handleExportCsv}>
              <Download className="w-4 h-4 mr-1" />
              Export CSV
            </MagneticButton>
          </div>
        </div>
      </Modal>
    </div>
  );
}