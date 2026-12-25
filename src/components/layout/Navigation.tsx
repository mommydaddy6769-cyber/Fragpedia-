import { Link, useLocation } from "../../router";
import { Sparkles, Menu, X, Search, Sun, Moon, Monitor } from "lucide-react";
import { useState, useEffect } from "react";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/search", label: "Search" },
  { href: "/collection", label: "Collection" },
  { href: "/compare", label: "Compare" },
  { href: "/journal", label: "Journal" },
  { href: "/notes", label: "Notes" },
  { href: "/brands", label: "Brands" },
] as const;

type Theme = "light" | "dark" | "system";

export function Navigation() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [theme, setTheme] = useState<Theme>("system");
  const location = useLocation();

  useEffect(() => {
    const saved = localStorage.getItem("fragpedia_theme") as Theme | null;
    const initialTheme = saved ?? "system";
    setTheme(initialTheme);
    applyTheme(initialTheme);
  }, []);

  const applyTheme = (t: Theme) => {
    const root = document.documentElement;
    if (t === "dark" || (t === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches)) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  };

  const handleThemeChange = (t: Theme) => {
    setTheme(t);
    localStorage.setItem("fragpedia_theme", t);
    applyTheme(t);
  };

  const currentTheme = theme ?? "system";

  return (
    <nav
      className="sticky top-0 z-sticky w-full border-b border-ash-200 bg-paper/95 backdrop-blur supports-[backdrop-filter]:bg-paper/80"
      role="navigation"
      aria-label="Main navigation"
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2 focus-luxury" aria-label="Fragpedia Home">
          <Sparkles className="h-6 w-6 text-gold-500" aria-hidden="true" />
          <span className="font-display text-xl text-gold-500">Fragpedia</span>
        </Link>

        <div className="hidden md:flex md:items-center md:gap-8">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              className={`font-sans text-sm font-medium transition-colors focus-luxury ${
                location.pathname === link.href
                  ? "text-ink"
                  : "text-ash-600 hover:text-ink"
              }`}
              aria-current={location.pathname === link.href ? "page" : undefined}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/search"
            className="p-2 touch-target text-ash-500 hover:text-ink transition-colors focus-luxury rounded-md"
            aria-label="Search fragrances"
          >
            <Search className="h-5 w-5" aria-hidden="true" />
          </Link>

          <div className="relative">
            <button
              type="button"
              className="p-2 touch-target text-ash-500 hover:text-ink transition-colors focus-luxury rounded-md"
              aria-label={`Current theme: ${currentTheme}. Click to change.`}
              onClick={() => {
                const themes: Theme[] = ["light", "dark", "system"];
                const next = themes[(themes.indexOf(currentTheme) + 1) % 3] as Theme;
                handleThemeChange(next);
              }}
            >
              {currentTheme === "light" && <Sun className="h-5 w-5" aria-hidden="true" />}
              {currentTheme === "dark" && <Moon className="h-5 w-5" aria-hidden="true" />}
              {currentTheme === "system" && <Monitor className="h-5 w-5" aria-hidden="true" />}
            </button>
          </div>

          <button
            type="button"
            className="md:hidden p-2 touch-target text-ash-500 hover:text-ink transition-colors focus-luxury rounded-md"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            {mobileOpen ? <X className="h-6 w-6" aria-hidden="true" /> : <Menu className="h-6 w-6" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div id="mobile-menu" className="md:hidden border-t border-ash-200 bg-paper animate-atelier-reveal">
          <div className="px-4 py-4 space-y-2">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                className={`min-h-[44px] flex items-center px-3 rounded-md font-sans text-base font-medium transition-colors focus-luxury ${
                  location.pathname === link.href
                    ? "bg-ash-100 text-ink"
                    : "text-ash-600 hover:bg-ash-50 hover:text-ink"
                }`}
                onClick={() => setMobileOpen(false)}
                aria-current={location.pathname === link.href ? "page" : undefined}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}

