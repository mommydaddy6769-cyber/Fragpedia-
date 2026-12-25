"use client";

import { clsx } from "clsx";
import { accentVariants } from "@design/tokens";

interface CSSBottleProps {
  fragranceId: string;
  brand: string;
  name: string;
  topNote?: string | undefined;
  className?: string;
  size?: "sm" | "md" | "lg";
}

/**
 * CSS/SVG perfume bottle illustration — zero WebGL, instant load,
 * museum-grade aesthetic. Replaces heavy Three.js Bottle3D in hero carousel.
 */
export function CSSBottle({
  fragranceId,
  brand,
  name,
  topNote,
  className = "",
  size = "md",
}: CSSBottleProps) {
  const variants = accentVariants(fragranceId);
  const base = variants.base;
  const pale = variants.pale;

  const sizeStyles: Record<string, string> = {
    sm: "w-24 h-40",
    md: "w-32 h-56",
    lg: "w-40 h-72",
  };

  const labelText = brand.toUpperCase().slice(0, 14);
  const nameText = name.slice(0, 20);

  return (
    <div
      className={clsx(
        "relative flex items-center justify-center overflow-hidden group",
        sizeStyles[size],
        className
      )}
      aria-label={`${brand} ${name} perfume bottle`}
    >
      {/* Plinth / base */}
      <div
        className="absolute bottom-0 w-full h-1 bg-ash-100 rounded-full blur-sm opacity-80 group-hover:opacity-100 transition-opacity"
        style={{ boxShadow: `0 0 20px ${base}40` }}
      />

      {/* Bottle body — glass silhouette */}
      <div
        className="absolute inset-0 flex items-center justify-center"
        style={{
          clipPath:
            "polygon(18% 0%, 32% 12%, 36% 30%, 36% 60%, 28% 72%, 24% 88%, 12% 100%, 88% 100%, 76% 88%, 72% 72%, 64% 60%, 64% 30%, 68% 12%, 82% 0%)",
        }}
      >
        {/* Liquid fill */}
        <div
          className="absolute bottom-0 w-full h-3/4"
          style={{
            background: `linear-gradient(180deg, ${base} 0%, ${pale} 60%, ${base} 100%)`,
            opacity: 0.85,
            filter: "blur(0.5px)",
          }}
        />
        {/* Glass shine / reflection */}
        <div
          className="absolute inset-0 bg-gradient-to-t from-white/30 via-transparent to-white/10 pointer-events-none"
          style={{
            maskImage:
              "linear-gradient(to bottom, transparent 0%, black 40%, black 60%, transparent 100%)",
            maskSize: "100% 200%",
            maskPosition: "0% -50%",
            transition: "mask-position 3s ease-in-out infinite",
            animation: "bottle-shine 3s ease-in-out infinite",
          }}
          aria-hidden="true"
        />
      </div>

      {/* Bottle neck */}
      <div
        className="absolute top-1/4 left-1/4 right-1/4 h-1/6"
        style={{
          background: `rgba(250, 247, 240, 0.5)`,
          borderLeft: "1px solid rgba(0,0,0,0.05)",
          borderRight: "1px solid rgba(0,0,0,0.05)",
        }}
      />

      {/* Cap / foil */}
      <div
        className="absolute top-0 left-1/6 right-1/6 h-1/6 flex items-center justify-center"
        style={{
          background: base,
          borderRadius: "6px 6px 4px 4px",
          boxShadow: `0 4px 12px ${base}60`,
        }}
      >
        <div className="w-3/4 h-1/2 rounded-full bg-white/20" />
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/20" />
      </div>

      {/* Label */}
      <div
        className="absolute bottom-1/4 left-1/6 right-1/6 h-1/5 flex flex-col items-center justify-center p-1"
        style={{
          background: "rgba(255,255,255,0.82)",
          borderRadius: "4px",
          border: `1px solid ${base}30`,
          boxShadow: `0 2px 8px ${base}20`,
        }}
      >
        <div
          className="text-center"
          style={{ color: base, fontFamily: '"JetBrains Mono", monospace' }}
        >
          <p
            className="text-xs font-bold tracking-widest uppercase mb-0.5"
            style={{ letterSpacing: "0.15em" }}
          >
            {labelText}
          </p>
          <p className="text-[10px] font-light leading-tight" style={{ fontFamily: '"Bodoni Moda", serif' }}>
            {nameText}
          </p>
          {topNote && (
            <p className="text-[8px] mt-0.5 opacity-70" style={{ fontFamily: '"JetBrains Mono", monospace' }}>
              {topNote.slice(0, 16)}
            </p>
          )}
        </div>
      </div>

      {/* Hover glow ring */}
      <div
        className={clsx(
          "absolute inset-0 rounded-full border-2 opacity-0 group-hover:opacity-100 transition-opacity duration-500",
          "pointer-events-none"
        )}
        style={{
          borderColor: base,
          boxShadow: `0 0 30px ${base}40`,
        }}
        aria-hidden="true"
      />

      {/* Subtle rotation hover effect via CSS */}
      <style>{`
        @keyframes bottle-shine {
          0% { mask-position: 0% -100%; }
          100% { mask-position: 0% 200%; }
        }
      `}</style>
    </div>
  );
}
