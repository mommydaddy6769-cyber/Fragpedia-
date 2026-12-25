import { useState, useRef, useEffect } from "react";
import { Search, X, Loader2 } from "lucide-react";
import { Link, useNavigate } from "@/router";

interface SearchInputProps {
  placeholder?: string;
  value?: string;
  onChange?: (_value: string) => void;
  onSubmit?: (_value: string) => void;
  className?: string;
  autoFocus?: boolean;
  showSuggestions?: boolean;
  suggestions?: string[];
  loading?: boolean;
}

export function SearchInput({
  placeholder = "Search fragrances...",
  value = "",
  onChange,
  onSubmit,
  className = "",
  autoFocus = false,
  showSuggestions = false,
  suggestions = [],
  loading = false,
}: SearchInputProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (inputRef.current && !inputRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (value.trim()) {
      onSubmit?.(value.trim());
      navigate(`/search?q=${encodeURIComponent(value.trim())}`);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    onChange?.(newValue);
    setShowDropdown(showSuggestions && newValue.length > 1);
  };

  const handleFocus = () => {
    setIsFocused(true);
    if (showSuggestions && value.length > 1) setShowDropdown(true);
  };

  const handleBlur = () => {
    setIsFocused(false);
    setTimeout(() => setShowDropdown(false), 200);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      inputRef.current?.blur();
      setShowDropdown(false);
    }
  };

  return (
    <div className={`relative ${className}`}>
      <div className="hidden md:block mb-1 text-right">
        <kbd className="px-2 py-1 text-[var(--text-mono-small)] bg-ink/90 text-paper rounded font-mono tracking-tight">
          ⌘K Search
        </kbd>
      </div>
      <form onSubmit={handleSubmit} className="relative">
        <div className="relative">
          <Search
            className={`
              absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors
              ${isFocused || value ? "text-gold-500" : "text-ash-400"}
            `}
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="search"
            value={value}
            onChange={handleChange}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className={`
              w-full pl-12 pr-12 py-4 bg-surface border rounded-md
              font-sans text-ink placeholder:text-ash-400
              focus-luxury transition-colors
              ${isFocused ? "border-gold-400 shadow-gold-soft" : "border-ash-200 hover:border-ash-300"}
            `}
            autoComplete="off"
            aria-label={placeholder}
            aria-expanded={showDropdown}
            aria-controls="search-suggestions"
            role="combobox"
          />
          {value && (
            <button
              type="button"
              onClick={() => onChange?.("")}
              className="absolute right-4 top-1/2 -translate-y-1/2 p-2 text-ash-400 hover:text-ink transition-colors rounded-md focus-luxury touch-target"
              aria-label="Clear search"
            >
              <X className="w-5 h-5" />
            </button>
          )}
          {loading && (
            <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gold-500 animate-spin" aria-hidden="true" />
          )}
        </div>
      </form>

      {showDropdown && suggestions.length > 0 && (
        <div
          id="search-suggestions"
          className="absolute top-full left-0 right-0 mt-2 bg-surface border border-ash-200 rounded-lg shadow-lg overflow-hidden z-popover animate-atelier-reveal"
          role="listbox"
        >
          {suggestions.slice(0, 8).map((suggestion) => (
            <Link
              key={suggestion}
              to={`/search?q=${encodeURIComponent(suggestion)}`}
              className="block px-4 py-3 text-ash-600 hover:bg-ash-50 hover:text-ink transition-colors font-sans"
              role="option"
              onClick={() => setShowDropdown(false)}
            >
              <span className="flex items-center gap-2">
                <Search className="w-4 h-4 text-ash-400" aria-hidden="true" />
                {suggestion}
              </span>
            </Link>
          ))}
        </div>
      )}

    </div>
  );
}

export function GlobalSearchShortcut({ onOpen }: { onOpen: () => void }) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        onOpen();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onOpen]);

  return null;
}
