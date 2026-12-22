import { useState, useEffect, useRef, useCallback } from "react";
import { Bottle3D } from "./Bottle3D";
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
          // Could navigate to detail page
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
        className="absolute inset-0 flex items-center justify-center pointer-events-none"
        aria-hidden="true"
      >
        {fragrances.map((fragrance, i) => (
          <div
            key={fragrance.id}
            className="absolute"
            style={{
              transform: `translateX(${(bottleOffsets[i] ?? 0) * 120}px) translateZ(${Math.abs(bottleOffsets[i] ?? 0) * -50}px) scale(${1 - Math.abs(bottleOffsets[i] ?? 0) * 0.08})`,
              opacity: i === currentIndex ? 1 : 0.6,
              zIndex: 10 - Math.abs(i - currentIndex),
              transition: reducedMotion
                ? "none"
                : "transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.4s ease, z-index 0s",
              pointerEvents: i === currentIndex ? "auto" : "none",
            }}
          >
            <Bottle3D
              fragranceId={fragrance.id}
              brand={fragrance.brand}
              name={fragrance.name}
              topNote={fragrance.notes.top[0] || "Fragrance"}
              size={1}
              interactive={i === currentIndex}
              className="w-full h-full"
            />
          </div>
        ))}
      </div>

      {currentFragrance && (
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 text-center pointer-events-none">
          <p
            className="font-display text-3xl md:text-4xl lg:text-5xl font-light tracking-tight text-ink animate-atelier-reveal"
            style={{ animationDelay: "100ms" }}
          >
            {currentFragrance.name}
          </p>
          <p
            className="font-mono text-xs md:text-sm tracking-wider text-ash-500 uppercase mt-1 animate-atelier-reveal"
            style={{ animationDelay: "200ms" }}
          >
            {currentFragrance.brand}
          </p>
          <p
            className="font-sans text-sm text-ash-600 mt-2 animate-atelier-reveal"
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
          "bg-paper/90 backdrop-blur-sm border border-ash-200",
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
          "bg-paper/90 backdrop-blur-sm border border-ash-200",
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