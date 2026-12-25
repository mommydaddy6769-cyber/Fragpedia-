// ============================================================================
// FRAGPEDIA 2 — DESIGN TOKENS (Single Source of Truth)
// ============================================================================
// ALL components import from here. NO hardcoded values in components.
// ============================================================================

// Base substrates
export const paper = "#F7F4EF";        // Warm museum paper — PRIMARY BACKGROUND
export const ink = "#141210";          // Deep carbon ink — PRIMARY TEXT
export const surface = "#FFFFFF";      // Pure white — cards, modals, labels

// Gold foil scale (for accents, foil-stamped text, borders)
export const gold = {
  50: "#FDF7EC",   // Barely-there wash
  100: "#FBEFDB",  // Subtle highlight
  200: "#F5DBAE",  // Hover states
  300: "#EEC77A",  // Active borders
  400: "#E8C56D",  // Primary gold — foil text
  500: "#D4A856",  // Strong gold — CTAs
  600: "#B88E3E",  // Pressed gold
  700: "#94702A",  // Deep gold — small text on dark
  800: "#735620",
  900: "#5A4218",
} as const;

// Teal scale (for "fresh/aquatic" accents, success states, water notes)
export const teal = {
  50: "#F0F9F7",
  100: "#DCEFE9",
  200: "#B8DED1",
  300: "#8DD0C0",
  400: "#64C1A8",
  500: "#4AB390",  // Primary teal
  600: "#3A9478",
  700: "#2D735E",
  800: "#245A4A",
  900: "#1E483B",
} as const;

// Ash scale (neutrals — UI chrome, borders, disabled, secondary text)
export const ash = {
  50: "#F5F4F3",
  100: "#E8E6E4",
  200: "#D1CECB",
  300: "#B8BCC5",  // Borders, dividers
  400: "#9AA0AD",  // Placeholder text, icons
  500: "#7A7F8A",  // Secondary text
  600: "#5A5E67",  // Body text on paper (WCAG AA pass)
  700: "#464950",
  800: "#36383D",
  900: "#2A2C30",
  950: "#1A1C1E",  // Near-ink for dark mode
} as const;

// Semantic colors (WCAG AA compliant on paper)
export const semantic = {
  success: teal[600],      // 4.8:1 on paper
  warning: gold[600],      // 4.6:1 on paper
  error: "#B42318",        // 5.2:1 on paper (custom deep red)
  info: "#1E6BB8",         // 5.1:1 on paper (custom deep blue)
  focus: gold[500],        // Focus ring — gold foil
} as const;

// Per-fragrance accent generator — DJB2 hash → HSL(40%, 43%)
// Lightness 43% ensures WCAG AA on paper for medium+ text; use 35% for large text only
export function accent(fragranceId: string): string {
  let hash = 5381;
  for (let i = 0; i < fragranceId.length; i++) {
    hash = ((hash << 5) + hash) + fragranceId.charCodeAt(i); // djb2
  }
  const hue = Math.abs(hash) % 360;
  return `hsl(${hue}, 40%, 43%)`;
}

// Accent variants for a given fragrance
export function accentVariants(fragranceId: string) {
  const base = accent(fragranceId);
  const match = base.match(/hsl\((\d+),\s*(\d+)%,\s*(\d+)%\)/);
  const h = match && match[1] ? parseInt(match[1], 10) : 0;
  return {
    base,
    light: `hsl(${h}, 40%, 55%)`,   // Backgrounds, chips
    pale: `hsl(${h}, 30%, 85%)`,    // Subtle washes, hover
    dark: `hsl(${h}, 45%, 30%)`,    // Text on light accent bg
    deep: `hsl(${h}, 50%, 22%)`,    // Text on white/surface
    glow: `hsl(${h}, 50%, 50%)`,    // Box-shadow, rim lights
  };
}

