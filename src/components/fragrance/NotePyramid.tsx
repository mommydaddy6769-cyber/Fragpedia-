import { useMemo } from "react";
import { clsx } from "clsx";
import { useReducedMotion } from "@hooks/useReducedMotion";
import { useHaptics } from "@hooks/useHaptics";
import { accentVariants } from "@design/tokens";

interface NotePyramidProps {
  notes: { top: string[]; heart: string[]; base: string[] };
  fragranceId: string;
  selectedNote?: string;
  onNoteSelect: (_note: string, _layer: "top" | "heart" | "base") => void;
  className?: string;
}

interface PyramidNote {
  note: string;
  layer: "top" | "heart" | "base";
  index: number;
  color: string;
  textColor: string;
  delay: number;
}

function getLuminance(hex: string): number {
  const match = hex.match(/\w\w/g);
  if (!match || match.length < 3) return 0;
  const r = parseInt(match[0]!, 16) / 255;
  const g = parseInt(match[1]!, 16) / 255;
  const b = parseInt(match[2]!, 16) / 255;
  const toLinear = (v: number) => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function getContrastTextColor(bgColor: string): string {
  const hex = bgColor.replace(/^hsl\((\d+),\s*(\d+)%,\s*(\d+)%\)/, (_, h, s, l) => {
    const hue = parseInt(h);
    const sat = parseInt(s) / 100;
    const light = parseInt(l) / 100;
    const c = (1 - Math.abs(2 * light - 1)) * sat;
    const x = c * (1 - Math.abs((hue / 60) % 2 - 1));
    const m = light - c / 2;
    let r = 0, g = 0, b = 0;
    if (hue < 60) { r = c; g = x; }
    else if (hue < 120) { r = x; g = c; }
    else if (hue < 180) { g = c; b = x; }
    else if (hue < 240) { g = x; b = c; }
    else if (hue < 300) { r = x; b = c; }
    else { r = c; b = x; }
    const toHex = (v: number) => Math.round((v + m) * 255).toString(16).padStart(2, "0");
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  });
  return getLuminance(hex) > 0.5 ? "#141210" : "#F7F4EF";
}

export function NotePyramid({
  notes,
  fragranceId,
  selectedNote,
  onNoteSelect,
  className = "",
}: NotePyramidProps) {
  const reducedMotion = useReducedMotion();
  const { trigger } = useHaptics();
  const variants = accentVariants(fragranceId);

  const layers = useMemo(() => [
    { key: "top" as const, label: "Top", notes: notes.top, height: "20%", color: variants.light, order: 0 },
    { key: "heart" as const, label: "Heart", notes: notes.heart, height: "30%", color: variants.base, order: 1 },
    { key: "base" as const, label: "Base", notes: notes.base, height: "50%", color: variants.dark, order: 2 },
  ], [notes, variants]);

  const allNotes = useMemo((): PyramidNote[] => {
    return layers.flatMap((layer, layerIndex) =>
      layer.notes.map((note, noteIndex) => ({
        note,
        layer: layer.key,
        index: noteIndex,
        color: layer.color,
        textColor: getContrastTextColor(layer.color),
        delay: layerIndex * 200 + noteIndex * 40,
      }))
    );
  }, [layers]);

  const handleNoteClick = (note: PyramidNote) => {
    trigger("select");
    onNoteSelect(note.note, note.layer);
  };

  return (
    <div
      className={clsx("max-w-[400px] mx-auto", className)}
      style={{ "--np-accent": variants.base } as React.CSSProperties}
      role="group"
      aria-label="Fragrance note pyramid"
    >
      <div className="aspect-square relative">
        {layers.map((layer, layerIndex) => (
          <div
            key={layer.key}
            className="absolute left-0 right-0 flex flex-wrap justify-center items-center gap-2 px-4"
            style={{
              top: layerIndex === 0 ? "0" : layerIndex === 1 ? "20%" : "50%",
              height: layer.height,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
            role="group"
            aria-label={`${layer.label} notes`}
          >
            {layer.notes.map((note, noteIndex) => {
              const isSelected = note === selectedNote;
              const noteData = allNotes.find(
                (n) => n.note === note && n.layer === layer.key
              );
              const delay = noteData?.delay || 0;

              return (
                <button
                  key={`${layer.key}-${note}`}
                  onClick={() => handleNoteClick({ note, layer: layer.key, index: noteIndex, color: layer.color, textColor: noteData?.textColor || "#141210", delay: 0 })}
                  className={clsx(
                    "font-mono tracking-tight rounded-full px-3 py-1.5 transition-all duration-base ease-standard",
                    "focus-luxury",
                    isSelected
                      ? "scale-110 ring-2 ring-gold-500 shadow-lg"
                      : "hover:scale-105 hover:shadow-md",
                    reducedMotion ? "" : "animate-pyramid-reveal"
                  )}
                  style={{
                    backgroundColor: isSelected ? layer.color : `${layer.color}22`,
                    color: isSelected ? "#FFFFFF" : layer.color,
                    borderColor: isSelected ? layer.color : `${layer.color}44`,
                    animationDelay: reducedMotion ? "0ms" : `${delay}ms`,
                    opacity: reducedMotion ? 1 : 0,
                  } as React.CSSProperties}
                  aria-pressed={isSelected}
                  aria-label={`${note} (${layer.label} note)`}
                >
                  {note}
                </button>
              );
            })}
          </div>
        ))}

        <div className="absolute left-4 top-0 bottom-0 flex flex-col justify-between items-start pointer-events-none">
          {layers.map((layer) => (
            <span
              key={layer.key}
              className="font-mono text-[var(--text-mono-small)] text-ash-500 uppercase tracking-wider"
              style={{
                top: layer.key === "top" ? "2%" : layer.key === "heart" ? "35%" : "75%",
                transform: "translateY(-50%)",
              }}
            >
              {layer.label}
            </span>
          ))}
        </div>
      </div>

      <style
        dangerouslySetInnerHTML={{
          __html: `
            @keyframes pyramid-reveal {
              from { opacity: 0; transform: translateY(0.5rem) scale(0.9); }
              to { opacity: 1; transform: translateY(0) scale(1); }
            }
            .animate-pyramid-reveal {
              animation: pyramid-reveal 500ms var(--ease-emphatic) forwards;
            }
          `,
        }}
      />
    </div>
  );
}
