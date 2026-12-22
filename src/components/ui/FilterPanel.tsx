import { useState } from "react";
import { ChevronDown, ChevronUp, SlidersHorizontal } from "lucide-react";
import { clsx } from "clsx";
import { MagneticButton } from "./MagneticButton";
import { Chip } from "./Chip";
import { useReducedMotion } from "@hooks/useReducedMotion";

interface FilterOption {
  value: string;
  label: string;
  count?: number;
}

interface FilterGroup {
  key: string;
  label: string;
  options: FilterOption[];
  multiple?: boolean;
}

interface FilterPanelProps {
  filters: Record<string, string[]>;
  onFiltersChange: (_filters: Record<string, string[]>) => void;
  groups: FilterGroup[];
  className?: string;
  title?: string;
}

export function FilterPanel({
  filters,
  onFiltersChange,
  groups,
  className = "",
  title = "Filters",
}: FilterPanelProps) {
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>(
    groups.reduce((acc, g) => ({ ...acc, [g.key]: true }), {})
  );
  const reducedMotion = useReducedMotion();

  const hasActiveFilters = Object.values(filters).some((v) => v.length > 0);

  const toggleGroup = (key: string) => {
    setExpandedGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleOptionChange = (groupKey: string, optionValue: string) => {
    const current = filters[groupKey] || [];
    const isMultiple = groups.find((g) => g.key === groupKey)?.multiple;
    let next: string[];

    if (isMultiple) {
      next = current.includes(optionValue)
        ? current.filter((v) => v !== optionValue)
        : [...current, optionValue];
    } else {
      next = current.includes(optionValue) ? [] : [optionValue];
    }

    onFiltersChange({ ...filters, [groupKey]: next });
  };

  const clearAll = () => {
    const cleared = groups.reduce((acc, g) => ({ ...acc, [g.key]: [] }), {});
    onFiltersChange(cleared);
  };

  return (
    <aside className={`w-full lg:w-72 flex-shrink-0 ${className}`}>
      <div className="sticky top-20 space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-lg text-ink">{title}</h3>
          {hasActiveFilters && (
            <MagneticButton
              variant="ghost"
              size="sm"
              onClick={clearAll}
              className="text-[var(--text-mono-small)] text-ash-500 hover:text-ink"
            >
              Clear all
            </MagneticButton>
          )}
        </div>

        {groups.map((group) => {
          const activeValues = filters[group.key] || [];
          const isExpanded = expandedGroups[group.key];

          return (
            <div key={group.key} className="space-y-3">
              <button
                type="button"
                onClick={() => toggleGroup(group.key)}
                className="w-full flex items-center justify-between font-sans font-medium text-ink focus-luxury"
                aria-expanded={isExpanded}
              >
                <span>{group.label}</span>
                {isExpanded ? (
                  <ChevronUp className="w-4 h-4 text-ash-500 transition-transform" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-ash-500 transition-transform" />
                )}
              </button>

              <div
                className={clsx(
                  "space-y-2 overflow-hidden transition-all",
                  isExpanded ? "max-h-96 opacity-100" : "max-h-0 opacity-0",
                  reducedMotion && !isExpanded && "max-h-0 opacity-0"
                )}
              >
                {group.options.map((option) => {
                  const isActive = activeValues.includes(option.value);
                  return (
                    <label
                      key={option.value}
                      className="flex items-center gap-2 cursor-pointer"
                    >
                      <input
                        type={group.multiple ? "checkbox" : "radio"}
                        checked={isActive}
                        onChange={() => handleOptionChange(group.key, option.value)}
                        className="w-4 h-4 accent-gold-500 border-ash-300 rounded-sm focus-luxury"
                        name={group.multiple ? undefined : group.key}
                      />
                      <span className="font-sans text-sm text-ash-600 hover:text-ink transition-colors flex-1 truncate">
                        {option.label}
                      </span>
                      {option.count !== undefined && (
                        <span className="font-mono text-[var(--text-mono-small)] text-ash-400">
                          {option.count}
                        </span>
                      )}
                    </label>
                  );
                })}

                {activeValues.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-2 border-t border-ash-200">
                    {activeValues.map((value) => {
                      const option = group.options.find((o) => o.value === value);
                      return (
                        <Chip
                          key={value}
                          label={option?.label || value}
                          variant="accent"
                          size="sm"
                          removable
                          onRemove={() => handleOptionChange(group.key, value)}
                        />
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {hasActiveFilters && (
          <div className="pt-4 border-t border-ash-200">
            <div className="flex flex-wrap gap-1.5">
              {Object.entries(filters)
                .filter(([, values]) => values.length > 0)
                .flatMap(([groupKey, values]) => {
                  const group = groups.find((g) => g.key === groupKey);
                  return values.map((value) => {
                    const option = group?.options.find((o) => o.value === value);
                    return (
                      <Chip
                        key={`${groupKey}-${value}`}
                        label={`${group?.label}: ${option?.label || value}`}
                        variant="accent"
                        size="sm"
                        removable
                        onRemove={() => handleOptionChange(groupKey, value)}
                      />
                    );
                  });
                })}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}

interface MobileFilterTriggerProps {
  isOpen: boolean;
  onToggle: () => void;
  hasActiveFilters: boolean;
}

export function MobileFilterTrigger({ isOpen, onToggle, hasActiveFilters }: MobileFilterTriggerProps) {
  return (
    <MagneticButton
      variant="secondary"
      onClick={onToggle}
      className="w-full sm:w-auto gap-2"
      aria-expanded={isOpen}
      aria-controls="mobile-filters"
    >
      <SlidersHorizontal className="w-5 h-5" />
      <span className="hidden sm:inline">Filters</span>
      {hasActiveFilters && (
        <span className="w-2 h-2 bg-gold-500 rounded-full" aria-label="Active filters" />
      )}
    </MagneticButton>
  );
}
