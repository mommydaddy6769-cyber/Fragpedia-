import { useMemo, useEffect, useRef } from "react";
import { clsx } from "clsx";
import { useReducedMotion } from "@hooks/useReducedMotion";
import { accentVariants } from "@design/tokens";
import { djb2 } from "@utils/djb2";

interface DNARadarProps {
  profile: Record<string, number>;
  fragranceId: string;
  className?: string;
}

const AXES = [
  "Citrus",
  "Fruity",
  "Floral",
  "Sweet",
  "Woody",
  "Earthy",
  "Spicy",
  "Fresh",
] as const;

interface Star {
  x: number;
  y: number;
  size: number;
  opacity: number;
}

function lcg(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

function catmullRom(points: { x: number; y: number }[], tension = 0.5): string {
  if (points.length < 3) return "";
  const p0 = points[0];
  if (!p0) return "";
  let path = `M ${p0.x} ${p0.y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0Safe = points[i > 0 ? i - 1 : 0];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2 < points.length ? i + 2 : points.length - 1];

    if (!p0Safe || !p1 || !p2 || !p3) continue;

    const cp1x = p1.x + (p2.x - p0Safe.x) * tension / 6;
    const cp1y = p1.y + (p2.y - p0Safe.y) * tension / 6;
    const cp2x = p2.x - (p3.x - p1.x) * tension / 6;
    const cp2y = p2.y - (p3.y - p1.y) * tension / 6;

    path += ` C ${cp1x} ${cp1y} ${cp2x} ${cp2y} ${p2.x} ${p2.y}`;
  }
  return path;
}

export function DNARadar({ profile, fragranceId, className = "" }: DNARadarProps) {
  const reducedMotion = useReducedMotion();
  const svgRef = useRef<SVGSVGElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const variants = accentVariants(fragranceId);

  const normalizedProfile = useMemo(() => {
    const values = AXES.map((axis) => Math.min(100, Math.max(0, profile[axis] || 0)) / 100);
    return values;
  }, [profile]);

  const stars = useMemo((): Star[] => {
    const rand = lcg(djb2(fragranceId));
    const stars: Star[] = [];
    for (let i = 0; i < 120; i++) {
      const angle = rand() * Math.PI * 2;
      const radius = 0.2 + rand() * 0.8;
      stars.push({
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * radius,
        size: 0.5 + rand() * 1.5,
        opacity: 0.05 + rand() * 0.1,
      });
    }
    return stars;
  }, [fragranceId]);

  const polygonPoints = useMemo(() => {
    const radius = 100;
    return normalizedProfile.map((value, i) => {
      const angle = (i * 2 * Math.PI) / AXES.length - Math.PI / 2;
      return {
        x: 100 + Math.cos(angle) * value * radius,
        y: 100 + Math.sin(angle) * value * radius,
      };
    });
  }, [normalizedProfile]);

  const pathData = useMemo(() => catmullRom(polygonPoints), [polygonPoints]);

  useEffect(() => {
    if (reducedMotion || !pathRef.current) return;
    const path = pathRef.current;
    const length = path.getTotalLength();
    path.style.strokeDasharray = `${length}`;
    path.style.strokeDashoffset = `${length}`;
    path.getBoundingClientRect();
    path.style.transition = "stroke-dashoffset 1200ms var(--ease-emphatic)";
    path.style.strokeDashoffset = "0";
  }, [pathData, reducedMotion]);

  const handleAxisHover = () => {
    // Could add tooltip logic here
  };

  return (
    <div
      className={clsx("relative max-w-[400px] mx-auto aspect-square", className)}
      style={{ "--radar-accent": variants.base } as React.CSSProperties}
      role="img"
      aria-label="Fragrance DNA radar chart"
    >
      <svg
        ref={svgRef}
        viewBox="0 0 200 200"
        className="w-full h-full"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="radar-gradient" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={variants.pale} stopOpacity="0.3" />
            <stop offset="100%" stopColor={variants.base} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Starfield */}
        <g className="radar-starfield">
          {stars.map((star, i) => (
            <circle
              key={i}
              cx={100 + star.x * 100}
              cy={100 + star.y * 100}
              r={star.size}
              fill={variants.base}
              opacity={star.opacity}
            />
          ))}
        </g>

        {/* Grid circles */}
        <g className="radar-grid" stroke={variants.base} strokeOpacity={0.15} fill="none">
          {[0.25, 0.5, 0.75, 1].map((r) => (
            <circle key={r} cx={100} cy={100} r={r * 100} />
          ))}
        </g>

        {/* Axes lines */}
        <g className="radar-axes" stroke={variants.base} strokeOpacity={0.2} fill="none">
          {AXES.map((_, i) => {
            const angle = (i * 2 * Math.PI) / AXES.length - Math.PI / 2;
            return (
              <line
                key={i}
                x1={100}
                y1={100}
                x2={100 + Math.cos(angle) * 100}
                y2={100 + Math.sin(angle) * 100}
              />
            );
          })}
        </g>

        {/* Polygon fill */}
        <path
          d={pathData + " Z"}
          fill="url(#radar-gradient)"
          className="radar-fill"
        />

        {/* Polygon stroke */}
        <path
          ref={pathRef}
          d={pathData + " Z"}
          stroke={variants.base}
          strokeWidth={2}
          fill="none"
          className="radar-stroke"
          style={{
            strokeDasharray: reducedMotion ? "none" : undefined,
            strokeDashoffset: reducedMotion ? "none" : undefined,
          }}
        />

        {/* Axis labels */}
        <g className="radar-labels" fontFamily="var(--font-mono)" fontSize={10} fill="#5A5E67">
          {AXES.map((axis, i) => {
            const angle = (i * 2 * Math.PI) / AXES.length - Math.PI / 2;
            const labelRadius = 115;
            const x = 100 + Math.cos(angle) * labelRadius;
            const y = 100 + Math.sin(angle) * labelRadius + 3;
            const textAnchor =
              Math.abs(Math.cos(angle)) < 0.1 ? "middle" : Math.cos(angle) > 0 ? "start" : "end";
            return (
              <text
                key={axis}
                x={x}
                y={y}
                textAnchor={textAnchor}
                dominantBaseline="middle"
                className="data-mono"
              >
                {axis}
              </text>
            );
          })}
        </g>

        {/* Value dots */}
        <g className="radar-dots">
          {polygonPoints.map((point, i) => (
            <circle
              key={i}
              cx={point.x}
              cy={point.y}
              r={4}
              fill={variants.base}
              stroke="#F7F4EF"
              strokeWidth={2}
              onMouseEnter={() => handleAxisHover()}
            />
          ))}
        </g>
      </svg>

      <style
        dangerouslySetInnerHTML={{
          __html: `
            .radar-fill {
              transition: opacity 300ms ease;
            }
            .radar-stroke {
              filter: drop-shadow(0 0 4px var(--radar-accent));
            }
            .radar-dots circle {
              transition: r 150ms ease, transform 150ms ease;
            }
            .radar-dots circle:hover {
              r: 6;
              transform: scale(1.2);
            }
          `,
        }}
      />
    </div>
  );
}
