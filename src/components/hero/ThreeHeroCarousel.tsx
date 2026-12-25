import { useState, useEffect, useRef, useCallback } from "react";
import { CSSBottle } from "./CSSBottle";
import { CarouselControls } from "./CarouselControls";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { clsx } from "clsx";
import { useReducedMotion } from "@hooks/useReducedMotion";
import { useHaptics } from "@hooks/useHaptics";
import type { FragranceEntry } from "@typeDefs/fragrance";

interface ThreeHeroCarouselProps {
  fragrances: FragranceEntry[];
  className?: string;
  autoRotateInterval?: number;
}

const SPACING = 2.2;
const MAX_OFFSET = 2.5;

export function ThreeHeroCarousel({
  fragrances,
  className = "",
  autoRotateInterval = 4200,
}: ThreeHeroCarouselProps) {
  const reducedMotion = useReducedMotion();
  const { trigger } = useHaptics();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoRotating, setIsAutoRotating] = useState(!reducedMotion);
  const [isHovering, setIsHovering] = useState(false);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const autoRotateRef = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const goTo = useCallback((index: number) => {
    const clamped = Math.max(0, Math.min(fragrances.length - 1, index));
    setCurrentIndex(clamped);
    trigger("select");
  }, [fragrances.length, trigger]);

  const goPrev = useCallback(() => goTo(currentIndex - 1), [currentIndex, goTo]);
  const goNext = useCallback(() => goTo(currentIndex + 1), [currentIndex, goTo]);

  const toggleAutoRotate = useCallback(() => {
    setIsAutoRotating((prev) => !prev);
    trigger("tap");
  }, [trigger]);

  // Auto-rotate effect
  useEffect(() => {
    if (reducedMotion || !isAutoRotating || isHovering) {
      if (autoRotateRef.current) {
        clearInterval(autoRotateRef.current);
        autoRotateRef.current = null;
      }
      return;
    }

    autoRotateRef.current = window.setInterval(() => {
      goTo((currentIndex + 1) % fragrances.length);
    }, autoRotateInterval);

    return () => {
      if (autoRotateRef.current) {
        clearInterval(autoRotateRef.current);
      }
    };
  }, [reducedMotion, isAutoRotating, isHovering, currentIndex, fragrances.length, autoRotateInterval, goTo]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!containerRef.current?.contains(document.activeElement)) return;

      switch (e.key) {
        case "ArrowLeft":
          e.preventDefault();
          goPrev();
          break;
        case "ArrowRight":
          e.preventDefault();
          goNext();
          break;
        case "Enter":
        case " ":
          e.preventDefault();
          break;
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [goPrev, goNext]);

  // Touch swipe
  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    if (touch) setTouchStartX(touch.clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX === null) return;
    const touch = e.changedTouches[0];
    if (!touch) return;
    const deltaX = touch.clientX - touchStartX;
    if (Math.abs(deltaX) > 50) {
      deltaX > 0 ? goPrev() : goNext();
    }
    setTouchStartX(null);
  };

  const currentFragrance = fragrances[currentIndex] ?? fragrances[0];
  const safeCurrentIndex = fragrances.length > 0 ? currentIndex : 0;

  const bottleOffsets = fragrances.map((_, i) => {
    const offset = (i - safeCurrentIndex) * SPACING;
    return Math.max(-MAX_OFFSET, Math.min(MAX_OFFSET, offset));
  });

  return (
    <div
      ref={containerRef}
      className={clsx(
        "relative w-full min-h-[320px] md:min-h-[420px] lg:min-h-[560px]",
        "overflow-hidden",
        className
      )}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      tabIndex={0}
      role="region"
      aria-label="Featured fragrances carousel"
      aria-roledescription="carousel"
    >
      <div
        className="absolute inset-0 flex items-center justify-center pointer-events-none gap-4 sm:gap-8 lg:gap-12"
        aria-hidden="true"
      >
        {fragrances.map((fragrance, i) => {
          const offset = bottleOffsets[i] ?? 0;
          const isActive = i === safeCurrentIndex;
          const scale = 1 - Math.abs(offset) * 0.12;
          const translateX = offset * 90;
          const opacity = Math.max(0.4, 1 - Math.abs(offset) * 0.25);
          const zIndex = 20 - Math.abs(i - safeCurrentIndex);

          return (
            <div
              key={fragrance.id}
              className="relative flex flex-col items-center"
              style={{
                transform: `translateX(${translateX}px) scale(${scale})`,
                opacity,
                zIndex,
                transition: reducedMotion
                  ? "none"
                  : "transform 0.7s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.5s ease",
                pointerEvents: isActive ? "auto" : "none",
              }}
            >
              <CSSBottle
                fragranceId={fragrance.id}
                brand={fragrance.brand}
                name={fragrance.name}
                topNote={fragrance.notes.top[0]}
                size={isActive ? "lg" : "md"}
              />
              <div
                className={clsx(
                  "mt-3 flex flex-col items-center pointer-events-none",
                  "transition-all duration-500"
                )}
                style={{
                  transform: isActive ? "translateY(0) scale(1)" : "translateY(8px) scale(0.9)",
                  opacity: isActive ? 1 : 0.6,
                }}
              >
                <p
                  className="font-display text-sm md:text-base text-ink font-light tracking-tight"
                  style={{ whiteSpace: "nowrap" }}
                >
                  {fragrance.name}
                </p>
                <p className="font-mono text-[var(--text-mono-small)] text-ash-500 uppercase tracking-wider">
                  {fragrance.brand}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {currentFragrance && (
        <div className="absolute bottom-16 left-1/2 -translate-x-1/2 text-center pointer-events-none">
          <p
            className="font-display text-3xl sm:text-4xl lg:text-6xl font-light tracking-tight text-ink mb-1 animate-atelier-reveal"
            style={{ animationDelay: "100ms" }}
          >
            {currentFragrance.name}
          </p>
          <p
            className="font-mono text-xs sm:text-sm tracking-wider text-ash-500 uppercase animate-atelier-reveal"
            style={{ animationDelay: "200ms" }}
          >
            {currentFragrance.brand}
          </p>
          <p
            className="font-sans text-sm text-ash-600 mt-3 animate-atelier-reveal max-w-xs mx-auto leading-relaxed"
            style={{ animationDelay: "300ms" }}
          >
            Top: {currentFragrance.notes.top.slice(0, 3).join(", ")}
          </p>
        </div>
      )}

      <CarouselControls
        currentIndex={currentIndex}
        total={fragrances.length}
        onPrev={goPrev}
        onNext={goNext}
        onToggleAutoRotate={toggleAutoRotate}
        isAutoRotating={isAutoRotating}
      />

      <button
        onClick={goPrev}
        className={clsx(
          "absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-full",
          "bg-paper/95 backdrop-blur border border-ash-200 shadow-md",
          "hover:bg-ash-100 focus-luxury transition-colors",
          "hidden md:flex",
          "touch-target"
        )}
        aria-label="Previous fragrance"
        aria-disabled={currentIndex === 0}
      >
        <ChevronLeft className="w-6 h-6 text-ink" aria-hidden="true" />
      </button>

      <button
        onClick={goNext}
        className={clsx(
          "absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-full",
          "bg-paper/95 backdrop-blur border border-ash-200 shadow-md",
          "hover:bg-ash-100 focus-luxury transition-colors",
          "hidden md:flex",
          "touch-target"
        )}
        aria-label="Next fragrance"
        aria-disabled={currentIndex === fragrances.length - 1}
      >
        <ChevronRight className="w-6 h-6 text-ink" aria-hidden="true" />
      </button>
    </div>
  );
}