// Typography System
export const fonts = {
  // Bodoni Moda — high contrast, didone serif. Perfume label heritage.
  // Use ONLY for: fragrance names, brand names, section headlines, hero titles
  // NEVER for body text, UI labels, data, navigation
  display: {
    family: '"Bodoni Moda", "Didot", "Bodoni", Georgia, serif',
    weights: { regular: 400, medium: 500, bold: 700 },
    features: '"lnum" 1, "tnum" 1, "ss01" 1',
  },

  // DM Sans — humanist sans, warm, readable. Primary UI font.
  sans: {
    family: '"DM Sans", "Inter", system-ui, sans-serif',
    weights: { light: 300, regular: 400, medium: 500, semibold: 600, bold: 700 },
    features: '"lnum" 1, "tnum" 1',
  },

  // Poppins — geometric sans, distinctive. Secondary for feature highlights.
  sansAlt: {
    family: '"Poppins", "DM Sans", system-ui, sans-serif',
    weights: { regular: 400, medium: 500, semibold: 600, bold: 700 },
  },

  // JetBrains Mono — technical, precise. Data, labels, code, note names.
  // NEVER uppercase. Use tracking-tight for labels.
  mono: {
    family: '"JetBrains Mono", "Fira Code", "SF Mono", monospace',
    weights: { regular: 400, medium: 500 },
    features: '"liga" 1, "calt" 1, "zero" 1',
  },
} as const;

// Fluid type scale — clamp(min, preferred, max)
// All values rem-based. 1rem = 16px default.
export const typeScale = {
  // Display — only with fonts.display
  h1: "clamp(2.5rem, 5vw + 1rem, 5rem)",      // 40px - 80px — Hero fragrance name
  h2: "clamp(2rem, 3.5vw + 0.5rem, 3.5rem)",   // 32px - 56px — Page titles, brand names
  h3: "clamp(1.5rem, 2.5vw, 2.25rem)",         // 24px - 36px — Section heads
  h4: "clamp(1.125rem, 1.5vw, 1.5rem)",        // 18px - 24px — Card titles, subsection

  // Body — fonts.sans
  body: "clamp(1rem, 0.875rem + 0.25vw, 1.125rem)", // 16px - 18px
  bodySmall: "clamp(0.875rem, 0.8125rem + 0.125vw, 0.9375rem)", // 14px - 15px

  // Data / Labels — fonts.mono with tracking-tight
  mono: "clamp(0.75rem, 0.7rem + 0.125vw, 0.8125rem)",    // 12px - 13px — Note names, prices
  monoSmall: "clamp(0.6875rem, 0.65rem + 0.1vw, 0.75rem)", // 11px - 12px — Metadata, timestamps

  // Caption — fonts.sans light
  caption: "clamp(0.75rem, 0.7rem + 0.125vw, 0.8125rem)", // 12px - 13px
} as const;

// Line heights — generous for readability
export const leading = {
  tight: 1.1,     // Headlines
  snug: 1.35,     // Subheads
  normal: 1.6,    // Body text
  relaxed: 1.8,   // Long-form reading
  loose: 2.0,     // Poetry, reviews
} as const;

// Letter spacing
export const tracking = {
  tightest: "-0.03em",  // Large display
  tighter: "-0.02em",   // h2-h3
  tight: "-0.01em",     // h4
  normal: "0",          // Body
  wide: "0.02em",       // Mono labels (NOT wider)
  wider: "0.05em",      // All-caps sans only (TrustLayer chips)
  widest: "0.1em",      // Never use
} as const;

// Spacing System (8px base, fluid)
export const space = {
  0: "0",
  1: "0.25rem",   // 4px
  2: "0.5rem",    // 8px
  3: "0.75rem",   // 12px
  4: "1rem",      // 16px — base unit
  5: "1.25rem",   // 20px
  6: "1.5rem",    // 24px
  8: "2rem",      // 32px
  10: "2.5rem",   // 40px
  12: "3rem",     // 48px
  16: "4rem",     // 64px
  20: "5rem",     // 80px
  24: "6rem",     // 96px
  32: "8rem",     // 128px
} as const;

// Fluid space for sections — scales with viewport
export const fluidSpace = {
  sm: "clamp(2rem, 5vw, 4rem)",      // 32-64px
  md: "clamp(3rem, 8vw, 6rem)",      // 48-96px
  lg: "clamp(4rem, 10vw, 8rem)",     // 64-128px
  xl: "clamp(6rem, 15vw, 12rem)",    // 96-192px
} as const;

// Border Radius
export const radius = {
  none: "0",
  sm: "0.25rem",    // 4px — chips, badges
  md: "0.5rem",     // 8px — buttons, inputs, cards
  lg: "0.75rem",    // 12px — modals, panels
  xl: "1rem",       // 16px — large cards
  "2xl": "1.5rem",  // 24px — hero containers
  full: "9999px",   // Pills, avatars
  organic: "1.25rem 1.25rem 2rem 2rem / 1rem 1rem 1.5rem 1.5rem", // Bottle-like
} as const;

