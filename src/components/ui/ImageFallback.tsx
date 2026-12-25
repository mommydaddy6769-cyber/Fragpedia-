import { FlaskConical } from "lucide-react";
import { useState } from "react";
import { clsx } from "clsx";

interface ImageFallbackProps {
  src: string | undefined;
  alt?: string;
  className?: string;
  width?: number | string;
  height?: number | string;
  fallbackSize?: "sm" | "md" | "lg";
}

/**
 * ImageFallback renders an `` that falls back to a generated SVG perfume bottle
 * placeholder when the image fails to load. Supports proper aspect ratios via
 * width/height and object-fit behavior through the className prop.
 *
 * Usage:
 *   <ImageFallback src={fragrance.images.bottle} alt={fragrance.name} className="w-full h-full object-cover" />
 */
export function ImageFallback({
  src,
  alt = "Fragrance",
  className = "",
  width,
  height,
  fallbackSize = "md",
}: ImageFallbackProps) {
  const [broken, setBroken] = useState(false);

  const sizeMap: Record<string, { w: number; h: number }> = {
    sm: { w: 64, h: 80 },
    md: { w: 96, h: 128 },
    lg: { w: 144, h: 192 },
  };

  const dims = sizeMap[fallbackSize] ?? { w: 96, h: 128 };

  const fallbackSvg = (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={dims.w}
      height={dims.h}
      viewBox="0 0 100 140"
      role="img"
      aria-label={alt}
      className={clsx("block", className)}
      style={{ width: typeof width === "number" ? `${width}px` : width, height: typeof height === "number" ? `${height}px` : height }}
    >
      <defs>
        <linearGradient id="glassGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#e2e8f0" stopOpacity="0.6" />
          <stop offset="50%" stopColor="#cbd5e1" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#94a3b8" stopOpacity="0.5" />
        </linearGradient>
        <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>
      </defs>
      <path d="M 20 130 L 80 130 L 85 136 L 15 136 Z" fill="#64748b" opacity="0.5" />
      <path d="M 25 128 L 75 128 L 78 132 L 22 132 Z" fill="#94a3b8" opacity="0.7" />
      <path d="M 30 40 Q 30 100 45 112 L 55 112 Q 70 100 70 40 L 70 20 L 30 20 Z" fill="url(#glassGrad)" stroke="#94a3b8" strokeWidth="1.5" />
      <path d="M 42 20 L 58 20 L 56 10 L 44 10 Z" fill="#cbd5e1" />
      <path d="M 40 10 L 60 10 L 58 4 L 42 4 Z" fill="#64748b" />
      <path d="M 44 4 L 56 4 L 55 2 L 45 2 Z" fill="#94a3b8" />
      <path d="M 36 70 L 64 70 L 64 88 L 36 88 Z" fill="#f1f5f9" opacity="0.9" />
      <rect x="38" y="72" width="24" height="4" fill="#94a3b8" opacity="0.6" rx="2" />
      <rect x="38" y="78" width="16" height="3" fill="#94a3b8" opacity="0.4" rx="1.5" />
      <rect x="38" y="83" width="20" height="2" fill="#94a3b8" opacity="0.3" rx="1" />
      <path d="M 34 30 Q 40 24 46 30 L 44 34 Q 38 40 34 34 Z" fill="#ffffff" opacity="0.35" filter="url(#glow)" />
      <FlaskConical x="42" y="96" width="16" height="16" fill="#64748b" opacity="0.6" />
    </svg>
  );

  if (broken) {
    return fallbackSvg;
  }

  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      className={clsx("block", className)}
      onError={() => setBroken(true)}
      loading="lazy"
      decoding="async"
    />
  );
}
