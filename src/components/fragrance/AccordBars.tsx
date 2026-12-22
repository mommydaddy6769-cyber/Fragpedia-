import { useMemo } from "react";
import { clsx } from "clsx";
import { useReducedMotion } from "@hooks/useReducedMotion";
import { accentVariants } from "@design/tokens";

interface AccordBarsProps {
  accords: { name: string; value: number }[];
  longevity: { hours: number; projection: "Intimate" | "Moderate" | "Strong" | "Enormous" };
  fragranceId: string;
  className?: string;
}

const projectionSizes = {
  Intimate: 8,
  Moderate: 12,
  Strong: 16,
  Enormous: 20,
};

const projectionLabels = {
  Intimate: "Intimate",
  Moderate: "Moderate",
  Strong: "Strong",
  Enormous: "Enormous",
};

export function AccordBars({
  accords,
  longevity,
  fragranceId,
  className = "",
}: AccordBarsProps) {
  const reducedMotion = useReducedMotion();
  const variants = accentVariants(fragranceId);

  const sortedAccords = useMemo(
    () => [...accords].sort((a, b) => b.value - a.value),
    [accords]
  );

  const maxAccordValue = useMemo(
    () => Math.max(...sortedAccords.map((a) => a.value), 100),
    [sortedAccords]
  );

  const dotSize = projectionSizes[longevity.projection];
  const dotPosition = Math.min(100, (longevity.hours / 12) * 100);

  return (
    <div
      className={clsx("max-w-[400px] mx-auto space-y-6", className)}
      style={{ "--accord-glow": variants.glow } as React.CSSProperties}
      role="group"
      aria-label="Fragrance accords and longevity"
    >
      <div>
        <h4 className="font-display text-sm text-ink mb-4">Accord Breakdown</h4>
        <div className="space-y-3" role="list" aria-label="Accord strengths">
          {sortedAccords.map((accord, index) => {
            const percentage = Math.min(100, (accord.value / maxAccordValue) * 100);
            return (
              <div key={accord.name} className="space-y-1" role="listitem">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[var(--text-mono)] tracking-tight text-ash-600">
                    {accord.name}
                  </span>
                  <span className="font-mono text-[var(--text-mono)] tracking-tight" style={{ color: variants.dark }}>
                    {accord.value}%
                  </span>
                </div>
                <div className="relative h-2 bg-ash-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-slow ease-emphatic"
                    style={{
                      width: reducedMotion ? `${percentage}%` : "0%",
                      background: `linear-gradient(90deg, ${variants.light}, ${variants.base})`,
                      boxShadow: `0 0 8px ${variants.glow}`,
                      transitionDelay: reducedMotion ? "0ms" : `${index * 60}ms`,
                    }}
                    role="img"
                    aria-label={`${accord.name}: ${accord.value}%`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <h4 className="font-display text-sm text-ink mb-4">Longevity & Projection</h4>
        <div className="space-y-3">
          <div className="relative h-3">
            <div className="absolute inset-0 bg-ash-100 rounded-full" />
            <div className="absolute inset-0 flex items-center justify-between px-1 pointer-events-none">
              {Array.from({ length: 13 }, (_, i) => (
                <span
                  key={i}
                  className="font-mono text-[var(--text-mono-small)] text-ash-400"
                  style={{ left: `${(i / 12) * 100}%`, transform: "translateX(-50%)" }}
                >
                  {i === 0 ? "0h" : i === 12 ? "12h" : ""}
                </span>
              ))}
            </div>
            <div
              className="absolute top-1/2 left-0 h-2 w-full -translate-y-1/2"
              style={{
                background: `linear-gradient(90deg, transparent ${dotPosition}%, ${variants.base} ${dotPosition}%)`,
              }}
            />
            <div
              className="absolute top-1/2 -translate-y-1/2 transition-all duration-slow ease-emphatic"
              style={{
                left: `${dotPosition}%`,
                transform: `translate(-50%, -50%)`,
                width: dotSize,
                height: dotSize,
                borderRadius: "50%",
                backgroundColor: variants.base,
                boxShadow: `0 0 12px ${variants.glow}`,
                transitionDelay: reducedMotion ? "0ms" : "600ms",
              }}
              role="img"
              aria-label={`Projection: ${projectionLabels[longevity.projection]}, Longevity: ${longevity.hours} hours`}
            />
          </div>
          <p className="font-mono text-[var(--text-mono)] text-ash-600 text-center">
            {projectionLabels[longevity.projection]} projection • {longevity.hours}h longevity
          </p>
        </div>
      </div>

      <style
        dangerouslySetInnerHTML={{
          __html: `
            @keyframes bar-fill {
              from { width: 0%; }
              to { width: var(--target-width); }
            }
          `,
        }}
      />
    </div>
  );
}