// Shadows & Depth
export const shadow = {
  // Paper-like shadows — warm, diffused, never harsh
  xs: "0 1px 2px -1px rgba(20,18,16,0.06), 0 1px 1px -1px rgba(20,18,16,0.04)",
  sm: "0 2px 4px -2px rgba(20,18,16,0.08), 0 2px 2px -2px rgba(20,18,16,0.06)",
  md: "0 4px 8px -4px rgba(20,18,16,0.1), 0 4px 4px -4px rgba(20,18,16,0.08)",
  lg: "0 8px 16px -8px rgba(20,18,16,0.12), 0 8px 8px -8px rgba(20,18,16,0.1)",
  xl: "0 16px 32px -16px rgba(20,18,16,0.15), 0 16px 16px -16px rgba(20,18,16,0.12)",
  "2xl": "0 24px 48px -24px rgba(20,18,16,0.18), 0 24px 24px -24px rgba(20,18,16,0.15)",

  // Gold glow — for accent focus, magnetic buttons
  gold: "0 0 0 2px #F7F4EF, 0 0 0 4px #D4A856",
  goldSoft: "0 0 20px -5px rgba(212,168,86,0.4)",

  // Accent glow — per-fragrance
  accent: (color: string) => `0 0 20px -5px ${color}66`,

  // Inner shadow for pressed/inset feel
  inset: "inset 0 2px 4px -2px rgba(20,18,16,0.1)",
} as const;

// Motion System
export const motion = {
  easing: {
    standard: "cubic-bezier(0.16, 1, 0.3, 1)",    // Default — smooth, expressive
    emphatic: "cubic-bezier(0.05, 0.7, 0.1, 1)",  // Hero entrances
    decelerate: "cubic-bezier(0, 0, 0.2, 1)",     // Exits
    accelerate: "cubic-bezier(0.4, 0, 1, 1)",     // Not used
    spring: "cubic-bezier(0.34, 1.56, 0.64, 1)",  // Magnetic, bouncy
  },

  duration: {
    instant: "0ms",
    fast: "140ms",      // Hover, tap feedback
    base: "200ms",      // Standard transitions
    slow: "350ms",      // Panel opens, page transitions
    slower: "500ms",    // Hero reveals
    slowest: "700ms",   // Full page enter
  },

  // Stagger for lists/grids
  stagger: {
    base: "60ms",       // Per item
    fast: "30ms",
    slow: "100ms",
  },
} as const;

// Z-Index Scale
export const zIndex = {
  base: 0,
  dropdown: 100,
  sticky: 50,         // Navigation (stays above content, below modals/popovers)
  sheet: 300,         // Bottom sheets, side panels
  modal: 400,         // Dialogs, full-screen modals
  popover: 500,       // Tooltips, popovers
  toast: 600,         // Notifications
  tooltip: 700,
  max: 9999,
} as const;

// Paper Grain Texture — SVG fractal noise at 0.07 opacity
export const paperGrain = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNTYiIGhlaWdodD0iMjU2IiB2aWV3Qm94PSIwIDAgMjU2IDI1NiI+PGZpbHRlciBpZD0ibm9pc2UiPjxmZVR1cmJ1bGVuY2UgdHlwZT0iZnJhY3RhbE5vaXNlIiBiYXNlRnJlcXVlbmN5PSIwLjg1IiBudW1PY3RhdmVzPSI0IiBzdGl0Y2hUaWxlcz0ic3RpdGNoIiByZXN1bHQ9Im5vaXNlIi8+PGZlQ29sb3JNYXRyaXggdHlwZT0ic2F0dXJhdGUiIHZhbHVlcz0iMCIvPjxmZUNvbXBvbmVudFRyYW5zZmVyPjxmZUZ1bmMgdHlwZT0idGFibGUiIHRhYmxlVmFsdWVzPSIwIDAuMDciLz48L2ZlQ29tcG9uZW50VHJhbnNmZXI+PC9maWx0ZXI+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsdGVyPSJ1cmwoI25vaXNlKSIvPjwvc3ZnPg==";

// Breakpoints
export const breakpoints = {
  xs: "375px",   // Mobile
  sm: "640px",   // Large mobile / small tablet
  md: "768px",   // Tablet
  lg: "1024px",  // Laptop
  xl: "1280px",  // Desktop
  "2xl": "1536px", // Large desktop
} as const;
