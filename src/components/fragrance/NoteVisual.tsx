"use client";

import { useEffect, useRef } from "react";

interface NoteVisualProps {
  seed: number;
  width?: number;
  height?: number;
}

/**
 * Stable numeric seed from a string, so the same note/fragrance always
 * yields the same generative composition.
 */
export function noteSeed(value: string): number {
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h) % 100000;
}

/**
 * NoteVisual — lazy p5.js generative visual.
 *
 * p5 is only imported when this component mounts (i.e. when the generative
 * modal opens). The composition is fully deterministic for a given seed:
 * particles trace a seeded noise flow-field, connected when close, with a
 * hue derived from the seed itself.
 */
export function NoteVisual({ seed, width = 560, height = 420 }: NoteVisualProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    let instance: any = null;

    import("p5").then((p5Module) => {
      const p5 = p5Module.default;

      const sketch = (p: any) => {
        let particles: any[] = [];
        let noiseOffset = 0;

        const baseHue = seed % 360;

        p.setup = () => {
          const canvas = p.createCanvas(width, height);
          canvas.parent(container);
          p.pixelDensity(Math.min(window.devicePixelRatio, 2));
          p.noiseSeed(seed);
          p.randomSeed(seed);
          p.background(247, 244, 239);

          const particleCount = 96;
          for (let i = 0; i < particleCount; i++) {
            particles.push({
              x: p.random(p.width),
              y: p.random(p.height),
              vx: p.random(-0.6, 0.6),
              vy: p.random(-0.6, 0.6),
              size: p.random(1.5, 5),
              hue: baseHue + p.random(-28, 28),
              saturation: p.random(35, 75),
              lightness: p.random(35, 65),
              alpha: p.random(0.35, 0.75),
            });
          }
        };

        p.draw = () => {
          p.clear();
          p.background(247, 244, 239, 12);

          particles.forEach((particle, i) => {
            const noiseX = p.noise(particle.x * 0.004, particle.y * 0.004, noiseOffset);
            const noiseY = p.noise(particle.x * 0.004 + 1000, particle.y * 0.004 + 1000, noiseOffset);

            particle.vx += (noiseX - 0.5) * 0.03;
            particle.vy += (noiseY - 0.5) * 0.03;
            particle.vx *= 0.97;
            particle.vy *= 0.97;

            particle.x += particle.vx;
            particle.y += particle.vy;

            if (particle.x < 0) particle.x = p.width;
            if (particle.x > p.width) particle.x = 0;
            if (particle.y < 0) particle.y = p.height;
            if (particle.y > p.height) particle.y = 0;

            p.noStroke();
            p.fill(particle.hue, particle.saturation, particle.lightness, particle.alpha * 255);
            p.circle(particle.x, particle.y, particle.size);

            p.stroke(particle.hue, particle.saturation, particle.lightness, particle.alpha * 90);
            p.strokeWeight(0.5);
            particles.forEach((other, j) => {
              if (i >= j) return;
              const dx = particle.x - other.x;
              const dy = particle.y - other.y;
              const dist = p.sqrt(dx * dx + dy * dy);
              if (dist < 90) {
                p.line(particle.x, particle.y, other.x, other.y);
              }
            });
          });

          noiseOffset += 0.0015;
        };

        p.windowResized = () => {
          p.resizeCanvas(width, height);
        };
      };

      instance = new p5(sketch, container);
    });

    return () => {
      if (instance) {
        instance.remove();
        instance = null;
      }
    };
  }, [seed, width, height]);

  return (
    <div
      ref={containerRef}
      className="w-full h-full rounded-xl bg-paper/40 border border-ash-100 overflow-hidden"
    />
  );
}
