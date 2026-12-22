import { useMemo } from "react";
import { clsx } from "clsx";
import { useReducedMotion } from "@hooks/useReducedMotion";
import { useHaptics } from "@hooks/useHaptics";
import { djb2 } from "@utils/djb2";
import { accentVariants } from "@design/tokens";

interface ScentCloudProps {
  notes: { top: string[]; heart: string[]; base: string[] };
  fragranceId: string;
  selectedNote?: string;
  onNoteSelect: (_note: string, _layer: "top" | "heart" | "base") => void;
  className?: string;
}

interface CloudNote {
  note: string;
  layer: "top" | "heart" | "base";
  x: number;
  y: number;
  size: number;
  color: string;
  delay: number;
}

export function ScentCloud({
  notes,
  fragranceId,
  selectedNote,
  onNoteSelect,
  className = "",
}: ScentCloudProps) {
  const reducedMotion = useReducedMotion();
  const { trigger } = useHaptics();
  const variants = accentVariants(fragranceId);

  const cloudNotes = useMemo((): CloudNote[] => {
    const allNotes: { note: string; layer: "top" | "heart" | "base" }[] = [
      ...notes.top.map((n) => ({ note: n, layer: "top" as const })),
      ...notes.heart.map((n) => ({ note: n, layer: "heart" as const })),
      ...notes.base.map((n) => ({ note: n, layer: "base" as const })),
    ];

    return allNotes.map(({ note, layer }, index) => {
      const hash = djb2(`${note}-${layer}-${fragranceId}`);
      const angle = (hash % 360) * (Math.PI / 180);
      const radius = 0.3 + (hash % 70) / 100 * 0.7;

      const layerColors = {
        top: variants.light,
        heart: variants.base,
        base: variants.dark,
      };

      return {
        note,
        layer,
        x: Math.cos(angle) * radius * 50,
        y: Math.sin(angle) * radius * 50,
        size: Math.min(1.5, Math.max(0.75, note.length * 0.08)),
        color: layerColors[layer],
        delay: index * 40,
      };
    });
  }, [notes, fragranceId, variants]);

  const handleNoteClick = (note: CloudNote) => {
    trigger("select");
    onNoteSelect(note.note, note.layer);
  };

  return (
    <div
      className={clsx(
        "relative aspect-square max-w-[400px] mx-auto",
        className
      )}
      style={{
        "--scent-cloud-accent": variants.base,
      } as React.CSSProperties}
      role="group"
      aria-label="Fragrance notes cloud"
    >
      <div
        className="absolute inset-0 flex items-center justify-center pointer-events-none"
        aria-hidden="true"
      >
        {cloudNotes.map((cloudNote) => (
          <button
            key={`${cloudNote.note}-${cloudNote.layer}`}
            onClick={() => handleNoteClick(cloudNote)}
            className={clsx(
              "absolute pointer-events-auto transition-all duration-base ease-standard",
              "font-mono tracking-tight rounded-full px-3 py-1.5",
              "border border-current/20",
              "focus-luxury",
              reducedMotion ? "" : "animate-pulse-subtle",
              cloudNote.note === selectedNote
                ? "scale-115 ring-2 ring-gold-500 shadow-lg"
                : "hover:scale-110 hover:shadow-md"
            )}
            style={{
              left: `calc(50% + ${cloudNote.x}vw)`,
              top: `calc(50% + ${cloudNote.y}vw)`,
              transform: "translate(-50%, -50%)",
              fontSize: `${cloudNote.size}rem`,
              backgroundColor: `${cloudNote.color}22`,
              color: cloudNote.color,
              borderColor: `${cloudNote.color}44`,
              animationDelay: reducedMotion ? "0ms" : `${cloudNote.delay}ms`,
              opacity: reducedMotion ? 1 : 0,
            } as React.CSSProperties}
            aria-pressed={cloudNote.note === selectedNote}
            aria-label={`${cloudNote.note} (${cloudNote.layer} note)`}
          >
            {cloudNote.note}
          </button>
        ))}
      </div>

      <style
        dangerouslySetInnerHTML={{
          __html: `
            @keyframes pulse-subtle {
              0%, 100% { transform: translate(-50%, -50%) scale(1); }
              50% { transform: translate(-50%, -50%) scale(1.02); }
            }
            .animate-pulse-subtle {
              animation: pulse-subtle 4s ease-in-out infinite;
            }
          `,
        }}
      />
    </div>
  );
}
