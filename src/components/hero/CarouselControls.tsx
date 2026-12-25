import { forwardRef, type ForwardedRef } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { clsx } from "clsx";
import { useReducedMotion } from "@hooks/useReducedMotion";

interface CarouselControlsProps {
  currentIndex: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
  onGoTo?: (_index: number) => void;
  onToggleAutoRotate: () => void;
  isAutoRotating: boolean;
  className?: string;
}

export const CarouselControls = forwardRef(function CarouselControls(
  {
    currentIndex,
    total,
    onPrev,
    onNext,
    onGoTo,
    onToggleAutoRotate,
    isAutoRotating,
    className = "",
  }: CarouselControlsProps,
  ref: ForwardedRef<HTMLDivElement>,
) {
  const reducedMotion = useReducedMotion();

  return (
    <div
      ref={ref}
      className={clsx(
        "relative mx-auto w-fit flex items-center gap-4 z-20 mt-6",
        className
      )}
      role="group"
      aria-label="Carousel controls"
    >
      <button
        onClick={onPrev}
        disabled={currentIndex === 0}
        className={clsx(
          "p-3 rounded-full bg-paper/90 backdrop-blur-sm border border-ash-200",
          "hover:bg-ash-100 focus-luxury transition-colors",
          "disabled:opacity-40 disabled:cursor-not-allowed",
          "touch-target"
        )}
        aria-label="Previous fragrance"
        aria-disabled={currentIndex === 0}
      >
        <ChevronLeft className="w-5 h-5 text-ink" aria-hidden="true" />
      </button>

      <div
        className="flex items-center gap-2"
        role="tablist"
        aria-label="Fragrance indicators"
      >
        {Array.from({ length: total }, (_, i) => (
          <button
            key={i}
            onClick={() => (onGoTo ? onGoTo(i) : onNext())}
            className={clsx(
              "w-2 h-2 rounded-full transition-all duration-300",
              "focus-luxury",
              i === currentIndex
                ? "bg-gold-500 w-6"
                : "bg-ash-300 hover:bg-ash-400"
            )}
            role="tab"
            aria-selected={i === currentIndex}
            aria-label={`Go to fragrance ${i + 1}`}
          />
        ))}
      </div>

      <button
        onClick={onNext}
        disabled={currentIndex === total - 1}
        className={clsx(
          "p-3 rounded-full bg-paper/90 backdrop-blur-sm border border-ash-200",
          "hover:bg-ash-100 focus-luxury transition-colors",
          "disabled:opacity-40 disabled:cursor-not-allowed",
          "touch-target"
        )}
        aria-label="Next fragrance"
        aria-disabled={currentIndex === total - 1}
      >
        <ChevronRight className="w-5 h-5 text-ink" aria-hidden="true" />
      </button>

      {!reducedMotion && (
        <button
          onClick={onToggleAutoRotate}
          className={clsx(
            "p-3 rounded-full bg-paper/90 backdrop-blur-sm border border-ash-200",
            "hover:bg-ash-100 focus-luxury transition-colors",
            "touch-target"
          )}
          aria-label={isAutoRotating ? "Pause auto-rotation" : "Play auto-rotation"}
          aria-pressed={isAutoRotating}
        >
          {isAutoRotating ? (
            <Pause className="w-5 h-5 text-ink" aria-hidden="true" />
          ) : (
            <Play className="w-5 h-5 text-ink" aria-hidden="true" />
          )}
        </button>
      )}
    </div>
  );
});
